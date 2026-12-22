<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>Bellbook staff login</title></head>
<body>
    <h1>Bellbook staff login</h1>
    <form method="post" action="{{ route('login') }}">
        @csrf
        <label>Email <input type="email" name="email" value="{{ old('email') }}" required></label>
        @error('email') <span>{{ $message }}</span> @enderror
        <label>Password <input type="password" name="password" required></label>
        <button type="submit">Log in</button>
    </form>
</body>
</html>
