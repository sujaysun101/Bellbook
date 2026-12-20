<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Bellbook</title>
    @livewireStyles
</head>
<body>
    <header>
        <strong>Bellbook</strong>
        @auth
            <form method="post" action="{{ route('logout') }}" style="display:inline">
                @csrf
                <button type="submit">Log out</button>
            </form>
        @endauth
    </header>
    <main>
        {{ $slot }}
    </main>
    @livewireScripts
</body>
</html>
