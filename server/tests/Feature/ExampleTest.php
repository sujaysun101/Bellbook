<?php

namespace Tests\Feature;

// use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * A basic test example.
     */
    public function test_the_application_returns_a_successful_response(): void
    {
        // The home route sends staff to the bookings page (which then
        // asks them to log in).
        $response = $this->get('/');

        $response->assertRedirect(route('bookings'));
    }
}
