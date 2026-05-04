<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Incident;
use App\Models\User;

class MapController extends Controller
{
    public function index()
    {
        // Load active or recent incidents with their related media
        $incidents = Incident::with(['media.aiLog', 'user'])
            ->orderBy('created_at', 'desc')
            ->get();

        // Load responders currently on duty
        $responders = User::role('responder')
            ->where('is_on_duty', true)
            ->whereNotNull('last_lat')
            ->whereNotNull('last_lng')
            ->get();

        return Inertia::render('Map/Index', [
            'incidents' => $incidents,
            'responders' => $responders,
        ]);
    }
}
