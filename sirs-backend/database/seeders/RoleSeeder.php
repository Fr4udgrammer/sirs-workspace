<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        // Permissions
        $permissions = [
            // Report Management
            'view reports',
            'create reports',
            'edit reports',
            'delete reports',
            'archive reports',
            'export reports',
            
            // Incident Response
            'dispatch responders',
            'resolve incidents',
            'verify ai results',
            
            // System Administration
            'manage users',
            'view audit logs',
            'manage ai settings',
            'manage system settings',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission]);
        }

        // Roles
        $adminRole = Role::firstOrCreate(['name' => 'admin']);
        $adminRole->syncPermissions(Permission::all());

        $responderRole = Role::firstOrCreate(['name' => 'responder']);
        $responderRole->syncPermissions([
            'view reports', 
            'edit reports', 
            'resolve incidents', 
            'dispatch responders',
            'verify ai results',
            'export reports'
        ]);

        $citizenRole = Role::firstOrCreate(['name' => 'citizen']);
        $citizenRole->syncPermissions(['view reports', 'create reports']);

        // Default Admin
        $admin = \App\Models\User::updateOrCreate(
            ['email' => 'admin@sirs.ph'],
            [
                'name' => 'SIRS Admin',
                'password' => \Illuminate\Support\Facades\Hash::make('password'),
            ]
        );
        $admin->assignRole($adminRole);

        // Default Citizen (Netizine)
        $citizen = \App\Models\User::updateOrCreate(
            ['email' => 'citizen@sirs.ph'],
            [
                'name' => 'Juan Netizen',
                'password' => \Illuminate\Support\Facades\Hash::make('password'),
            ]
        );
        $citizen->assignRole($citizenRole);

        // Default Responder
        $responder = \App\Models\User::updateOrCreate(
            ['email' => 'responder@sirs.ph'],
            [
                'name' => 'MDRRMO Responder',
                'password' => \Illuminate\Support\Facades\Hash::make('password'),
            ]
        );
        $responder->assignRole($responderRole);
    }
}


