<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Spatie\Activitylog\Models\Activity;
use Inertia\Inertia;

class ActivityLogController extends Controller
{
    public function index()
    {
        return Inertia::render('Admin/ActivityLogs', [
            'logs' => Activity::with('causer')
                ->latest()
                ->paginate(20)
                ->through(fn ($activity) => [
                    'id' => $activity->id,
                    'description' => $activity->description,
                    'subject_type' => basename($activity->subject_type),
                    'causer_name' => $activity->causer?->name ?? 'System',
                    'properties' => $activity->properties,
                    'created_at' => $activity->created_at->format('M d, Y H:i:s'),
                ]),
        ]);
    }
}
