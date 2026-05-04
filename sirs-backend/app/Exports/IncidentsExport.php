<?php

namespace App\Exports;

use App\Models\Incident;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class IncidentsExport implements FromCollection, WithHeadings, WithMapping
{
    /**
    * @return \Illuminate\Support\Collection
    */
    public function collection()
    {
        return Incident::with('user')->get();
    }

    public function headings(): array
    {
        return [
            'ID',
            'Reporter',
            'Title',
            'Type',
            'Barangay',
            'Status',
            'Priority',
            'Latitude',
            'Longitude',
            'Date Reported',
        ];
    }

    public function map($incident): array
    {
        return [
            $incident->id,
            $incident->user->name,
            $incident->title,
            $incident->type,
            $incident->barangay,
            strtoupper($incident->status),
            strtoupper($incident->priority),
            $incident->lat,
            $incident->lng,
            $incident->created_at->toDateTimeString(),
        ];
    }
}
