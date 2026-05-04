import { Head, Link } from '@inertiajs/react';
import { Shield, Zap, Bell, BarChart3, Globe, Smartphone, ArrowRight } from 'lucide-react';

export default function Welcome({ auth }) {
    return (
        <div className="min-h-screen bg-neutral-surface text-neutral-text font-sans selection:bg-navy/20 selection:text-navy">
            <Head title="SIRS - Smart Incident Reporting System" />
            
            {/* Background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-navy/8 blur-[120px] rounded-full" />
                <div className="absolute top-[20%] -right-[10%] w-[30%] h-[30%] bg-gov-tint/60 blur-[100px] rounded-full" />
            </div>

            {/* Navigation */}
            <nav className="relative z-50 flex items-center justify-between px-6 py-8 max-w-7xl mx-auto">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-navy rounded-2xl flex items-center justify-center text-white font-black shadow-sm">
                        S
                    </div>
                    <span className="font-black text-2xl tracking-tighter uppercase text-neutral-text">SIRS</span>
                </div>
                
                <div className="flex items-center gap-6">
                    {auth.user ? (
                        <Link
                            href={route('reports.index')}
                            className="px-6 py-2.5 bg-navy text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-navy-500 transition-all shadow-sm"
                        >
                            Enter Command Center
                        </Link>
                    ) : (
                        <>
                            <Link href={route('login')} className="text-xs font-black uppercase tracking-widest text-neutral-secondary hover:text-navy transition-colors">
                                Auth Portal
                            </Link>
                            <Link
                                href={route('register')}
                                className="px-6 py-2.5 bg-navy text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-navy-500 transition-all shadow-sm"
                            >
                                Get Started
                            </Link>
                        </>
                    )}
                </div>
            </nav>

            {/* Hero Section */}
            <main className="relative z-10 pt-20 pb-32 px-6 max-w-7xl mx-auto text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gov-tint border border-gov-blue/20 text-gov-blue text-[10px] font-black uppercase tracking-widest mb-8">
                    <Zap size={12} /> Version 2.1.0 Now Live
                </div>
                
                <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter mb-8 leading-[0.9] text-neutral-text">
                    SMART INCIDENT <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-navy via-gov-blue to-navy-400">
                        REPORTING SYSTEM
                    </span>
                </h1>
                
                <p className="max-w-2xl mx-auto text-neutral-secondary text-lg md:text-xl font-medium leading-relaxed mb-12">
                    A Next-Gen platform for real-time incident tracking, AI-driven verification, 
                    and rapid responder coordination. Empowering communities with data-driven safety.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Link
                        href={route('register')}
                        className="w-full sm:w-auto px-10 py-5 bg-navy text-white font-black uppercase tracking-widest rounded-2xl hover:bg-navy-500 active:scale-95 transition-all shadow-lg flex items-center justify-center gap-3"
                    >
                        Initialize System <ArrowRight size={20} />
                    </Link>
                    <button className="w-full sm:w-auto px-10 py-5 bg-white text-neutral-text font-black uppercase tracking-widest rounded-2xl border border-gray-200 hover:border-navy/20 hover:bg-gov-tint/50 transition-all">
                        View Briefing
                    </button>
                </div>

                {/* Dashboard Preview */}
                <div className="mt-24 relative max-w-5xl mx-auto">
                    <div className="absolute inset-0 bg-navy/10 blur-[100px] -z-10 rounded-full scale-75" />
                    <div className="rounded-3xl border border-gray-200 bg-white/80 backdrop-blur-3xl p-4 shadow-xl overflow-hidden aspect-video group">
                        <div className="h-full w-full bg-neutral-surface rounded-2xl overflow-hidden relative">
                             <div className="absolute top-0 left-0 right-0 h-12 bg-white flex items-center px-4 gap-2 border-b border-gray-100">
                                <div className="h-2 w-2 rounded-full bg-severity-high" />
                                <div className="h-2 w-2 rounded-full bg-severity-medium" />
                                <div className="h-2 w-2 rounded-full bg-severity-low" />
                             </div>
                             <div className="absolute inset-0 flex items-center justify-center">
                                <BarChart3 size={64} className="text-navy/15 group-hover:scale-110 transition-transform duration-700" />
                             </div>
                             <div className="absolute bottom-8 right-8 p-4 bg-navy rounded-2xl shadow-lg animate-pulse">
                                <Bell size={24} className="text-white" />
                             </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Features */}
            <section className="bg-white/60 py-32 px-6 border-t border-gray-100">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                        <FeatureCard icon={Shield} title="AI Verification" description="Advanced computer vision models analyze incident images in real-time to verify priority and urgency." />
                        <FeatureCard icon={Globe} title="Geospatial Hub" description="Live Leaflet.js mapping with high-resolution heatmaps and real-time responder location tracking." />
                        <FeatureCard icon={Smartphone} title="Tactical Mobile" description="Dedicated React Native field app for responders with GPS tracking and push-to-action dispatches." />
                    </div>
                </div>
            </section>

            <footer className="py-20 border-t border-gray-100 text-center px-6 bg-white/40">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-neutral-secondary">
                    SIRS Protocol v2.1.0 • Built for Resilience • Secure Network
                </p>
            </footer>
        </div>
    );
}

function FeatureCard({ icon: Icon, title, description }) {
    return (
        <div className="flex flex-col items-start text-left group">
            <div className="h-12 w-12 rounded-2xl bg-gov-tint border border-gov-blue/20 flex items-center justify-center text-navy mb-6 group-hover:bg-navy group-hover:text-white transition-all duration-300">
                <Icon size={24} />
            </div>
            <h3 className="text-xl font-black uppercase tracking-tight mb-4 text-neutral-text">{title}</h3>
            <p className="text-neutral-secondary leading-relaxed font-medium">{description}</p>
        </div>
    );
}
