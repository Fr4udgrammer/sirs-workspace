<?php

namespace App\Events;

use App\Models\User;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class ResponderLocationUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    /**
     * In a professional 5M system, we would broadcast this on a PrivateChannel
     * to ensure only authorized personnel can track responders.
     */
    public function __construct(
        public User $user,
        public float $lat,
        public float $lng
    ) {}

    public function broadcastOn(): array
    {
        return [
            new Channel('responders'),
        ];
    }

    public function broadcastAs(): string
    {
        return 'responder.location.updated';
    }

    public function broadcastWith(): array
    {
        return [
            'id' => $this->user->id,
            'name' => $this->user->name,
            'lat' => $this->lat,
            'lng' => $this->lng,
            'timestamp' => now()->toIso8601String(),
        ];
    }
}
