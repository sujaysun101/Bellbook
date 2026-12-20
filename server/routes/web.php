<?php

use App\Http\Controllers\LoginController;
use App\Livewire\BookingManager;
use App\Models\Booking;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => redirect()->route('bookings'));

Route::get('/login', [LoginController::class, 'show'])->name('login');
Route::post('/login', [LoginController::class, 'login']);
Route::post('/logout', [LoginController::class, 'logout'])->name('logout')->middleware('auth');

Route::get('/bookings', BookingManager::class)->name('bookings')->middleware('auth');

// Guest pages are reached only through signed, expiring links (stack
// audit 4.24): never public by id, never guessable.
Route::get('/guest/booking/{booking}', function (Booking $booking) {
    return view('guest.booking', ['booking' => $booking->load(['guest', 'property'])]);
})->name('guest.booking')->middleware('signed');
