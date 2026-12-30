<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['user', 'creator'] as $role) {
            User::firstOrNew(['email' => "$role@flipplay.test"])
                ->forceFill(['name' => "Demo $role", 'password' => 'password123', 'role' => $role])
                ->save();
        }
    }
}
