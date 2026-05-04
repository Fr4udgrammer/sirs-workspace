import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function AiIndex() {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <Link href={route('dashboard')} className="text-[10px] font-bold uppercase tracking-widest hover:text-gov-blue transition-colors" style={{ color: 'var(--color-text-muted)' }}>Home</Link>
                            <span className="text-[10px]" style={{ color: 'var(--color-text-faint)' }}>/</span>
                            <span className="text-[10px] font-bold text-gov-blue uppercase tracking-widest">Intelligence</span>
                        </div>
                        <h2 className="text-xl font-black tracking-tighter font-display uppercase leading-none" style={{ color: 'var(--color-text)' }}>
                            AI Classifications
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="AI Classifications" />
            <div className="glass-panel p-6 rounded-2xl min-h-[70vh] flex items-center justify-center border" style={{ borderColor: 'var(--color-border)' }}>
                <div className="text-center">
                    <h3 className="text-2xl font-bold font-display mb-2">AI Processing Queue</h3>
                    <p className="opacity-60 text-sm">Review image classification results and confidence scores.</p>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
