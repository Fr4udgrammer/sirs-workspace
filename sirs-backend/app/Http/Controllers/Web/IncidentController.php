<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Incident;
use App\Models\User;
use App\Services\ResponderProximityService;
use Inertia\Inertia;

class IncidentController extends Controller
{
    public function index()
    {
        return Inertia::render('Reports/Index', [
            'reports' => Incident::with(['user', 'responder', 'media.aiLog'])->latest()->paginate(10),
            'responders' => User::role('responder')->get(['id', 'name', 'is_on_duty', 'last_lat', 'last_lng']),
            'auth_user_role' => auth()->user()->getRoleNames()->first() ?? 'guest',
        ]);
    }

    public function registry()
    {
        return Inertia::render('Incidents/Index', [
            'incidents' => Incident::with(['user', 'responder', 'media.aiLog'])->latest()->paginate(15),
            'responders' => User::role('responder')->get(['id', 'name', 'is_on_duty']),
        ]);
    }

    public function show(Incident $incident, ResponderProximityService $proximityService)
    {
        return Inertia::render('Reports/Show', [
            'report' => $incident->load(['user', 'media.aiLog']),
            'suggested_responders' => $proximityService->findNearest($incident->lat, $incident->lng),
        ]);
    }

    public function dispatch(Request $request, Incident $incident)
    {
        $request->validate([
            'responder_id' => 'required|exists:users,id',
        ]);

        $incident->update([
            'responder_id' => $request->responder_id,
            'status' => 'dispatched',
            'assigned_at' => now(),
        ]);

        event(new \App\Events\IncidentDispatched($incident));
        event(new \App\Events\IncidentUpdated($incident));

        return back()->with('message', 'Incident successfully dispatched to responder.');
    }

    public function exportExcel()
    {
        return \Maatwebsite\Excel\Facades\Excel::download(new \App\Exports\IncidentsExport, 'incidents_' . now()->format('Y-m-d') . '.xlsx');
    }

    public function exportPdf(Incident $incident)
    {
        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('reports.incident', [
            'incident' => $incident->load('user')
        ]);
        
        return $pdf->download('incident_' . $incident->id . '.pdf');
    }
}
