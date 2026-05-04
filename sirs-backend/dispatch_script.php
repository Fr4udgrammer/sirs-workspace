<?php

use App\Models\User;
use App\Models\Incident;
use Spatie\Permission\Models\Role;

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

// 1. Ensure Responder Role exists
if (!Role::where('name', 'responder')->exists()) {
    Role::create(['name' => 'responder']);
}

// 2. Create/Update Responder
$resp = User::firstOrCreate(
    ['email' => 'responder01@sirs.gov'],
    ['name' => 'Unit 01 - Rescue', 'password' => bcrypt('password')]
);
$resp->assignRole('responder');
$resp->update([
    'is_on_duty' => true, 
    'last_lat' => 8.5350, 
    'last_lng' => 124.7500
]);

// 3. Assign to Incident
$inc = Incident::where('title', 'Major Multi-Vehicle Collision')->first();

if ($inc) {
    $inc->update([
        'responder_id' => $resp->id,
        'status' => 'dispatched',
        'assigned_at' => now()
    ]);
    echo "SUCCESS: Unit 01 dispatched to " . $inc->title;
} else {
    echo "ERROR: Incident not found.";
}
