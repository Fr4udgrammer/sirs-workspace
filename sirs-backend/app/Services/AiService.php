<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use App\Models\Media;
use App\Models\AiLog;

class AiService
{
    protected string $baseUrl;
    protected string $apiKey;

    public function __construct()
    {
        $this->baseUrl = config('services.ai.url', 'http://localhost:8001');
        $this->apiKey = config('services.ai.key', 'super-secret-key');
    }

    public function analyzeMedia(Media $media)
    {
        try {
            $filePath = storage_path('app/' . $media->file_path);
            
            if (!file_exists($filePath)) {
                Log::error("AI Service: File not found at {$filePath}");
                return;
            }

            $response = Http::withHeaders([
                'X-API-Key' => $this->apiKey,
            ])->attach(
                'file', file_get_contents($filePath), basename($filePath)
            )->post("{$this->baseUrl}/classify");

            if ($response->successful()) {
                $data = $response->json();

                AiLog::create([
                    'media_id' => $media->id,
                    'label' => $data['classification'],
                    'confidence' => $data['confidence'],
                    'metadata' => $data['details'],
                ]);

                $media->update(['ai_processed' => true]);
                
                // Update incident status if damage is confirmed
                if ($data['confidence'] > 0.8) {
                    $media->incident->update(['status' => 'verified']);
                    event(new \App\Events\IncidentUpdated($media->incident));
                }

                return $data;
            }

            Log::error("AI Service API Error: " . $response->body());
        } catch (\Exception $e) {
            Log::error("AI Service Exception: " . $e->getMessage());
        }
        
        return null;
    }
}
