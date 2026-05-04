import React from 'react';
import { ClipboardList, Hourglass, CheckCircle, AlertTriangle } from 'lucide-react';

const COLOR_MAP = {
    navy:    { bg: 'rgba(12,45,107,0.08)',  border: 'rgba(12,45,107,0.18)',  bar: 'linear-gradient(90deg,#0C2D6B,#185FA5)' },
    amber:   { bg: 'rgba(138,117,23,0.08)', border: 'rgba(138,117,23,0.18)', bar: 'linear-gradient(90deg,#8A7517,#B89E1E)' },
    emerald: { bg: 'rgba(59,109,17,0.08)',  border: 'rgba(59,109,17,0.18)',  bar: 'linear-gradient(90deg,#3B6D11,#5A9A20)' },
    rose:    { bg: 'rgba(226,72,74,0.08)',   border: 'rgba(226,72,74,0.18)',  bar: 'linear-gradient(90deg,#E2484A,#F06B6D)' },
};

export default function StatsOverview({ reports }) {
    const stats = [
        { label: 'Total Incidents',      value: reports.total, color: 'navy', icon: <ClipboardList size={24} className="text-navy" /> },
        { label: 'Pending Verification', value: reports.data.filter(r => r.status === 'pending').length, color: 'amber',   icon: <Hourglass size={24} className="text-amber-600" /> },
        { label: 'Resolved',             value: reports.data.filter(r => r.status === 'resolved').length, color: 'emerald', icon: <CheckCircle size={24} className="text-emerald-600" /> },
        { label: 'High Priority',        value: reports.data.filter(r => r.priority === 'high').length,   color: 'rose',    icon: <AlertTriangle size={24} className="text-rose-600" /> },
    ];

    return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            {stats.map((stat, idx) => {
                const c = COLOR_MAP[stat.color];
                return (
                    <div key={idx} className="stat-card p-6 group">
                        {/* Hover shine */}
                        <div className="absolute top-0 right-0 p-12 bg-gradient-to-bl from-navy/5 to-transparent rounded-bl-full pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity duration-500" />

                        <div className="flex items-center justify-between relative z-10">
                            <div>
                                <p
                                    className="text-xs font-black uppercase tracking-widest"
                                    style={{ color: 'var(--color-text-muted)' }}
                                >
                                    {stat.label}
                                </p>
                                <h3
                                    className="text-4xl font-black mt-2 font-display tracking-tighter group-hover:scale-105 transition-transform origin-left"
                                    style={{ color: 'var(--color-text)' }}
                                >
                                    {stat.value}
                                </h3>
                            </div>

                            {/* Icon bubble */}
                            <div
                                className="p-4 rounded-2xl shadow-sm flex items-center justify-center transition-colors border"
                                style={{ backgroundColor: c.bg, borderColor: c.border }}
                            >
                                {stat.icon}
                            </div>
                        </div>

                        {/* Bottom accent bar */}
                        <div
                            className="absolute bottom-0 left-0 h-1 w-full opacity-40 group-hover:opacity-100 transition-opacity duration-500"
                            style={{ background: c.bar }}
                        />
                    </div>
                );
            })}
        </div>
    );
}
