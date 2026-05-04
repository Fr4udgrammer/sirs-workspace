<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Incident;
use App\Models\User;

class IncidentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $user = User::first();
        if (!$user) {
            $user = User::create([
                'name' => 'System Admin',
                'email' => 'admin@sirs.gov',
                'password' => bcrypt('password'),
            ]);
        }

        // 1. Tagoloan Bridge - High
        Incident::create([
            'user_id' => $user->id,
            'title' => 'Structural Crack Detected - New Tagoloan Bridge',
            'description' => 'Significant structural crack observed on the secondary support pillar. Immediate inspection required.',
            'type' => 'Bridge Damage',
            'lat' => 8.541258,
            'lng' => 124.747512,
            'barangay' => 'Poblacion',
            'status' => 'pending',
            'priority' => 'high',
        ]);

        // 2. Tagoloan Plaza - Medium
        Incident::create([
            'user_id' => $user->id,
            'title' => 'Damaged Pavement - Municipal Plaza',
            'description' => 'Severe potholes forming near the central gazebo area. Hazards for pedestrians.',
            'type' => 'Road Damage',
            'lat' => 8.536542,
            'lng' => 124.749581,
            'barangay' => 'Poblacion',
            'status' => 'pending',
            'priority' => 'medium',
        ]);

        // 3. Natumolan - Low
        Incident::create([
            'user_id' => $user->id,
            'title' => 'Clogged Drainage System',
            'description' => 'Minor overflow reported due to debris accumulation in the drainage line.',
            'type' => 'Drainage Issue',
            'lat' => 8.544521,
            'lng' => 124.764032,
            'barangay' => 'Natumolan',
            'status' => 'pending',
            'priority' => 'low',
        ]);
    }
}
