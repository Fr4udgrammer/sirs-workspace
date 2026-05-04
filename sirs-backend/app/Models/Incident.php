<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use App\Traits\HasHashid;

class Incident extends Model
{
    use LogsActivity, HasHashid;

    protected $fillable = [
        'user_id', 'responder_id', 'title', 'description', 'type', 'lat', 'lng', 'barangay', 'status', 'priority', 'assigned_at'
    ];
    
    protected $appends = ['image_url'];

    public function getImageUrlAttribute()
    {
        $media = $this->media()->first();
        if ($media && $media->file_path) {
            // Using a relative path for flexibility, or you can use Storage::url()
            // For mobile compatibility with local dev, we often need the full IP
            return 'http://192.168.1.45:8000/storage/' . $media->file_path;
        }
        return null;
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['status', 'priority', 'title'])
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs();
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function media(): HasMany
    {
        return $this->hasMany(Media::class);
    }

    public function responder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'responder_id');
    }
}
