<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Incident;
use App\Models\Media;
use App\Models\AiLog;

class AiAnalysisSeeder extends Seeder
{
    public function run(): void
    {
        $incidents = Incident::all();

        foreach ($incidents as $incident) {
            // Create dummy media record
            $media = Media::create([
                'incident_id' => $incident->id,
                'file_path' => 'private/incidents/dummy-' . $incident->id . '.jpg',
                'file_type' => 'image/jpeg',
                'ai_processed' => true,
            ]);

            // Create AI Log simulation
            AiLog::create([
                'media_id' => $media->id,
                'label' => $incident->type,
                'confidence' => 0.92 + (rand(0, 7) / 100),
                'metadata' => [
                    'severity' => $incident->priority,
                    'detected_objects' => ['crack', 'pavement', 'debris'],
                    'verification_status' => 'automated_confirm'
                ],
            ]);

            // Update incident status to verified
            $incident->update(['status' => 'verified']);
        }
    }
}
