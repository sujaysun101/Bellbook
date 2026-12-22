<div>
    <h1>Bookings @if($property) &mdash; {{ $property->name }} @endif</h1>

    @if($notice)
        <p role="status">{{ $notice }}</p>
    @endif
    @if($guestLink)
        <p>Guest link (expires in 7 days): <a href="{{ $guestLink }}">{{ $guestLink }}</a></p>
    @endif

    <form wire:submit="create">
        <label>Guest name <input type="text" wire:model="guestName"></label>
        @error('guestName') <span>{{ $message }}</span> @enderror
        <label>Guest email <input type="email" wire:model="guestEmail"></label>
        @error('guestEmail') <span>{{ $message }}</span> @enderror
        <label>Check in <input type="date" wire:model="checkIn"></label>
        @error('checkIn') <span>{{ $message }}</span> @enderror
        <label>Check out <input type="date" wire:model="checkOut"></label>
        @error('checkOut') <span>{{ $message }}</span> @enderror
        <button type="submit">Create booking</button>
    </form>

    <table>
        <thead><tr><th>Guest</th><th>Check in</th><th>Check out</th><th>Nights</th><th>Status</th></tr></thead>
        <tbody>
        @forelse($bookings as $booking)
            <tr>
                <td>{{ $booking->guest->name }}</td>
                <td>{{ $booking->check_in->toDateString() }}</td>
                <td>{{ $booking->check_out->toDateString() }}</td>
                <td>{{ $booking->nights() }}</td>
                <td>{{ $booking->status }}</td>
            </tr>
        @empty
            <tr><td colspan="5">No bookings yet.</td></tr>
        @endforelse
        </tbody>
    </table>
</div>
