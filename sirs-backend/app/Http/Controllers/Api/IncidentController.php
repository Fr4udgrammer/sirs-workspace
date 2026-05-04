<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Incident;
use App\Models\Media;
use Illuminate\Support\Str;

class IncidentController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        
        $query = Incident::with(['user', 'media.aiLog']);

        if ($user->hasRole('admin')) {
            // Full access
        } else if ($user->hasRole('responder')) {
            // For now, responders see all, but in Phase 2 we filter by assignment
        } else {
            $query->where('user_id', $user->id);
        }

        return response()->json($query->latest()->get());
    }

    public function store(Request $request, \App\Services\SecurityService $security)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'type' => 'required|string',
            'lat' => 'required|numeric',
            'lng' => 'required|numeric',
            'barangay' => 'required|string',
            'image' => 'required|image|max:5120',
        ]);

        if ($request->hasFile('image') && !$security->scanFile($request->file('image'))) {
            return response()->json(['message' => 'Security threat detected in file.'], 422);
        }

        $incident = Incident::create([
            'user_id' => $request->user()->id,
            'title' => $request->title,
            'description' => $request->description,
            'type' => $request->type,
            'lat' => $request->lat,
            'lng' => $request->lng,
            'barangay' => $request->barangay,
            'status' => 'pending',
        ]);

        if ($request->hasFile('image')) {
            $file = $request->file('image');
            $filename = Str::uuid() . '.' . $file->getClientOriginalExtension();
            
            // Storing in public folder for mobile access
            $path = $file->storeAs('incidents', $filename, 'public');

            $media = Media::create([
                'incident_id' => $incident->id,
                'file_path' => 'incidents/' . $filename,
                'file_type' => $file->getMimeType(),
                'ai_processed' => false,
            ]);
            
            \App\Jobs\AnalyzeIncidentImage::dispatch($media);
        }

        \App\Events\IncidentReported::dispatch($incident);

        return response()->json([
            'message' => 'Incident reported successfully',
            'incident' => $incident->load('media'),
        ], 201);
    }

    public function show(Incident $incident)
    {
        return response()->json($incident->load(['user', 'media.aiLog']));
    }

    public function assigned(Request $request)
    {
        $incident = Incident::with(['user', 'media.aiLog'])
            ->where('responder_id', $request->user()->id)
            ->where('status', 'dispatched')
            ->first();

        return response()->json($incident);
    }
}
