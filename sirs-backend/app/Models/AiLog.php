<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AiLog extends Model
{
    protected $fillable = [
        'media_id', 'label', 'confidence', 'metadata'
    ];

    protected $casts = [
        'metadata' => 'array'
    ];

    public function media(): BelongsTo
    {
        return $this->belongsTo(Media::class);
    }
}
