<?php

namespace Database\Seeders;

use App\Models\Property;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Local development seed. Set BELLBOOK_ADMIN_EMAIL and
        // BELLBOOK_ADMIN_PASSWORD before seeding anywhere real; the
        // defaults exist so a fresh local install can be opened at all.
        User::updateOrCreate(
            ['email' => env('BELLBOOK_ADMIN_EMAIL', 'admin@bellbook.test')],
            [
                'name' => 'Innkeeper',
                'password' => Hash::make(env('BELLBOOK_ADMIN_PASSWORD', 'password')),
            ],
        );

        Property::updateOrCreate(
            ['name' => 'The Bell Inn'],
            ['address' => '1 Main Street'],
        );
    }
}
