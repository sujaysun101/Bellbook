<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>Your stay at {{ $booking->property->name }}</title></head>
<body>
    <h1>Hello {{ $booking->guest->name }}</h1>
    <p>Your stay at {{ $booking->property->name }} is {{ $booking->status }}.</p>
    <p>Check in: {{ $booking->check_in->toDateString() }}<br>
       Check out: {{ $booking->check_out->toDateString() }}<br>
       Nights: {{ $booking->nights() }}</p>
    <p>This page is private to you. The link expires, so save these dates.</p>
</body>
</html>
