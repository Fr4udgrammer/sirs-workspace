import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function ActivityLogs({ logs }) {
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
                            Audit Trail Explorer
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Audit Logs" />

            <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto">
                <div className="glass-card overflow-hidden">
                    <div className="overflow-x-auto custom-scrollbar">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr style={{ borderColor: 'var(--color-border)' }} className="border-b">
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest" style={{ color: 'var(--color-text-faint)' }}>Timestamp</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest" style={{ color: 'var(--color-text-faint)' }}>Action / Description</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest" style={{ color: 'var(--color-text-faint)' }}>Causer</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest" style={{ color: 'var(--color-text-faint)' }}>Subject</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-right" style={{ color: 'var(--color-text-faint)' }}>Data</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y" style={{ '--tw-divide-opacity': 1, borderColor: 'var(--color-border)' }}>
                                {logs.data.map((log) => (
                                    <tr key={log.id} className="group transition-colors" style={{ ':hover': { backgroundColor: 'var(--color-hover-bg)' } }}
                                        onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--color-hover-bg)'}
                                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="text-[11px] font-mono" style={{ color: 'var(--color-text-faint)' }}>{log.created_at}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`h-2 w-2 rounded-full ${
                                                    log.description.includes('created') ? 'bg-severity-low' : 
                                                    (log.description.includes('updated') ? 'bg-severity-medium' : 'bg-severity-pending')
                                                }`} />
                                                <span className="text-sm font-bold" style={{ color: 'var(--color-text)' }}>{log.description}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="h-6 w-6 rounded-full bg-navy/10 flex items-center justify-center text-[10px] font-black text-navy">
                                                    {log.causer_name.charAt(0)}
                                                </div>
                                                <span className="text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>{log.causer_name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tighter" style={{ backgroundColor: 'var(--color-input-bg)', color: 'var(--color-text-faint)' }}>
                                                {log.subject_type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="text-[10px] font-black text-gov-blue uppercase hover:underline">
                                                View Raw JSON
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    
                    {/* Pagination */}
                    {logs.links && (
                        <div className="px-6 py-4 border-t flex justify-center" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-input-bg)' }}>
                            <span className="text-[10px] font-bold uppercase" style={{ color: 'var(--color-text-faint)' }}>Page {logs.current_page} of {logs.last_page}</span>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
