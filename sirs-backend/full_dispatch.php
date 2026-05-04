<?php

use App\Models\User;
use App\Models\Incident;
use App\Models\Media;
use App\Models\AiLog;
use Spatie\Permission\Models\Role;

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

// 1. Create the Accident Incident
$incident = Incident::create([
    'user_id' => 1,
    'title' => 'Major Multi-Vehicle Collision',
    'description' => 'Two-car collision with significant structural damage. Potential injuries. Road blockage reported.',
    'type' => 'Vehicular Accident',
    'lat' => 8.5321,
    'lng' => 124.7522,
    'barangay' => 'Poblacion',
    'status' => 'verified',
    'priority' => 'high',
]);

$media = Media::create([
    'incident_id' => $incident->id,
    'file_path' => 'private/incidents/accident_001.jpg',
    'file_type' => 'image/jpeg',
    'ai_processed' => true,
]);

AiLog::create([
    'media_id' => $media->id,
    'label' => 'Vehicular Accident',
    'confidence' => 0.985,
    'metadata' => [
        'severity' => 'Critical',
        'damage_type' => 'High Impact Collision',
        'objects_detected' => ['sedan', 'debris', 'smoke'],
    ],
]);

// 2. Dispatch Unit 01
$resp = User::firstOrCreate(
    ['email' => 'responder01@sirs.gov'],
    ['name' => 'Unit 01 - Rescue', 'password' => bcrypt('password')]
);

if (!Role::where('name', 'responder')->exists()) {
    Role::create(['name' => 'responder']);
}
$resp->assignRole('responder');

$resp->update([
    'is_on_duty' => true, 
    'last_lat' => 8.5350, 
    'last_lng' => 124.7500
]);

$incident->update([
    'responder_id' => $resp->id,
    'status' => 'dispatched',
    'assigned_at' => now()
]);

echo "SUCCESS: Major collision reported and Unit 01 dispatched.";
