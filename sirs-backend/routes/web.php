<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', function () {
        return redirect()->route('reports.index');
    })->name('dashboard');

    Route::get('/reports', [App\Http\Controllers\Web\IncidentController::class, 'index'])->name('reports.index');
    Route::get('/incidents', [App\Http\Controllers\Web\IncidentController::class, 'registry'])->name('incidents.index');
    Route::get('/reports/export-excel', [App\Http\Controllers\Web\IncidentController::class, 'exportExcel'])->name('reports.export.excel');
    Route::get('/reports/{incident}', [App\Http\Controllers\Web\IncidentController::class, 'show'])->name('reports.show');
    Route::post('/reports/{incident}/dispatch', [App\Http\Controllers\Web\IncidentController::class, 'dispatch'])->name('reports.dispatch');
    Route::get('/reports/{incident}/export-pdf', [App\Http\Controllers\Web\IncidentController::class, 'exportPdf'])->name('reports.export.pdf');
    
    // Web Features
    Route::get('/map', [App\Http\Controllers\Web\MapController::class, 'index'])->name('map.index');
    Route::get('/analytics', [App\Http\Controllers\Web\AnalyticsController::class, 'index'])->name('analytics.index');
    Route::get('/ai', [App\Http\Controllers\Web\AiClassificationController::class, 'index'])->name('ai.index');

    // Admin
    Route::get('/audit-logs', [App\Http\Controllers\Admin\ActivityLogController::class, 'index'])->name('admin.logs');
    Route::get('/personnel', [App\Http\Controllers\Admin\PersonnelController::class, 'index'])->name('personnel.index');
    Route::get('/alerts/broadcast', [App\Http\Controllers\Admin\AlertController::class, 'index'])->name('alerts.broadcast');
    Route::get('/settings', [App\Http\Controllers\Admin\SystemSettingController::class, 'index'])->name('settings.index');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
