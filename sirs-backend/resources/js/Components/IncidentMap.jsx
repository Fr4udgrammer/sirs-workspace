import React, { useMemo, useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';
import 'leaflet/dist/leaflet.css';

// Fix for default Leaflet icon issue in React
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Heatmap Layer Component
function HeatmapLayer({ points }) {
    const map = useMap();
    useEffect(() => {
        if (!points || points.length === 0) return;
        const heatLayer = L.heatLayer(points, {
            radius: 25,
            blur: 15,
            maxZoom: 15,
            gradient: {
                0.4: '#185FA5',
                0.65: '#BA7517',
                1: '#E24B4A'
            }
        }).addTo(map);
        return () => { map.removeLayer(heatLayer); };
    }, [map, points]);
    return null;
}

export default function IncidentMap({ incidents }) {
    const [viewMode, setViewMode] = useState('pins');
    const [responders, setResponders] = useState({});

    const center = [8.5400, 124.7700];
    const zoom = 12.5;

    // Listen for live responder updates
    useEffect(() => {
        const channel = window.Echo.channel('responders')
            .listen('.responder.location.updated', (data) => {
                setResponders(prev => ({
                    ...prev,
                    [data.id]: { lat: data.lat, lng: data.lng, name: data.name, last_updated: data.timestamp }
                }));
            });
        return () => window.Echo.leaveChannel('responders');
    }, []);

    const heatPoints = useMemo(() => {
        return incidents.map(incident => [
            parseFloat(incident.lat),
            parseFloat(incident.lng),
            incident.priority === 'high' ? 1.0 : 0.5
        ]);
    }, [incidents]);

    const getStatusColor = (status) => {
        switch(status) {
            case 'resolved': return 'bg-severity-low';
            case 'dispatched': return 'bg-gov-blue';
            default: return 'bg-severity-medium';
        }
    };

    const getStatusHex = (status) => {
        switch(status) {
            case 'resolved': return '#3B6D11';
            case 'dispatched': return '#185FA5';
            default: return '#8A7517';
        }
    };

    // Create custom Leaflet icons (matching Tactical Map style)
    const createIncidentIcon = (priority, status) => {
        let colorClass = 'pl';
        let iconMarkup = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>';

        if (status === 'resolved') {
            colorClass = 'pl';
        } else if (status === 'dispatched') {
            colorClass = 'pp';
            iconMarkup = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"></polygon></svg>';
        } else if (priority === 'high') {
            colorClass = 'ph';
            iconMarkup = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path></svg>';
        } else if (priority === 'medium') {
            colorClass = 'pm';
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

    return (
        <div className="h-full w-full relative group rounded-2xl overflow-hidden">
            <MapContainer 
                center={center} 
                zoom={zoom} 
                zoomControl={false}
                style={{ width: '100%', height: '100%', background: '#F1EFE8' }}
                className="z-10"
            >
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                
                <ZoomControl position="topright" />

                {viewMode === 'heat' && <HeatmapLayer points={heatPoints} />}

                {viewMode === 'pins' && incidents?.map(incident => (
                    <Marker
                        key={incident.id}
                        position={[parseFloat(incident.lat), parseFloat(incident.lng)]}
                        icon={createIncidentIcon(incident.priority, incident.status)}
                    >
                        <Popup className="premium-popup border-none p-0 m-0 bg-transparent shadow-none">
                            <div className="p-4 min-w-[200px] bg-white/95 backdrop-blur-xl border border-gray-200 rounded-2xl shadow-lg">
                                <p className="text-[10px] font-black uppercase text-gov-blue mb-1 tracking-widest">{incident.type}</p>
                                <h4 className="font-bold text-lg text-neutral-text mb-2 leading-tight font-display">{incident.title}</h4>
                                <p className="text-xs text-neutral-secondary mt-1 m-0 flex items-center gap-1.5"><span className="text-[10px]">📍</span> {incident.barangay}</p>
                            </div>
                        </Popup>
                    </Marker>
                ))}

                {/* Live Responder Markers */}
                {Object.values(responders || {})?.map((responder, idx) => (
                    <Marker
                        key={`responder-${idx}`}
                        position={[parseFloat(responder.lat), parseFloat(responder.lng)]}
                        icon={responderIcon}
                    />
                ))}
            </MapContainer>

            {/* View Mode Toggle */}
            <div className="absolute bottom-8 left-8 z-[500] flex gap-3 p-2 bg-white/90 backdrop-blur-md rounded-2xl border border-gray-200 shadow-lg">
                <button 
                    onClick={() => setViewMode('pins')}
                    className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                        viewMode === 'pins' ? 'bg-navy text-white shadow-sm' : 'bg-transparent text-neutral-secondary hover:text-navy hover:bg-navy/5'
                    }`}
                >
                    Pins
                </button>
                <button 
                    onClick={() => setViewMode('heat')}
                    className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                        viewMode === 'heat' ? 'bg-navy text-white shadow-sm' : 'bg-transparent text-neutral-secondary hover:text-navy hover:bg-navy/5'
                    }`}
                >
                    Heatmap
                </button>
            </div>

            <style dangerouslySetInnerHTML={{__html: `
                .custom-leaflet-icon { background: none !important; border: none !important; }
                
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

                /* tile overrides */
                .dark .leaflet-tile { filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%); }
            `}} />
        </div>
    );
}
