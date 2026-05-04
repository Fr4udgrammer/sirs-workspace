<?php

use App\Models\Media;

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$media = Media::where('file_path', 'like', '%accident_001%')->first();
if ($media) {
    $media->update(['file_path' => 'incidents/accident_001.png']);
    echo "SUCCESS: Updated media path to incidents/accident_001.png";
} else {
    echo "ERROR: Media record not found.";
}
