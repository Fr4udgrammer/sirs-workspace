import React, { useState, useMemo, useEffect } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { 
    AlertTriangle, Info, MapPin, Navigation, Send, ZoomIn, ZoomOut, 
    Crosshair, Map as MapIcon, Filter, Layers, CheckCircle, Activity,
    Lock, Unlock
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { MapContainer, TileLayer, Marker, Popup, useMap, ZoomControl, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';

// Custom component to handle heatmap
function HeatmapLayer({ points, intensity = 0.5 }) {
    const map = useMap();

    useEffect(() => {
        if (!map || !points || !points.length) return;

        const heatLayer = L.heatLayer(points, {
            radius: 25,
            blur: 15,
            maxZoom: 17,
            gradient: {
                0.4: '#185FA5',
                0.65: '#BA7517',
                1: '#E24B4A'
            }
        }).addTo(map);

        return () => {
            map.removeLayer(heatLayer);
        };
    }, [map, points, intensity]);

    return null;
}

// Custom component to handle map view updates
function ChangeView({ center, zoom }) {
    const map = useMap();
    useEffect(() => {
        if (center) {
            map.setView(center, zoom || map.getZoom());
        }
    }, [center, zoom, map]);
    return null;
}

// Custom component to handle map locking dynamically
function MapLockHandler({ isLocked }) {
    const map = useMap();
    
    useEffect(() => {
        if (isLocked) {
            map.scrollWheelZoom.disable();
            map.dragging.disable();
        } else {
            map.scrollWheelZoom.enable();
            map.dragging.enable();
        }
    }, [isLocked, map]);

    return null;
}

export default function MapIndex({ incidents = [], responders = [] }) {
    const [filter, setFilter] = useState('all');
    const [toggles, setToggles] = useState({
        heatmap: true,
        responder: true,
        barangay: true,
        aiVerified: false,
        isLocked: true
    });
    const [activeIncidentId, setActiveIncidentId] = useState(null);
    const [mapInstance, setMapInstance] = useState(null);

    // Tagoloan, Misamis Oriental center
    const DEFAULT_CENTER = [8.5417, 124.7500];
    const DEFAULT_ZOOM = 14;

    const toggleSetting = (key) => setToggles(prev => ({ ...prev, [key]: !prev[key] }));

    const filteredIncidents = useMemo(() => {
        return incidents.filter(inc => {
            if (toggles.aiVerified && inc.status !== 'verified') return false;
            if (filter === 'all') return true;
            if (filter === 'high' && inc.priority === 'high') return true;
            if (filter === 'med' && inc.priority === 'medium') return true;
            if (filter === 'low' && (inc.priority === 'low' || inc.status === 'resolved')) return true;
            return false;
        });
    }, [incidents, filter, toggles.aiVerified]);

    const activeCount = incidents.filter(i => i.status !== 'resolved').length;
    const resolvedCount = incidents.filter(i => i.status === 'resolved').length;

    // Create custom Leaflet icons
    const createIncidentIcon = (priority, status) => {
        let colorClass = 'pl';
        // Default to a generic info icon
        let iconMarkup = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';

        if (status === 'resolved') {
            colorClass = 'pl';
            // Checkmark for resolved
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
            // Info icon for low severity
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

    const responderIcon = L.divIcon({
        className: 'custom-leaflet-icon',
        html: `
            <div class="tmap-responder" style="transform: translate(-50%, -50%);">
                <div class="tmap-resp-dot"><span class="tmap-resp-label">R</span></div>
            </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
    });

    const heatmapPoints = useMemo(() => {
        return incidents
            .filter(i => i.lat && i.lng && i.status !== 'resolved')
            .map(i => [i.lat, i.lng, i.priority === 'high' ? 1.0 : (i.priority === 'medium' ? 0.6 : 0.3)]);
    }, [incidents]);

    const renderSeverityBadge = (priority, status) => {
        if (status === 'resolved') {
            return <span className="tmap-badge tmap-b-low">Resolved</span>;
        }
        if (status === 'verified') {
            return <span className="tmap-badge tmap-b-low" style={{background: '#E0F2FE', color: '#0369A1'}}>Verified</span>;
        }
        if (priority === 'high') return <span className="tmap-badge tmap-b-high">High</span>;
        if (priority === 'medium') return <span className="tmap-badge tmap-b-med">Med</span>;
        return <span className="tmap-badge tmap-b-low">Low</span>;
    };

    const getSeverityDot = (priority, status) => {
        if (status === 'resolved') return 'tmap-dot-g';
        if (status === 'dispatched') return 'tmap-dot-b';
        if (priority === 'high') return 'tmap-dot-r';
        if (priority === 'medium') return 'tmap-dot-a';
        return 'tmap-dot-g';
    };

    const activeIncident = incidents.find(i => i.id === activeIncidentId);

    const handleIncidentClick = (id) => {
        setActiveIncidentId(id);
        const inc = incidents.find(i => i.id === id);
        if (inc && inc.lat && inc.lng && mapInstance) {
            mapInstance.setView([inc.lat, inc.lng], 16, { animate: true });
        }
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
                            Tactical Map
                        </h2>
                    </div>
                    <div className="h-8 w-[1px] hidden md:block mx-2" style={{ backgroundColor: 'var(--color-border)' }} />
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/20">
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                            <span className="text-[10px] font-bold text-green-600 uppercase tracking-wider">System Online</span>
                        </div>
                    </div>
                </div>
            }
        >
            <Head title="Tactical Map" />
            
            <style dangerouslySetInnerHTML={{__html: `
                .tactical-map-wrap { display: flex; height: calc(100vh - 180px); min-height: 580px; font-family: var(--font-sans, Inter, sans-serif); border: 0.5px solid var(--color-border-tertiary, var(--color-border)); border-radius: 12px; overflow: hidden; background: var(--color-background-primary, var(--color-surface)); box-shadow: 0 4px 20px rgba(0,0,0,0.05); }

                /* LEFT PANEL */
                .tmap-left { width: 280px; flex-shrink: 0; border-right: 0.5px solid var(--color-border-tertiary, var(--color-border)); display: flex; flex-direction: column; background: var(--color-background-primary, var(--color-surface)); z-index: 1000; }
                .tmap-panel-head { padding: 16px; border-bottom: 0.5px solid var(--color-border-tertiary, var(--color-border)); }
                .tmap-panel-title { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .08em; color: var(--color-text-tertiary, var(--color-text-muted)); margin-bottom: 12px; display: flex; align-items: center; gap: 6px; }

                .tmap-filter-btn-row { display: flex; gap: 6px; flex-wrap: wrap; }
                .tmap-fbtn { font-size: 11px; font-weight: 500; padding: 4px 10px; border-radius: 99px; border: 0.5px solid var(--color-border-secondary, var(--color-border)); cursor: pointer; color: var(--color-text-secondary, var(--color-text)); background: transparent; transition: all .2s; }
                .tmap-fbtn.active-all { background: #0C2D6B; color: #fff; border-color: transparent; }
                .tmap-fbtn.active-high { background: #FCEBEB; color: #791F1F; border-color: #F09595; }
                .tmap-fbtn.active-med  { background: #FAEEDA; color: #633806; border-color: #EF9F27; }
                .tmap-fbtn.active-low  { background: #EAF3DE; color: #27500A; border-color: #97C459; }
                .dark .tmap-fbtn.active-all { background: #1a3a7a; }
                .dark .tmap-fbtn.active-high { background: #501313; color: #F7C1C1; border-color: #A32D2D; }
                .dark .tmap-fbtn.active-med  { background: #412402; color: #FAC775; border-color: #BA7517; }
                .dark .tmap-fbtn.active-low  { background: #173404; color: #C0DD97; border-color: #3B6D11; }

                .tmap-toggle-row { display: flex; align-items: center; justify-content: space-between; padding: 10px 16px; border-bottom: 0.5px solid var(--color-border-tertiary, var(--color-border)); cursor: pointer; transition: background .15s; }
                .tmap-toggle-row:hover { background: var(--color-background-secondary, rgba(0,0,0,0.02)); }
                .dark .tmap-toggle-row:hover { background: rgba(255,255,255,0.02); }
                .tmap-toggle-label { font-size: 12px; font-weight: 500; color: var(--color-text-secondary, var(--color-text)); }
                .tmap-toggle { width: 32px; height: 18px; border-radius: 99px; background: #185FA5; position: relative; flex-shrink: 0; transition: background .2s; }
                .tmap-toggle.off { background: var(--color-border-secondary, #cbd5e1); }
                .dark .tmap-toggle.off { background: #475569; }
                .tmap-toggle::after { content:''; position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%; background: #fff; transition: left .2s; box-shadow: 0 1px 2px rgba(0,0,0,0.2); }
                .tmap-toggle.on::after { left: 16px; }

                .tmap-incidents { flex: 1; overflow-y: auto; }
                .tmap-inc-item { padding: 12px 16px; border-bottom: 0.5px solid var(--color-border-tertiary, var(--color-border)); cursor: pointer; transition: all .15s; position: relative; }
                .tmap-inc-item:hover { background: var(--color-background-secondary, rgba(0,0,0,0.02)); }
                .dark .tmap-inc-item:hover { background: rgba(255,255,255,0.02); }
                .tmap-inc-item.active { background: #E6F1FB; }
                .dark .tmap-inc-item.active { background: #0f172a; border-left: 2px solid #3b82f6; }
                .tmap-inc-top { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
                .tmap-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
                .tmap-dot-r { background: #E24B4A; box-shadow: 0 0 4px rgba(226,75,74,0.4); }
                .tmap-dot-a { background: #BA7517; box-shadow: 0 0 4px rgba(186,117,23,0.4); }
                .tmap-dot-g { background: #3B6D11; }
                .tmap-dot-b { background: #185FA5; }
                .tmap-inc-title { font-size: 13px; font-weight: 600; color: var(--color-text-primary, var(--color-text)); flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
                .tmap-badge { font-size: 9px; font-weight: 600; text-transform: uppercase; letter-spacing: .05em; padding: 2px 6px; border-radius: 4px; }
                .tmap-b-high { background: #FCEBEB; color: #791F1F; }
                .tmap-b-med  { background: #FAEEDA; color: #633806; }
                .tmap-b-low  { background: #EAF3DE; color: #27500A; }
                .tmap-b-resp { background: #E6F1FB; color: #0C447C; }
                .dark .tmap-b-high { background: #501313; color: #F7C1C1; }
                .dark .tmap-b-med  { background: #412402; color: #FAC775; }
                .dark .tmap-b-low  { background: #173404; color: #C0DD97; }
                .dark .tmap-b-resp { background: #1e3a8a; color: #93c5fd; }
                .tmap-inc-meta { font-size: 11px; color: var(--color-text-tertiary, var(--color-text-muted)); display: flex; align-items: center; gap: 4px; }

                /* MAP AREA */
                .tmap-area { flex: 1; position: relative; background: #e8edf2; overflow: hidden; }
                .dark .tmap-area { background: #0f172a; }

                /* Leaflet Premium Overrides */
                .leaflet-container { height: 100%; width: 100%; background: var(--color-bg) !important; }
                .leaflet-bar { border: none !important; box-shadow: 0 4px 12px rgba(0,0,0,0.1) !important; }
                .leaflet-bar a { background: var(--color-surface) !important; color: var(--color-text) !important; border-bottom: 0.5px solid var(--color-border) !important; }
                .leaflet-bar a:hover { background: var(--color-hover-bg) !important; }
                .dark .leaflet-tile { filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%); }

                /* pins */
                .tmap-pin { z-index: 10; transition: transform .2s; }
                .tmap-pin:hover { transform: scale(1.1); z-index: 30; }
                .tmap-pin-body { width: 32px; height: 32px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; border: 2px solid #fff; box-shadow: 0 4px 10px rgba(0,0,0,0.3); }
                .dark .tmap-pin-body { border-color: #1e293b; }
                .tmap-pin-body.ph { background: linear-gradient(135deg, #EF4444, #B91C1C); }
                .tmap-pin-body.pm { background: linear-gradient(135deg, #F59E0B, #B45309); }
                .tmap-pin-body.pl { background: linear-gradient(135deg, #10B981, #047857); }
                .tmap-pin-body.pp { background: linear-gradient(135deg, #185FA5, #0C2D6B); }
                .tmap-pin-inner { transform: rotate(45deg); display: flex; align-items: center; justify-content: center; color: #fff; }
                .tmap-pin-pulse { position: absolute; top: 0; left: 0; width: 32px; height: 32px; border-radius: 50%; border: 2px solid #EF4444; animation: tmap-pulse 2s infinite; opacity: 0; pointer-events: none; }
                @keyframes tmap-pulse { 0%{transform: scale(0.4);opacity:1} 100%{transform: scale(2.0);opacity:0} }

                /* responder marker */
                .tmap-responder { z-index: 12; cursor: pointer; transition: transform .2s; }
                .tmap-resp-dot { width: 24px; height: 24px; border-radius: 50%; background: #0C2D6B; border: 2px solid #fff; display: flex; align-items: center; justify-content: center; box-shadow: 0 3px 8px rgba(0,0,0,0.4); }
                .dark .tmap-resp-dot { border-color: #1e293b; background: #3b82f6; }
                .tmap-resp-label { font-size: 10px; color: #fff; font-weight: 700; letter-spacing: -0.5px; }

                /* popup */
                .tmap-popup-card { background: var(--color-background-primary, var(--color-surface)); border-radius: 12px; width: 240px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.15); }
                .dark .tmap-popup-card { box-shadow: 0 10px 25px rgba(0,0,0,0.5); }
                .tmap-popup-head { padding: 12px; border-bottom: 0.5px solid var(--color-border-tertiary, var(--color-border)); }
                .tmap-popup-title { font-size: 13px; font-weight: 700; color: var(--color-text-primary, var(--color-text)); line-height: 1.3; }
                .tmap-popup-body { padding: 12px; }
                .tmap-popup-row { font-size: 11px; color: var(--color-text-secondary, var(--color-text)); display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
                .tmap-popup-img { width: 100%; height: 90px; background: #dde4ec; border-radius: 8px; margin-bottom: 12px; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 10px; color: #64748b; font-weight: 500; overflow: hidden; position: relative; }
                .dark .tmap-popup-img { background: #1e293b; color: #94a3b8; }
                .tmap-popup-img img { width: 100%; height: 100%; object-fit: cover; }
                .tmap-popup-btn { width: 100%; font-size: 11px; font-weight: 700; padding: 10px; border-radius: 8px; border: none; background: #0C2D6B; color: #fff; cursor: pointer; transition: all .2s; display: flex; align-items: center; justify-content: center; gap: 6px; text-transform: uppercase; letter-spacing: 0.05em; }
                .tmap-popup-btn:hover { background: #185FA5; transform: translateY(-1px); }
                .dark .tmap-popup-btn { background: #2563eb; }

                /* top bar */
                .tmap-topbar { position: absolute; top: 16px; left: 16px; display: flex; gap: 10px; z-index: 1000; }
                .tmap-stat { background: var(--color-panel); backdrop-filter: blur(12px); border: 0.5px solid var(--color-border); border-radius: 12px; padding: 10px 16px; display: flex; align-items: center; gap: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.08); }
                .tmap-mstat-icon { width: 34px; height: 34px; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: #fff; }
                .tmap-mstat-val { font-size: 18px; font-weight: 800; color: var(--color-text-primary, var(--color-text)); line-height: 1.1; }
                .tmap-mstat-lbl { font-size: 10px; font-weight: 600; color: var(--color-text-tertiary, var(--color-text-muted)); text-transform: uppercase; letter-spacing: 0.08em; }

                /* legend */
                .tmap-legend { position: absolute; bottom: 24px; left: 16px; background: var(--color-panel); backdrop-filter: blur(12px); border: 0.5px solid var(--color-border); border-radius: 12px; padding: 14px 18px; z-index: 1000; box-shadow: 0 4px 15px rgba(0,0,0,0.08); }
                .tmap-leg-title { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .1em; color: var(--color-text-tertiary, var(--color-text-muted)); margin-bottom: 10px; display: flex; align-items: center; gap: 6px; }
                .tmap-leg-row { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; font-size: 11px; font-weight: 600; color: var(--color-text-secondary, var(--color-text)); }
                .tmap-leg-row:last-child { margin-bottom: 0; }

                .tmap-layer-tag { position: absolute; top: 16px; right: 16px; background: rgba(12,45,107,0.9); backdrop-filter: blur(4px); color: #fff; font-size: 10px; font-weight: 800; padding: 8px 14px; border-radius: 99px; z-index: 1000; letter-spacing: .08em; display: flex; align-items: center; gap: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.15); border: 0.5px solid rgba(255,255,255,0.1); }
                .tmap-layer-tag-dot { width: 8px; height: 8px; background: #ef4444; border-radius: 50%; animation: tmap-blink 1.5s infinite; box-shadow: 0 0 8px #ef4444; }
                @keyframes tmap-blink { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.4;transform:scale(0.8)} }

                .custom-leaflet-icon { background: none !important; border: none !important; }
                .premium-popup .leaflet-popup-content-wrapper { background: transparent; padding: 0; box-shadow: none; }
                .premium-popup .leaflet-popup-tip-container { display: none; }
            `}} />

            <div className="tmap-wrap tactical-map-wrap">
                {/* LEFT PANEL */}
                <div className="tmap-left">
                    <div className="tmap-panel-head">
                        <div className="tmap-panel-title">
                            <Filter size={12} /> Filter by severity
                        </div>
                        <div className="tmap-filter-btn-row">
                            <button onClick={() => setFilter('all')} className={`tmap-fbtn ${filter === 'all' ? 'active-all' : ''}`}>All</button>
                            <button onClick={() => setFilter('high')} className={`tmap-fbtn ${filter === 'high' ? 'active-high' : ''}`}>High</button>
                            <button onClick={() => setFilter('med')} className={`tmap-fbtn ${filter === 'med' ? 'active-med' : ''}`}>Medium</button>
                            <button onClick={() => setFilter('low')} className={`tmap-fbtn ${filter === 'low' ? 'active-low' : ''}`}>Low</button>
                        </div>
                    </div>

                    <div className="tmap-toggle-row" onClick={() => toggleSetting('heatmap')}>
                        <span className="tmap-toggle-label">Heatmap overlay</span>
                        <div className={`tmap-toggle ${toggles.heatmap ? 'on' : 'off'}`}></div>
                    </div>
                    <div className="tmap-toggle-row" onClick={() => toggleSetting('responder')}>
                        <span className="tmap-toggle-label">Responder tracking</span>
                        <div className={`tmap-toggle ${toggles.responder ? 'on' : 'off'}`}></div>
                    </div>
                    <div className="tmap-toggle-row" style={{borderBottom: 'none'}} onClick={() => toggleSetting('aiVerified')}>
                        <span className="tmap-toggle-label">AI verified only</span>
                        <div className={`tmap-toggle ${toggles.aiVerified ? 'on' : 'off'}`}></div>
                    </div>
                    <div className="tmap-toggle-row" style={{background: 'var(--color-hover-bg)'}} onClick={() => toggleSetting('isLocked')}>
                        <span className="tmap-toggle-label flex items-center gap-2">
                            {toggles.isLocked ? <Lock size={14} className="text-gov-blue" /> : <Unlock size={14} />}
                            Map Zoom Locked
                        </span>
                        <div className={`tmap-toggle ${toggles.isLocked ? 'on' : 'off'}`}></div>
                    </div>

                    <div style={{padding: '16px 16px 8px', borderTop: '0.5px solid var(--color-border-tertiary, var(--color-border))'}}>
                        <div className="tmap-panel-title" style={{marginBottom: 0}}>
                            <Activity size={12} /> Active incidents
                        </div>
                    </div>
                    <div className="tmap-incidents custom-scrollbar">
                        {filteredIncidents.length === 0 && (
                            <div className="p-8 text-center">
                                <div className="mb-2 opacity-20"><MapPin size={32} className="mx-auto" /></div>
                                <div className="text-xs text-slate-500 font-medium uppercase tracking-widest">No target data</div>
                            </div>
                        )}
                        {filteredIncidents.map(inc => (
                            <div 
                                key={inc.id} 
                                className={`tmap-inc-item ${activeIncidentId === inc.id ? 'active' : ''}`} 
                                onClick={() => handleIncidentClick(inc.id)}
                            >
                                <div className="tmap-inc-top">
                                    <div className={`tmap-dot ${getSeverityDot(inc.priority, inc.status)}`}></div>
                                    <span className="tmap-inc-title">{inc.title}</span>
                                    {renderSeverityBadge(inc.priority, inc.status)}
                                </div>
                                <div className="tmap-inc-meta">
                                    <MapPin size={10}/> {inc.barangay || 'Tagoloan'} · {formatDistanceToNow(new Date(inc.created_at), { addSuffix: true })}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* MAP */}
                <div className="tmap-area">
                    <MapContainer 
                        center={DEFAULT_CENTER} 
                        zoom={DEFAULT_ZOOM} 
                        zoomControl={false}
                        ref={setMapInstance}
                    >
                        <MapLockHandler isLocked={toggles.isLocked} />
                        <TileLayer
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        />

                        {toggles.heatmap && <HeatmapLayer points={heatmapPoints} />}

                        {/* Incident Markers */}
                        {filteredIncidents.map((inc, index) => {
                            if (!inc.lat || !inc.lng) return null;
                            
                            // Check for identical coordinates among previous filtered items
                            let overlapCount = 0;
                            for (let i = 0; i < index; i++) {
                                if (filteredIncidents[i].lat === inc.lat && filteredIncidents[i].lng === inc.lng) {
                                    overlapCount++;
                                }
                            }
                            
                            // Add a small spiral offset if there are overlapping markers
                            let displayLat = Number(inc.lat);
                            let displayLng = Number(inc.lng);
                            
                            if (overlapCount > 0) {
                                const offsetRadius = 0.00015 * Math.ceil(overlapCount / 8); // roughly 15 meters
                                const angle = (overlapCount % 8) * (Math.PI / 4);
                                displayLat += offsetRadius * Math.cos(angle);
                                displayLng += offsetRadius * Math.sin(angle);
                            }

                            return (
                                <Marker 
                                    key={`marker-${inc.id}`}
                                    position={[displayLat, displayLng]}
                                    icon={createIncidentIcon(inc.priority, inc.status)}
                                    eventHandlers={{
                                        click: () => setActiveIncidentId(inc.id),
                                    }}
                                >
                                    <Popup className="premium-popup">
                                        <div className="tmap-popup-card">
                                            <div className="tmap-popup-head">
                                                <div className="tmap-popup-title">{inc.title}</div>
                                                <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1 flex items-center gap-1">
                                                    <MapPin size={10} /> {inc.barangay || 'Tagoloan'}
                                                </div>
                                            </div>
                                            <div className="tmap-popup-body">
                                                <div className="tmap-popup-img">
                                                    {inc.media && inc.media.length > 0 ? (
                                                        <img src={`/storage/${inc.media[0].file_path}`} alt="Incident" />
                                                    ) : (
                                                        <>
                                                            <Activity size={24} className="mb-1 opacity-20" />
                                                            <span className="opacity-40 uppercase tracking-widest text-[8px]">AI SCAN NEEDED</span>
                                                        </>
                                                    )}
                                                </div>
                                                <div className="tmap-popup-row">
                                                    <span className="font-bold uppercase tracking-widest text-[9px] opacity-60">Status</span>
                                                    {renderSeverityBadge(inc.priority, inc.status)}
                                                </div>
                                                <div className="tmap-popup-row">
                                                    <span className="font-bold uppercase tracking-widest text-[9px] opacity-60">AI Confidence</span>
                                                    <span className="font-black text-gov-blue">
                                                        {inc.media?.[0]?.ai_log?.confidence 
                                                           ? `${(inc.media[0].ai_log.confidence * 100).toFixed(1)}%` 
                                                           : 'Pending...'}
                                                    </span>
                                                </div>
                                                <button className="tmap-popup-btn mt-2">
                                                    <Send size={12} /> Dispatch Unit
                                                </button>
                                            </div>
                                        </div>
                                    </Popup>
                                </Marker>
                            )
                        })}

                        {/* Responder Markers */}
                        {toggles.responder && responders.map(resp => (
                            resp.last_lat && resp.last_lng && (
                                <Marker 
                                    key={`resp-${resp.id}`}
                                    position={[resp.last_lat, resp.last_lng]}
                                    icon={responderIcon}
                                >
                                    <Popup className="premium-popup">
                                        <div className="tmap-popup-card" style={{width: '180px'}}>
                                            <div className="p-3 border-b border-slate-100 dark:border-slate-800">
                                                <div className="text-[10px] font-black text-gov-blue uppercase tracking-widest mb-1">Active Unit</div>
                                                <div className="text-xs font-bold">{resp.name || 'Unit 01'}</div>
                                            </div>
                                            <div className="p-3 bg-slate-50 dark:bg-slate-900/50">
                                                <div className="flex justify-between items-center text-[10px]">
                                                    <span className="opacity-60">Status</span>
                                                    <span className="text-green-500 font-bold uppercase">On duty</span>
                                                </div>
                                            </div>
                                        </div>
                                    </Popup>
                                </Marker>
                            )
                        ))}

                        <ZoomControl position="bottomright" />
                    </MapContainer>

                    {/* top stats bar */}
                    <div className="tmap-topbar">
                        <div className="tmap-stat">
                            <div className="tmap-mstat-icon" style={{background:'linear-gradient(135deg, #EF4444, #B91C1C)'}}><AlertTriangle size={18}/></div>
                            <div><div className="tmap-mstat-val">{activeCount}</div><div className="tmap-mstat-lbl">Active</div></div>
                        </div>
                        <div className="tmap-stat">
                            <div className="tmap-mstat-icon" style={{background:'linear-gradient(135deg, #185FA5, #0C2D6B)'}}><Navigation size={18}/></div>
                            <div><div className="tmap-mstat-val">{responders.length}</div><div className="tmap-mstat-lbl">Responders</div></div>
                        </div>
                        <div className="tmap-stat">
                            <div className="tmap-mstat-icon" style={{background:'linear-gradient(135deg, #10B981, #047857)'}}><CheckCircle size={18}/></div>
                            <div><div className="tmap-mstat-val">{resolvedCount}</div><div className="tmap-mstat-lbl">Resolved</div></div>
                        </div>
                    </div>

                    <div className="tmap-layer-tag">
                        <div className="tmap-layer-tag-dot"></div> LIVE · TAGOLOAN GRID
                    </div>

                    {/* legend */}
                    <div className="tmap-legend">
                        <div className="tmap-leg-title"><Layers size={12} /> Map Legend</div>
                        <div className="tmap-leg-row"><div className="tmap-dot tmap-dot-r"></div>High severity</div>
                        <div className="tmap-leg-row"><div className="tmap-dot tmap-dot-a"></div>Medium severity</div>
                        <div className="tmap-leg-row"><div className="tmap-dot tmap-dot-b"></div>En route</div>
                        <div className="tmap-leg-row"><div className="tmap-dot tmap-dot-g"></div>Resolved</div>
                        <div className="tmap-leg-row"><div className="tmap-dot" style={{background:'#185FA5', border: '1px solid #fff'}}></div>Active Responder</div>
                    </div>

                    {/* lock status floating indicator */}
                    <button 
                        onClick={() => toggleSetting('isLocked')}
                        className={`absolute bottom-6 right-16 flex items-center gap-2 px-4 py-2 rounded-xl border backdrop-blur-md transition-all z-[1000] shadow-lg ${
                            toggles.isLocked 
                            ? 'bg-gov-blue/90 text-white border-gov-blue/20' 
                            : 'bg-white/90 text-slate-600 border-slate-200'
                        }`}
                        title={toggles.isLocked ? "Click to unlock map navigation" : "Click to lock map navigation"}
                    >
                        {toggles.isLocked ? (
                            <>
                                <Lock size={16} />
                                <span className="text-[11px] font-bold uppercase tracking-widest">Map Locked</span>
                            </>
                        ) : (
                            <>
                                <Unlock size={16} />
                                <span className="text-[11px] font-bold uppercase tracking-widest">Map Unlocked</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
