import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import IncidentMap from '@/Components/IncidentMap';
import StatsOverview from '@/Components/StatsOverview';
import { useEffect } from 'react';
import { router } from '@inertiajs/react';
import { FileSpreadsheet, MapPin, Activity, Clock, ChevronRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const getPriorityColor = (p) => p === 'high' ? '#E2484A' : p === 'medium' ? '#BA7517' : '#3B6D11';

const getSeverityDot = (priority, status) => {
    if (status === 'resolved') return 'tmap-dot-g';
    if (status === 'dispatched') return 'tmap-dot-b';
    if (priority === 'high') return 'tmap-dot-r';
    if (priority === 'medium') return 'tmap-dot-a';
    return 'tmap-dot-g';
};

const renderSeverityBadge = (priority, status) => {
    if (status === 'resolved') return <span className="tmap-badge tmap-b-low">Resolved</span>;
    if (status === 'dispatched') return <span className="tmap-badge tmap-b-resp">En Route</span>;
    if (priority === 'high') return <span className="tmap-badge tmap-b-high">High</span>;
    if (priority === 'medium') return <span className="tmap-badge tmap-b-med">Med</span>;
    return <span className="tmap-badge tmap-b-low">Low</span>;
};

export default function Index({ reports, responders, auth_user_role }) {
    useEffect(() => {
        const channel = window.Echo.channel('incidents')
            .listen('.incident.reported', () => router.reload({ only: ['reports'] }))
            .listen('.incident.updated', () => router.reload({ only: ['reports'] }));
        return () => window.Echo.leaveChannel('incidents');
    }, []);

    const handleDispatch = (incidentId, responderId) => {
        router.post(route('reports.dispatch', incidentId), { responder_id: responderId }, {
            preserveScroll: true,
            onSuccess: () => alert('Responder dispatched successfully.')
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <Link href={route('dashboard')} className="text-[10px] font-bold uppercase tracking-widest hover:text-gov-blue transition-colors" style={{ color: 'var(--color-text-muted)' }}>Home</Link>
                            <span className="text-[10px]" style={{ color: 'var(--color-text-faint)' }}>/</span>
                            <span className="text-[10px] font-bold text-gov-blue uppercase tracking-widest">Main Menu</span>
                        </div>
                        <h2 className="text-xl font-black tracking-tighter font-display uppercase leading-none" style={{ color: 'var(--color-text)' }}>
                            Control Center
                        </h2>
                    </div>
                    <div className="h-8 w-[1px] hidden md:block mx-4" style={{ backgroundColor: 'var(--color-border)' }} />
                    <div className="flex items-center gap-2 mr-4">
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/20">
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                            <span className="text-[10px] font-bold text-green-600 uppercase tracking-wider">System Online</span>
                        </div>
                    </div>
                    <Link href={route('reports.export.excel')} className="hidden md:inline-flex items-center gap-2 px-4 py-2 text-[10px] font-black text-white bg-navy rounded-xl hover:bg-navy-500 transition-all uppercase tracking-widest shadow-sm">
                        <FileSpreadsheet size={14} /> Export Data
                    </Link>
                </div>
            }
        >
            <Head title="Command Center" />
            <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto">
                <StatsOverview reports={reports} />
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Live Feed */}
                    <div className="lg:col-span-1 space-y-4 overflow-y-auto max-h-[800px] pr-2 custom-scrollbar">
                        <div className="flex items-center justify-between mb-4 glass-panel px-4 py-3 rounded-2xl border-none shadow-none bg-transparent">
                            <h3 className="text-[11px] font-black uppercase tracking-widest flex items-center gap-2" style={{ color: 'var(--color-text-muted)' }}>
                                <Activity size={14} className="text-gov-blue" />
                                Live Intelligence Feed
                            </h3>
                            <div className="flex items-center gap-2">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                </span>
                                <span className="text-[9px] font-bold uppercase tracking-tighter text-green-600">Active Scan</span>
                            </div>
                        </div>

                        <div className="space-y-1">
                            {reports.data.map((report) => (
                                <div key={report.id} className="tmap-inc-item group">
                                    <Link href={route('reports.show', report.id)} className="block">
                                        <div className="tmap-inc-top">
                                            <div className={`tmap-dot ${getSeverityDot(report.priority, report.status)}`}></div>
                                            <span className="tmap-inc-title">{report.title}</span>
                                            {renderSeverityBadge(report.priority, report.status)}
                                        </div>
                                        <div className="tmap-inc-meta">
                                            <MapPin size={10}/> {report.barangay} · {formatDistanceToNow(new Date(report.created_at), { addSuffix: true })}
                                        </div>
                                    </Link>

                                    {report.status !== 'resolved' && (
                                        <div className="mt-3 flex items-center gap-2">
                                            <div className="flex-1 relative">
                                                <select 
                                                    className="w-full text-[10px] font-bold uppercase tracking-widest rounded-lg border-none bg-navy/5 hover:bg-navy/10 transition-all py-1.5 pl-3 pr-8 appearance-none cursor-pointer"
                                                    onChange={(e) => handleDispatch(report.id, e.target.value)} 
                                                    defaultValue=""
                                                >
                                                    <option value="" disabled>Deploy Unit</option>
                                                    {responders.map(r => (<option key={r.id} value={r.id}>{r.name}</option>))}
                                                </select>
                                                <ChevronRight size={12} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-40" />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                    {/* Map */}
                    <div className="lg:col-span-2">
                        <div className="glass-card p-2 h-full w-full min-h-[600px] relative overflow-hidden">
                            <IncidentMap incidents={reports.data} />
                            <div className="absolute top-6 left-6 z-[500] pointer-events-none">
                                <div className="tmap-layer-tag">
                                    <div className="tmap-layer-tag-dot"></div> LIVE · TAGOLOAN GRID
                                </div>
                            </div>
                            <div className="absolute bottom-24 left-6 z-[500]">
                                <div className="tmap-legend">
                                    <div className="tmap-leg-title">Map Legend</div>
                                    <div className="tmap-leg-row"><div className="tmap-dot tmap-dot-r"></div>High severity</div>
                                    <div className="tmap-leg-row"><div className="tmap-dot tmap-dot-a"></div>Medium severity</div>
                                    <div className="tmap-leg-row"><div className="tmap-dot tmap-dot-b"></div>En route</div>
                                    <div className="tmap-leg-row"><div className="tmap-dot tmap-dot-g"></div>Resolved</div>
                                    <div className="tmap-leg-row"><div className="tmap-dot" style={{background:'#185FA5', border: '1px solid #fff'}}></div>Active Responder</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{__html: `
                .tmap-legend { background: var(--color-panel); backdrop-filter: blur(12px); border: 0.5px solid var(--color-border); border-radius: 12px; padding: 14px 18px; box-shadow: 0 4px 15px rgba(0,0,0,0.08); min-width: 160px; }
                .tmap-leg-title { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .1em; color: var(--color-text-tertiary, var(--color-text-muted)); margin-bottom: 10px; }
                .tmap-leg-row { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; font-size: 11px; font-weight: 600; color: var(--color-text-secondary, var(--color-text)); }
                .tmap-leg-row:last-child { margin-bottom: 0; }
                
                .tmap-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
                .tmap-dot-r { background: #E24B4A; box-shadow: 0 0 4px rgba(226,75,74,0.4); }
                .tmap-dot-a { background: #BA7517; box-shadow: 0 0 4px rgba(186,117,23,0.4); }
                .tmap-dot-g { background: #3B6D11; }
                .tmap-dot-b { background: #185FA5; }

                .tmap-layer-tag { background: rgba(12,45,107,0.9); backdrop-filter: blur(4px); color: #fff; font-size: 10px; font-weight: 800; padding: 8px 14px; border-radius: 99px; letter-spacing: .08em; display: flex; align-items: center; gap: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.15); border: 0.5px solid rgba(255,255,255,0.1); }
                .tmap-layer-tag-dot { width: 8px; height: 8px; background: #ef4444; border-radius: 50%; animation: tmap-blink 1.5s infinite; box-shadow: 0 0 8px #ef4444; }
                
                /* List Styles */
                .tmap-inc-item { padding: 14px 16px; border-bottom: 0.5px solid var(--color-border); cursor: pointer; transition: all .15s; position: relative; background: var(--color-surface); border-radius: 12px; margin-bottom: 8px; border: 0.5px solid transparent; }
                .tmap-inc-item:hover { background: var(--color-hover-bg); border-color: var(--color-border); }
                .tmap-inc-top { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
                .tmap-inc-title { font-size: 13px; font-weight: 700; color: var(--color-text); flex: 1; font-family: 'Outfit', sans-serif; }
                .tmap-inc-meta { font-size: 11px; color: var(--color-text-faint); display: flex; align-items: center; gap: 4px; font-weight: 500; }
                
                .tmap-badge { font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: .05em; padding: 2px 8px; border-radius: 6px; }
                .tmap-b-high { background: #FCEBEB; color: #E24B4A; border: 0.5px solid #F09595; }
                .tmap-b-med  { background: #FAEEDA; color: #BA7517; border: 0.5px solid #EF9F27; }
                .tmap-b-low  { background: #EAF3DE; color: #3B6D11; border: 0.5px solid #97C459; }
                .tmap-b-resp { background: #E6F1FB; color: #185FA5; border: 0.5px solid #93c5fd; }
                
                .dark .tmap-b-high { background: #450a0a; color: #f87171; border-color: #991b1b; }
                .dark .tmap-b-med  { background: #451a03; color: #fbbf24; border-color: #92400e; }
                .dark .tmap-b-low  { background: #064e3b; color: #34d399; border-color: #065f46; }

                @keyframes tmap-blink { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.4;transform:scale(0.8)} }
            `}} />
        </AuthenticatedLayout>
    );
}
