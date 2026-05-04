<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class IncidentReport extends Model
{
    use SoftDeletes, LogsActivity;

    protected $fillable = [
        'user_id',
        'title',
        'description',
        'location_lat',
        'location_long',
        'address',
        'status',
        'severity',
        'image_path',
        'ai_classification',
        'ai_confidence',
        'ai_details'
    ];

    protected $casts = [
        'ai_details' => 'json',
        'location_lat' => 'float',
        'location_long' => 'float',
        'ai_confidence' => 'float'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['status', 'severity', 'ai_classification'])
            ->logOnlyDirty();
    }
}
