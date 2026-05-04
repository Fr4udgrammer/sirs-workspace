<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class IncidentReportResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'status' => $this->status,
            'severity' => $this->severity,
            'location' => [
                'lat' => $this->location_lat,
                'long' => $this->location_long,
                'address' => $this->address,
            ],
            'ai' => [
                'classification' => $this->ai_classification,
                'confidence' => $this->ai_confidence,
                'details' => $this->ai_details,
            ],
            'image_url' => $this->image_path ? asset('storage/' . $this->image_path) : null,
            'user' => [
                'name' => $this->user->name,
            ],
            'created_at' => $this->created_at->diffForHumans(),
        ];
    }
}
