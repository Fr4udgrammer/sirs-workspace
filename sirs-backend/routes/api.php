<?php

use App\Http\Controllers\Api\AuthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        $user = $request->user();
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'roles' => $user->roles->map(fn($role) => ['name' => $role->name]),
            'permissions' => $user->getPermissionNames(),
        ];
    });
    Route::post('/logout', [AuthController::class, 'logout']);

    // Incidents
    Route::get('/incidents/assigned', [App\Http\Controllers\Api\IncidentController::class, 'assigned']);
    Route::get('/incidents', [App\Http\Controllers\Api\IncidentController::class, 'index']);
    Route::post('/incidents', [App\Http\Controllers\Api\IncidentController::class, 'store']);
    Route::get('/incidents/{incident}', [App\Http\Controllers\Api\IncidentController::class, 'show']);

    // Real-time Location
    Route::post('/location/update', [App\Http\Controllers\Api\LocationController::class, 'update']);
    Route::post('/location/toggle-duty', [App\Http\Controllers\Api\LocationController::class, 'toggleDuty']);
});
