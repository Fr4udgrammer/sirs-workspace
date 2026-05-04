<?php

namespace App\Http\Controllers;

use App\Models\IncidentReport;
use App\Http\Resources\IncidentReportResource;
use Inertia\Inertia;
use Illuminate\Http\Request;

class IncidentReportController extends Controller
{
    public function index()
    {
        $reports = IncidentReport::with('user')
            ->latest()
            ->paginate(10);

        return Inertia::render('Reports/Index', [
            'reports' => IncidentReportResource::collection($reports),
            'auth_user_role' => auth()->user()->getRoleNames()->first(),
        ]);
    }

    public function show(IncidentReport $report)
    {
        return Inertia::render('Reports/Show', [
            'report' => new IncidentReportResource($report->load('user')),
        ]);
    }

    public function updateStatus(Request $request, IncidentReport $report)
    {
        $request->validate([
            'status' => 'required|in:pending,responding,resolved',
        ]);

        $report->update(['status' => $request->status]);

        return back()->with('message', 'Status updated successfully');
    }
}
