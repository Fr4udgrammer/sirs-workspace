<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class AnalyzeIncidentImage implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public function __construct(public \App\Models\Media $media)
    {
    }

    /**
     * Execute the job.
     */
    public function handle(\App\Services\AiService $aiService): void
    {
        $aiService->analyzeMedia($this->media);
    }
}
