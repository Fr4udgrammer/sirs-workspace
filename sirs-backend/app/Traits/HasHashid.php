<?php

namespace App\Traits;

use Vinkla\Hashids\Facades\Hashids;

trait HasHashid
{
    public function getHashidAttribute(): string
    {
        return Hashids::encode($this->id);
    }

    public static function findByHashid(string $hashid)
    {
        $id = Hashids::decode($hashid);
        
        if (empty($id)) {
            return null;
        }

        return static::find($id[0]);
    }
}
