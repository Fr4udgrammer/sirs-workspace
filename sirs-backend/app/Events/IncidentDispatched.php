<?php

namespace App\Events;

use App\Models\Incident;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class IncidentDispatched implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Incident $incident)
    {
    }

    public function broadcastOn(): array
    {
        /**
         * In production, this should be a PrivateChannel so only the 
         * assigned responder can receive the dispatch notification.
         */
        return [
            new Channel('responders.' . $this->incident->responder_id),
        ];
    }

    public function broadcastAs(): string
    {
        return 'incident.dispatched';
    }

    public function broadcastWith(): array
    {
        return [
            'id' => $this->incident->id,
            'title' => $this->incident->title,
            'location' => $this->incident->barangay,
            'priority' => $this->incident->priority,
            'timestamp' => now()->toIso8601String(),
        ];
    }
}
