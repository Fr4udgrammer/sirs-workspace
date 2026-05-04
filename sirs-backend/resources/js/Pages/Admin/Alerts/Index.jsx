import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function AlertsIndex() {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <Link href={route('dashboard')} className="text-[10px] font-bold uppercase tracking-widest hover:text-gov-blue transition-colors" style={{ color: 'var(--color-text-muted)' }}>Home</Link>
                            <span className="text-[10px]" style={{ color: 'var(--color-text-faint)' }}>/</span>
                            <span className="text-[10px] font-bold text-gov-blue uppercase tracking-widest">Administration</span>
                        </div>
                        <h2 className="text-xl font-black tracking-tighter font-display uppercase leading-none" style={{ color: 'var(--color-text)' }}>
                            Broadcast Alerts
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Broadcast Alerts" />
            <div className="glass-panel p-6 rounded-2xl min-h-[70vh] flex items-center justify-center border" style={{ borderColor: 'var(--color-border)' }}>
                <div className="text-center">
                    <h3 className="text-2xl font-bold font-display mb-2">Emergency Broadcasts</h3>
                    <p className="opacity-60 text-sm">Send system-wide Push Notifications to field operatives.</p>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
