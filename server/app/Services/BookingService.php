<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\Guest;
use App\Models\Property;
use Carbon\CarbonInterface;
use DomainException;
use Illuminate\Support\Facades\DB;

/**
 * Booking rules for Bellbook (stack audit 4.24). A booking is only
 * written when the dates make sense and the property is actually free:
 * an overlapping confirmed booking is a hard error with the conflicting
 * stay named, never a silent double-book.
 */
class BookingService
{
    public function createBooking(Property $property, array $guestData, CarbonInterface $checkIn, CarbonInterface $checkOut): Booking
    {
        if ($checkOut->lessThanOrEqualTo($checkIn)) {
            throw new DomainException('Check-out must be after check-in.');
        }

        return DB::transaction(function () use ($property, $guestData, $checkIn, $checkOut) {
            // Compare Carbon dates, not date strings: the stored values
            // carry a time component on some drivers, and a string
            // comparison would flag a back-to-back stay as an overlap.
            $conflict = Booking::query()
                ->where('property_id', $property->id)
                ->where('status', 'confirmed')
                ->where('check_in', '<', $checkOut->copy()->startOfDay())
                ->where('check_out', '>', $checkIn->copy()->startOfDay())
                ->first();

            if ($conflict !== null) {
                throw new DomainException(
                    "Those dates overlap an existing booking ({$conflict->check_in->toDateString()} to {$conflict->check_out->toDateString()})."
                );
            }

            $guest = Guest::create($guestData);

            return Booking::create([
                'property_id' => $property->id,
                'guest_id' => $guest->id,
                'check_in' => $checkIn->toDateString(),
                'check_out' => $checkOut->toDateString(),
                'status' => 'confirmed',
            ]);
        });
    }
}
