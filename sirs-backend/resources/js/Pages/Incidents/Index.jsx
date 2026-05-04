import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { 
    MapPin, 
    History, 
    ExternalLink, 
    Shield, 
    User, 
    Search, 
    Filter,
    Download,
    Calendar,
    AlertTriangle,
    CheckCircle,
    Clock
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

// Removed getSeverityDot as it is no longer used in the consolidated UI.

const renderSeverityBadge = (priority, status) => {
    if (status === 'resolved') return <span className="tmap-badge tmap-b-low"><CheckCircle size={10} className="shrink-0" /> Resolved</span>;
    if (status === 'dispatched') return <span className="tmap-badge tmap-b-resp"><Clock size={10} className="shrink-0" /> En Route</span>;
    if (priority === 'high') return <span className="tmap-badge tmap-b-high"><AlertTriangle size={10} className="shrink-0" /> High Priority</span>;
    if (priority === 'medium') return <span className="tmap-badge tmap-b-med">Medium Priority</span>;
    return <span className="tmap-badge tmap-b-low">Low Priority</span>;
};

export default function Index({ incidents, responders }) {
    const activeCount = incidents.data.filter(i => i.status !== 'resolved').length;
    const resolvedCount = incidents.data.filter(i => i.status === 'resolved').length;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <Link href={route('dashboard')} className="text-[10px] font-bold uppercase tracking-widest hover:text-gov-blue transition-colors" style={{ color: 'var(--color-text-muted)' }}>Home</Link>
                            <span className="text-[10px]" style={{ color: 'var(--color-text-faint)' }}>/</span>
                            <span className="text-[10px] font-bold text-gov-blue uppercase tracking-widest">Operations</span>
                        </div>
                        <h2 className="text-xl font-black tracking-tighter font-display uppercase leading-none" style={{ color: 'var(--color-text)' }}>
                            Operations Log
                        </h2>
                    </div>
                </div>
            }
        >
            <Head title="Operations Log | SIRS" />

            <div className="space-y-8">
                {/* Statistics Overview */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="glass-panel p-5 flex items-center gap-5 border-none shadow-premium bg-white/40 backdrop-blur-md rounded-2xl">
                        <div className="w-12 h-12 rounded-xl bg-severity-high/10 flex items-center justify-center text-severity-high shadow-inner">
                            <AlertTriangle size={22} />
                        </div>
                        <div>
                            <div className="text-2xl font-black text-navy leading-none mb-1">{activeCount}</div>
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Alerts</div>
                        </div>
                    </div>
                    <div className="glass-panel p-5 flex items-center gap-5 border-none shadow-premium bg-white/40 backdrop-blur-md rounded-2xl">
                        <div className="w-12 h-12 rounded-xl bg-gov-blue/10 flex items-center justify-center text-gov-blue shadow-inner">
                            <Shield size={22} />
                        </div>
                        <div>
                            <div className="text-2xl font-black text-navy leading-none mb-1">{responders.length}</div>
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Available Units</div>
                        </div>
                    </div>
                    <div className="glass-panel p-5 flex items-center gap-5 border-none shadow-premium bg-white/40 backdrop-blur-md rounded-2xl">
                        <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center text-green-600 shadow-inner">
                            <CheckCircle size={22} />
                        </div>
                        <div>
                            <div className="text-2xl font-black text-navy leading-none mb-1">{resolvedCount}</div>
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Resolved Today</div>
                        </div>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="glass-panel overflow-hidden border-none shadow-premium bg-white/50 backdrop-blur-sm rounded-3xl">
                    {/* Toolbar */}
                    <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="relative group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-gov-blue transition-colors" size={14} />
                                <input 
                                    type="text" 
                                    placeholder="Search operations log..." 
                                    className="pl-11 pr-4 py-2.5 bg-slate-100 border-2 border-transparent rounded-xl text-sm focus:bg-white focus:border-gov-blue/20 focus:ring-4 focus:ring-gov-blue/5 w-80 font-medium transition-all placeholder:text-slate-400"
                                />
                            </div>
                            <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm active:scale-95">
                                <Filter size={14} /> Filter
                            </button>
                        </div>
                        <div className="flex items-center gap-3">
                            <button className="flex items-center gap-2 px-5 py-2.5 bg-navy text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-navy/90 transition-all shadow-lg shadow-navy/20 active:scale-95">
                                <Download size={14} /> Export Dataset
                            </button>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50/50">
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Reference</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Incident Details</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Tactical Sector</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Classification</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Asset Status</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {incidents.data.map((incident) => (
                                    <tr key={incident.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex flex-col">
                                                <span className="text-[11px] font-mono font-black text-gov-blue tracking-tighter">#INC-{incident.id.toString().padStart(4, '0')}</span>
                                                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                                                    {new Date(incident.created_at).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold text-navy group-hover:text-gov-blue transition-colors font-display">{incident.title}</span>
                                                <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1 mt-0.5">
                                                    <Clock size={10} className="opacity-70" /> {formatDistanceToNow(new Date(incident.created_at), { addSuffix: true })}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2.5 text-[11px] font-black text-slate-500 uppercase tracking-widest">
                                                <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 group-hover:text-gov-blue transition-colors">
                                                    <MapPin size={12} />
                                                </div>
                                                {incident.barangay || 'Sector Alpha'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {renderSeverityBadge(incident.priority, incident.status)}
                                        </td>
                                        <td className="px-6 py-4">
                                            {incident.responder ? (
                                                <div className="flex items-center gap-2.5">
                                                    <div className="w-7 h-7 rounded-lg bg-gov-blue/10 flex items-center justify-center shrink-0 border border-gov-blue/10">
                                                        <Shield size={12} className="text-gov-blue" />
                                                    </div>
                                                    <div className="flex flex-col min-w-0">
                                                        <span className="text-[11px] font-bold text-slate-700">{incident.responder.name}</span>
                                                        <div className="flex items-center gap-1.5">
                                                            <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse"></div>
                                                            <span className="text-[9px] font-black text-green-500 uppercase tracking-widest">Active Duty</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2 text-slate-300">
                                                    <div className="w-7 h-7 rounded-lg border border-dashed border-slate-200 bg-slate-50/50 flex items-center justify-center shrink-0">
                                                        <User size={12} />
                                                    </div>
                                                    <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Standby</span>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link 
                                                href={route('reports.show', incident.id)}
                                                className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 text-slate-400 hover:bg-navy hover:text-white transition-all shadow-sm group-hover:shadow hover:scale-105"
                                                title="View Detailed Report"
                                            >
                                                <ExternalLink size={14} />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="px-6 py-6 bg-slate-50/50 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest text-center md:text-left">
                            Intelligence Report: <span className="text-navy">{incidents.total}</span> total entries recorded in current sector
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-2">
                            {incidents.links.map((link, i) => (
                                link.url ? (
                                    <Link
                                        key={i}
                                        href={link.url}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                            link.active 
                                            ? 'bg-navy text-white shadow-lg shadow-navy/20' 
                                            : 'bg-white text-slate-400 hover:bg-slate-100 border border-slate-200 shadow-sm'
                                        }`}
                                    />
                                ) : (
                                    <span
                                        key={i}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                        className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest opacity-40 cursor-not-allowed bg-white text-slate-400 border border-slate-200 shadow-sm"
                                    />
                                )
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{__html: `
                .tmap-badge { 
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 9px; 
                    font-weight: 800; 
                    text-transform: uppercase; 
                    letter-spacing: .08em; 
                    padding: 4px 10px; 
                    border-radius: 8px; 
                    border-width: 1px; 
                    white-space: nowrap;
                    line-height: 1;
                }
                
                .tmap-b-high { background: #FCEBEB; color: #E24B4A; border-color: #F09595; }
                .tmap-b-med  { background: #FAEEDA; color: #BA7517; border-color: #EF9F27; }
                .tmap-b-low  { background: #EAF3DE; color: #3B6D11; border-color: #97C459; }
                .tmap-b-resp { background: #E6F1FB; color: #185FA5; border-color: #93c5fd; }
                
                .dark .tmap-b-high { background: #450a0a; color: #f87171; border-color: #991b1b; }
                .dark .tmap-b-med  { background: #451a03; color: #fbbf24; border-color: #92400e; }
                .dark .tmap-b-low  { background: #064e3b; color: #34d399; border-color: #065f46; }
                .dark .tmap-b-resp { background: #172554; color: #60a5fa; border-color: #1e3a8a; }
            `}} />
        </AuthenticatedLayout>
    );
}
