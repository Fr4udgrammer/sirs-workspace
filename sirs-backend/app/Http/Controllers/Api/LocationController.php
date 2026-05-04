<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Events\ResponderLocationUpdated;

class LocationController extends Controller
{
    /**
     * Update the responder's live location and broadcast it.
     */
    public function update(Request $request)
    {
        $request->validate([
            'lat' => 'required|numeric',
            'lng' => 'required|numeric',
        ]);

        $user = $request->user();

        // Persist to database for proximity queries
        $user->update([
            'last_lat' => $request->lat,
            'last_lng' => $request->lng,
            'last_seen_at' => now(),
            'is_on_duty' => true // Assume they are on duty if they are pulsing
        ]);

        // Broadcast the location change for live map
        event(new ResponderLocationUpdated($user, $request->lat, $request->lng));

        return response()->json([
            'status' => 'success',
            'message' => 'Location updated and broadcasted.'
        ]);
    }

    public function toggleDuty(Request $request)
    {
        $request->validate([
            'is_on_duty' => 'required|boolean',
        ]);

        $request->user()->update([
            'is_on_duty' => $request->is_on_duty
        ]);

        return response()->json([
            'status' => 'success',
            'is_on_duty' => $request->user()->is_on_duty
        ]);
    }
}
