<?php

namespace Tests\Feature;

use App\Livewire\BookingManager;
use App\Models\Booking;
use App\Models\Property;
use App\Models\User;
use App\Services\BookingService;
use Carbon\Carbon;
use DomainException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\URL;
use Livewire\Livewire;
use Tests\TestCase;

class BookingFlowTest extends TestCase
{
    use RefreshDatabase;

    private Property $property;

    protected function setUp(): void
    {
        parent::setUp();
        $this->property = Property::create(['name' => 'The Bell Inn']);
    }

    private function book(string $in, string $out): Booking
    {
        return app(BookingService::class)->createBooking(
            $this->property,
            ['name' => 'Ada Guest', 'email' => 'ada@example.com'],
            Carbon::parse($in),
            Carbon::parse($out),
        );
    }

    public function test_booking_is_created_with_guest_and_nights(): void
    {
        $booking = $this->book('2027-01-10', '2027-01-13');
        $this->assertSame('confirmed', $booking->status);
        $this->assertSame('Ada Guest', $booking->guest->name);
        $this->assertSame(3, $booking->nights());
    }

    public function test_overlapping_booking_is_refused_and_named(): void
    {
        $this->book('2027-01-10', '2027-01-13');
        $this->expectException(DomainException::class);
        $this->expectExceptionMessageMatches('/overlap/');
        $this->book('2027-01-12', '2027-01-15');
    }

    public function test_back_to_back_stays_are_allowed(): void
    {
        $this->book('2027-01-10', '2027-01-13');
        $second = $this->book('2027-01-13', '2027-01-16');
        $this->assertSame('confirmed', $second->status);
    }

    public function test_checkout_before_checkin_is_refused(): void
    {
        $this->expectException(DomainException::class);
        $this->book('2027-01-13', '2027-01-10');
    }

    public function test_guest_link_is_signed_and_expiring(): void
    {
        $booking = $this->book('2027-02-01', '2027-02-03');
        $signed = URL::temporarySignedRoute('guest.booking', now()->addDays(7), ['booking' => $booking->id]);

        $this->get($signed)->assertOk()->assertSee('Ada Guest');
        // The same page without a signature is refused, never public by id.
        $this->get(route('guest.booking', ['booking' => $booking->id]))->assertForbidden();
        // A tampered signature is refused too.
        $this->get($signed . 'tampered')->assertForbidden();
    }

    public function test_bookings_page_needs_staff_login(): void
    {
        $this->get('/bookings')->assertRedirect('/login');

        $user = User::factory()->create();
        $this->actingAs($user)->get('/bookings')->assertOk()->assertSee('Bookings');
    }

    public function test_staff_can_create_a_booking_through_the_livewire_page(): void
    {
        $user = User::factory()->create();
        Livewire::actingAs($user)
            ->test(BookingManager::class)
            ->set('guestName', 'Grace Hopper')
            ->set('guestEmail', 'grace@example.com')
            ->set('checkIn', '2027-03-01')
            ->set('checkOut', '2027-03-04')
            ->call('create')
            ->assertHasNoErrors();

        $this->assertDatabaseHas('bookings', ['status' => 'confirmed']);
        $this->assertDatabaseHas('guests', ['email' => 'grace@example.com']);
    }
}
