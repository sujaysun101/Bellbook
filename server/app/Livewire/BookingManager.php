<?php

namespace App\Livewire;

use App\Models\Booking;
use App\Models\Property;
use App\Services\BookingService;
use DomainException;
use Illuminate\Support\Facades\URL;
use Livewire\Attributes\Layout;
use Livewire\Component;

#[Layout('layouts.app')]
class BookingManager extends Component
{
    public string $guestName = '';
    public string $guestEmail = '';
    public string $checkIn = '';
    public string $checkOut = '';
    public ?string $notice = null;
    public ?string $guestLink = null;

    public function create(BookingService $service): void
    {
        $this->validate([
            'guestName' => ['required', 'string', 'max:255'],
            'guestEmail' => ['required', 'email'],
            'checkIn' => ['required', 'date'],
            'checkOut' => ['required', 'date'],
        ]);

        $property = Property::query()->firstOrFail();

        try {
            $booking = $service->createBooking(
                $property,
                ['name' => $this->guestName, 'email' => $this->guestEmail],
                now()->parse($this->checkIn),
                now()->parse($this->checkOut),
            );
        } catch (DomainException $e) {
            $this->addError('checkIn', $e->getMessage());
            return;
        }

        $this->guestLink = URL::temporarySignedRoute('guest.booking', now()->addDays(7), ['booking' => $booking->id]);
        $this->notice = "Booking created for {$booking->guest->name}. Send them the guest link below.";
        $this->reset(['guestName', 'guestEmail', 'checkIn', 'checkOut']);
    }

    public function render()
    {
        return view('livewire.booking-manager', [
            'bookings' => Booking::query()->with(['guest', 'property'])->latest('check_in')->get(),
            'property' => Property::query()->first(),
        ]);
    }
}
