<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\DB;

class ResponderProximityService
{
    /**
     * Find the nearest available responders to a specific set of coordinates.
     * Uses the Haversine formula for precision.
     */
    public function findNearest(float $lat, float $lng, int $limit = 5)
    {
        return User::role('responder')
            ->where('is_on_duty', true)
            ->whereNotNull('last_lat')
            ->whereNotNull('last_lng')
            ->select('users.*')
            ->selectRaw(
                '( 6371 * acos( cos( radians(?) ) * cos( radians( last_lat ) ) * cos( radians( last_lng ) - radians(?) ) + sin( radians(?) ) * sin( radians( last_lat ) ) ) ) AS distance',
                [$lat, $lng, $lat]
            )
            ->orderBy('distance')
            ->limit($limit)
            ->get();
    }
}
