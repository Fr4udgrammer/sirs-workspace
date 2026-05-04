import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { FileText, Eye, BrainCircuit, Radio } from 'lucide-react';

const priorityBg = { high: 'bg-severity-high', medium: 'bg-severity-medium', low: 'bg-severity-low' };

export default function Show({ report, suggested_responders }) {
    const createIncidentIcon = (priority, status) => {
        let colorClass = 'pl';
        let iconMarkup = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';

        if (status === 'resolved') {
            colorClass = 'pl';
            iconMarkup = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>';
        } else if (status === 'dispatched') {
            colorClass = 'pp';
            iconMarkup = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"></polygon></svg>';
        } else if (priority === 'high') {
            colorClass = 'ph';
            iconMarkup = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path></svg>';
        } else if (priority === 'medium') {
            colorClass = 'pm';
            iconMarkup = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';
        } else if (priority === 'low') {
            colorClass = 'pl';
            iconMarkup = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';
        }

        const pulseMarkup = (priority === 'high' && status !== 'resolved') ? '<div class="tmap-pin-pulse"></div>' : '';

        return L.divIcon({
            className: 'custom-leaflet-icon',
            html: `
                <div class="tmap-pin" style="transform: translate(-50%, -100%); position: relative;">
                    <div class="tmap-pin-body ${colorClass}">
                        <span class="tmap-pin-inner">${iconMarkup}</span>
                    </div>
                    ${pulseMarkup}
                </div>
            `,
            iconSize: [32, 32],
            iconAnchor: [16, 32],
            popupAnchor: [0, -32]
        });
    };
    const handleDispatch = (responderId) => {
        router.post(route('reports.dispatch', report.id), { responder_id: responderId }, {
            onSuccess: () => alert('Responder dispatched successfully.')
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link href={route('reports.index')} className="p-2.5 border rounded-xl transition-all active:scale-95 group hover:bg-navy/5" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }}>
                        <span className="text-xl group-hover:-translate-x-1 transition-transform inline-block">←</span>
                    </Link>
                    <div>
                        <h2 className="text-xl font-black tracking-tighter font-display uppercase leading-none" style={{ color: 'var(--color-text)' }}>
                            Intelligence Briefing
                        </h2>
                        <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-[10px] font-black text-gov-blue uppercase tracking-widest bg-gov-tint px-2 py-0.5 rounded border border-gov-blue/20">Case ID: {report.hashid}</span>
                        </div>
                    </div>
                    <div className="h-8 w-[1px] hidden md:block mx-2" style={{ backgroundColor: 'var(--color-border)' }} />
                    <Link href={route('reports.export.pdf', report.id)} className="hidden md:inline-flex items-center gap-2 px-4 py-2 text-[10px] font-black text-white bg-navy rounded-xl hover:bg-navy-500 transition-all uppercase tracking-widest shadow-sm">
                        <FileText size={14} /> Export PDF
                    </Link>
                </div>
            }
        >
            <Head title={`Incident - ${report.title}`} />

            <style dangerouslySetInnerHTML={{__html: `
                /* pins */
                .tmap-pin { z-index: 10; transition: transform .2s; }
                .tmap-pin-body { width: 32px; height: 32px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; border: 2px solid #fff; box-shadow: 0 4px 10px rgba(0,0,0,0.3); }
                .dark .tmap-pin-body { border-color: #1e293b; }
                .tmap-pin-body.ph { background: linear-gradient(135deg, #EF4444, #B91C1C); }
                .tmap-pin-body.pm { background: linear-gradient(135deg, #F59E0B, #B45309); }
                .tmap-pin-body.pl { background: linear-gradient(135deg, #10B981, #047857); }
                .tmap-pin-body.pp { background: linear-gradient(135deg, #185FA5, #0C2D6B); }
                .tmap-pin-inner { transform: rotate(45deg); display: flex; align-items: center; justify-content: center; color: #fff; }
                .tmap-pin-pulse { position: absolute; top: 0; left: 0; width: 32px; height: 32px; border-radius: 50%; border: 2px solid #EF4444; animation: tmap-pulse 2s infinite; opacity: 0; pointer-events: none; }
                @keyframes tmap-pulse { 0%{transform: scale(0.4);opacity:1} 100%{transform: scale(2.0);opacity:0} }
                .custom-leaflet-icon { background: none !important; border: none !important; }
            `}} />

            <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-[1400px] mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-8">
                        <div className="glass-card p-10 relative overflow-hidden group">
                            <div className="flex justify-between items-start mb-8 relative z-10">
                                <span className={`px-4 py-1.5 rounded-lg text-[11px] font-black text-white uppercase tracking-widest ${priorityBg[report.priority] || priorityBg.low}`}>
                                    {report.priority} Priority
                                </span>
                                <span className="text-xs font-bold px-3 py-1 rounded-lg border" style={{ color: 'var(--color-text-muted)', backgroundColor: 'var(--color-input-bg)', borderColor: 'var(--color-border)' }}>{report.created_at}</span>
                            </div>
                            <h1 className="text-4xl md:text-5xl font-black mb-6 uppercase leading-tight font-display tracking-tighter relative z-10" style={{ color: 'var(--color-text)' }}>
                                {report.title}
                            </h1>
                            <p className="text-lg md:text-xl leading-relaxed mb-10 font-light relative z-10" style={{ color: 'var(--color-text-muted)' }}>
                                {report.description}
                            </p>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-8 border-y relative z-10 rounded-2xl px-6" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-input-bg)' }}>
                                <div>
                                    <p className="text-[10px] font-black uppercase mb-2 tracking-widest flex items-center gap-2" style={{ color: 'var(--color-text-faint)' }}><span className="h-1 w-1 bg-gov-blue rounded-full" /> Type</p>
                                    <p className="font-bold text-lg font-display" style={{ color: 'var(--color-text)' }}>{report.type}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase mb-2 tracking-widest flex items-center gap-2" style={{ color: 'var(--color-text-faint)' }}><span className="h-1 w-1 bg-navy rounded-full" /> Barangay</p>
                                    <p className="font-bold text-lg font-display" style={{ color: 'var(--color-text)' }}>{report.barangay}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase mb-2 tracking-widest flex items-center gap-2" style={{ color: 'var(--color-text-faint)' }}><span className="h-1 w-1 bg-gov-blue rounded-full" /> Status</p>
                                    <p className="font-bold text-gov-blue uppercase text-lg tracking-wider bg-gov-tint inline-block px-2 py-0.5 rounded border border-gov-blue/20">{report.status}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase mb-2 tracking-widest flex items-center gap-2" style={{ color: 'var(--color-text-faint)' }}><span className="h-1 w-1 bg-severity-high rounded-full" /> Reporter</p>
                                    <p className="font-bold text-lg font-display truncate" style={{ color: 'var(--color-text)' }}>{report.user?.name}</p>
                                </div>
                            </div>
                        </div>

                        {/* Media */}
                        <div className="glass-card overflow-hidden p-0">
                            <div className="p-6 md:p-8 border-b" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-input-bg)' }}>
                                <h3 className="text-xl font-black uppercase tracking-widest font-display flex items-center gap-3" style={{ color: 'var(--color-text)' }}>
                                    <div className="h-8 w-8 rounded-xl bg-gov-tint flex items-center justify-center border border-gov-blue/20 text-gov-blue">
                                        <Eye size={16} />
                                    </div>
                                    Visual Evidence & AI Analysis
                                </h3>
                            </div>
                            <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                                {report.media?.map((m) => (
                                    <div key={m.id} className="relative rounded-2xl overflow-hidden group shadow-lg border" style={{ borderColor: 'var(--color-border)' }}>
                                        <img src={m.url} alt="Evidence" className="w-full h-72 object-cover group-hover:scale-105 transition-transform duration-700" />
                                        {m.aiLog && (
                                            <div className="absolute inset-0 z-20 bg-navy/90 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col items-center justify-center p-8 text-center">
                                                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-navy to-gov-blue flex items-center justify-center text-white mb-6 shadow-lg">
                                                    <BrainCircuit size={32} />
                                                </div>
                                                <h4 className="text-white font-black uppercase text-xl mb-3 tracking-widest font-display">AI CONFIRMED</h4>
                                                <p className="text-navy-100 text-sm leading-relaxed mb-6">{m.aiLog.result}</p>
                                                <div className="px-5 py-2 bg-white/20 border border-white/30 rounded-xl text-white text-[11px] font-black tracking-widest">
                                                    {(m.aiLog.confidence * 100).toFixed(1)}% CONFIDENCE
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1 space-y-8">
                        <div className="glass-card p-8 rounded-3xl border-navy/10 relative overflow-hidden">
                            <div className="flex items-center justify-between mb-8 relative z-10">
                                <h3 className="text-xl font-black uppercase tracking-widest font-display flex items-center gap-3" style={{ color: 'var(--color-text)' }}>
                                    <div className="p-2 bg-navy/10 rounded-lg border border-navy/20">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-navy"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                                    </div>
                                    Dispatch
                                </h3>
                                <div className="h-3 w-3 rounded-full bg-severity-low animate-pulse" />
                            </div>
                            <p className="text-sm mb-8 font-light leading-relaxed relative z-10" style={{ color: 'var(--color-text-muted)' }}>
                                Nearest on-duty responders identified via <strong style={{ color: 'var(--color-text)' }}>real-time geospatial pulse</strong>.
                            </p>
                            <div className="space-y-4 relative z-10">
                                {suggested_responders.length > 0 ? suggested_responders.map((responder) => (
                                    <div key={responder.id} className="p-5 rounded-2xl border hover:border-navy/30 transition-all duration-300 group" style={{ backgroundColor: 'var(--color-input-bg)', borderColor: 'var(--color-border)' }}>
                                        <div className="flex justify-between items-start mb-5">
                                            <div className="flex items-center gap-4">
                                                <div className="h-12 w-12 rounded-xl bg-navy text-white flex items-center justify-center text-xl font-black shadow-sm">{responder.name.charAt(0)}</div>
                                                <div>
                                                    <p className="font-bold text-lg font-display group-hover:text-gov-blue transition-colors" style={{ color: 'var(--color-text)' }}>{responder.name}</p>
                                                    <p className="text-severity-low text-[10px] font-black uppercase tracking-widest mt-0.5 flex items-center gap-1">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-severity-low animate-pulse" />AVAILABLE
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="text-[10px] font-black text-gov-blue bg-gov-tint px-3 py-1.5 rounded-lg border border-gov-blue/20 uppercase tracking-widest">
                                                {parseFloat(responder.distance).toFixed(2)} km
                                            </span>
                                        </div>
                                        <button onClick={() => handleDispatch(responder.id)} className="w-full py-3.5 bg-navy text-white text-[11px] font-black uppercase tracking-widest rounded-xl hover:bg-navy-500 transition-all duration-300 active:scale-95 shadow-sm">
                                            Dispatch Responder
                                        </button>
                                    </div>
                                )) : (
                                    <div className="text-center py-16 border-2 border-dashed rounded-3xl" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-input-bg)' }}>
                                        <div className="flex justify-center mb-4 opacity-50"><Radio size={48} /></div>
                                        <p className="text-sm font-black uppercase tracking-widest" style={{ color: 'var(--color-text-faint)' }}>No responders in range</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Mini-Map */}
                        <div className="glass-card h-80 rounded-3xl overflow-hidden p-0 relative">
                            <MapContainer center={[parseFloat(report.lat), parseFloat(report.lng)]} zoom={15} scrollWheelZoom={false} zoomControl={false} className="h-full w-full z-10">
                                <TileLayer 
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" 
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                />
                                <Marker 
                                    position={[parseFloat(report.lat), parseFloat(report.lng)]} 
                                    icon={createIncidentIcon(report.priority, report.status)}
                                />
                            </MapContainer>
                            <div className="absolute bottom-4 left-4 z-[1000] backdrop-blur-md px-4 py-2 rounded-xl border shadow-lg flex items-center gap-3" style={{ backgroundColor: 'var(--color-panel)', borderColor: 'var(--color-border)' }}>
                                <div className="h-2 w-2 bg-navy rounded-full animate-pulse" />
                                <p className="text-[10px] font-black uppercase tracking-widest font-mono" style={{ color: 'var(--color-text)' }}>GPS: {report.lat}, {report.lng}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
