import { Link, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { 
    LayoutDashboard, 
    ShieldAlert, 
    History, 
    User, 
    LogOut, 
    Menu, 
    X, 
    ChevronRight, 
    Bell,
    Settings,
    Search,
    Command,
    Sun,
    Moon,
    Map,
    Users,
    BarChart3,
    Radio,
    BrainCircuit
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Dropdown from '@/Components/Dropdown';
import { useTheme } from '@/hooks/useTheme';

/* ------------------------------------------------------------------ */
/* Sidebar Item                                                          */
/* ------------------------------------------------------------------ */
const SidebarItem = ({ href, icon: Icon, label, active, collapsed }) => (
    <Link
        href={href}
        className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 group relative overflow-hidden",
            active 
                ? "text-white shadow-lg" 
                : "text-navy-100/70 hover:text-white"
        )}
    >
        {active && (
            <div className="absolute inset-0 bg-white/15 border-l-2 border-white rounded-xl" />
        )}
        {!active && (
            <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl bg-white/10"
            />
        )}
        <Icon
            size={20}
            className={cn(
                "shrink-0 relative z-10 transition-transform duration-300",
                active ? "text-white" : "group-hover:text-white group-hover:scale-110"
            )}
        />
        {!collapsed && (
            <span className="font-bold text-sm tracking-tight relative z-10 font-display">{label}</span>
        )}
        {active && !collapsed && (
            <ChevronRight size={14} className="ml-auto opacity-50 relative z-10" />
        )}

        {/* Collapsed tooltip */}
        {collapsed && (
            <div
                className="sidebar-tooltip absolute left-full ml-2 px-3 py-1.5 text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-all z-50 whitespace-nowrap shadow-xl border"
                style={{ color: 'var(--color-text)' }}
            >
                {label}
            </div>
        )}
    </Link>
);

/* ------------------------------------------------------------------ */
/* Theme Toggle Button                                                  */
/* ------------------------------------------------------------------ */
const ThemeToggle = ({ isDark, onToggle }) => (
    <button
        onClick={onToggle}
        title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        className="theme-toggle-btn"
    >
        {isDark ? (
            <Sun size={20} className="text-amber-400 transition-transform hover:rotate-45 duration-300" />
        ) : (
            <Moon size={20} className="text-navy transition-transform hover:-rotate-12 duration-300" />
        )}
    </button>
);

/* ------------------------------------------------------------------ */
/* Main Layout                                                          */
/* ------------------------------------------------------------------ */
export default function AuthenticatedLayout({ header, children }) {
    const user = usePage().props.auth.user;
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const { isDark, toggleTheme } = useTheme();

    // Close mobile menu on resize
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 1024) setIsMobileOpen(false);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const navigationGroups = [
        {
            title: 'Main Menu',
            items: [
                { 
                    label: 'Command Center', 
                    href: route('reports.index'), 
                    icon: LayoutDashboard, 
                    active: route().current('reports.index') || route().current('reports.show')
                },
                {
                    label: 'Tactical Map',
                    href: route('map.index'),
                    icon: Map,
                    active: route().current('map.index')
                },
                {
                    label: 'Operations Log',
                    href: route('incidents.index'),
                    icon: History,
                    active: route().current('incidents.index')
                }
            ]
        },
        {
            title: 'Intelligence',
            items: [
                {
                    label: 'Analytics',
                    href: route('analytics.index'),
                    icon: BarChart3,
                    active: route().current('analytics.index')
                },
                {
                    label: 'AI Classifications',
                    href: route('ai.index'),
                    icon: BrainCircuit,
                    active: route().current('ai.index')
                }
            ]
        },
        {
            title: 'Administration',
            items: [
                {
                    label: 'Personnel',
                    href: route('personnel.index'),
                    icon: Users,
                    active: route().current('personnel.index'),
                    adminOnly: true
                },
                {
                    label: 'Broadcast Alerts',
                    href: route('alerts.broadcast'),
                    icon: Radio,
                    active: route().current('alerts.broadcast'),
                    adminOnly: true
                },
                { 
                    label: 'Audit Trails', 
                    href: route('admin.logs'), 
                    icon: History, 
                    active: route().current('admin.logs'),
                    adminOnly: true 
                },
                {
                    label: 'System Settings',
                    href: route('settings.index'),
                    icon: Settings,
                    active: route().current('settings.index'),
                    adminOnly: true
                }
            ]
        }
    ];

    return (
        <div
            className="min-h-screen flex font-sans antialiased relative transition-colors duration-300"
            style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-text)' }}
        >
            {/* Mobile Sidebar Overlay */}
            {isMobileOpen && (
                <div 
                    className="fixed inset-0 backdrop-blur-md z-40 lg:hidden transition-opacity bg-black/30"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}

            {/* ---------------------------------------------------- */}
            {/* Sidebar — Navy Blue                                    */}
            {/* ---------------------------------------------------- */}
            <aside className={cn(
                "fixed inset-y-0 left-0 z-50 flex flex-col sidebar-navy border-r-0 transition-all duration-300 ease-in-out shadow-2xl",
                isCollapsed ? "w-20" : "w-72",
                isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
            )}>
                {/* Logo */}
                <div
                    className="h-20 flex items-center px-6 border-b border-white/10 relative overflow-hidden"
                >
                    <Link href="/" className="flex items-center gap-3 group relative z-10">
                        <div className="h-10 w-10 rounded-2xl bg-white/20 flex items-center justify-center text-white font-black shadow-lg group-hover:bg-white/30 transition-colors duration-300">
                            S
                        </div>
                        {!isCollapsed && (
                            <div className="flex flex-col">
                                <span className="font-black text-2xl tracking-tighter leading-none font-display text-white">
                                    SIRS
                                </span>
                                <span className="text-[10px] font-black text-navy-50/70 uppercase tracking-widest mt-1">
                                    Incident System
                                </span>
                            </div>
                        )}
                    </Link>
                </div>



                {/* Navigation */}
                <nav className="flex-1 px-4 py-4 space-y-6 overflow-y-auto custom-scrollbar">
                    {navigationGroups.map((group) => {
                        const visibleItems = group.items.filter(item => !item.adminOnly || user?.roles?.some(r => r.name === 'admin'));
                        
                        if (visibleItems.length === 0) return null;

                        return (
                            <div key={group.title} className="space-y-1">
                                {!isCollapsed && (
                                    <p className="px-3 text-[10px] font-black uppercase tracking-widest mb-2 text-navy-50/40">
                                        {group.title}
                                    </p>
                                )}
                                {visibleItems.map((item) => (
                                    <SidebarItem 
                                        key={item.label}
                                        {...item}
                                        collapsed={isCollapsed}
                                    />
                                ))}
                            </div>
                        );
                    })}
                </nav>

                {/* User Section */}
                <div className="p-4 mt-auto border-t border-white/10 relative">
                    <div className={cn(
                        "flex items-center gap-3 p-2 rounded-2xl border border-white/10 bg-white/10 transition-all relative z-10",
                        isCollapsed ? "justify-center" : ""
                    )}>
                        <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center text-white font-black shrink-0">
                            {user.name.charAt(0)}
                        </div>
                        {!isCollapsed && (
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold truncate font-display text-white">
                                    {user.name}
                                </p>
                                <p className="text-[10px] font-medium text-navy-50/60 truncate lowercase">
                                    {user.email}
                                </p>
                            </div>
                        )}
                        {!isCollapsed && (
                            <Link 
                                href={route('logout')} 
                                method="post" 
                                as="button"
                                className="p-2 transition-colors rounded-lg text-navy-50/50 hover:text-rose-300"
                            >
                                <LogOut size={18} />
                            </Link>
                        )}
                    </div>
                </div>
            </aside>

            {/* ---------------------------------------------------- */}
            {/* Main Content Area                                      */}
            {/* ---------------------------------------------------- */}
            <div className={cn(
                "flex-1 flex flex-col transition-all duration-300 relative",
                isCollapsed ? "lg:ml-20" : "lg:ml-72"
            )}>
                {/* Top Header */}
                <header
                    className="h-16 glass-panel border-b sticky top-0 z-40 flex items-center justify-between px-6"
                    style={{ borderColor: 'var(--color-border)' }}
                >
                    <div className="flex items-center gap-4">
                        <button 
                            onClick={() => setIsMobileOpen(true)}
                            className="lg:hidden p-2 rounded-xl transition-all"
                            style={{ color: 'var(--color-text-muted)' }}
                        >
                            <Menu size={20} />
                        </button>
                        <button 
                            onClick={() => setIsCollapsed(!isCollapsed)}
                            className="hidden lg:flex p-2 rounded-xl transition-all"
                            style={{ color: 'var(--color-text-muted)' }}
                        >
                            <Menu size={20} />
                        </button>
                        
                        <div
                            className="h-6 w-[1px] hidden sm:block"
                            style={{ backgroundColor: 'var(--color-border)' }}
                        />
                        
                        <div className="hidden sm:block">
                            {header}
                        </div>
                    </div>

                    {/* Search Bar - Global Header */}
                    <div className="hidden md:flex flex-1 max-w-md mx-8">
                        <div className="flex items-center gap-2 rounded-xl px-3 py-1.5 border w-full transition-all focus-within:ring-2 focus-within:ring-navy/20" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-input-bg)' }}>
                            <Search size={16} style={{ color: 'var(--color-text-faint)' }} />
                            <input
                                type="text"
                                placeholder="Quick search..."
                                className="bg-transparent border-none focus:ring-0 text-sm w-full p-0 font-display placeholder:opacity-50"
                                style={{ color: 'var(--color-text)', outline: 'none' }}
                            />
                            <div className="flex items-center gap-1 shrink-0">
                                <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded border bg-transparent" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-faint)' }}>⌘</kbd>
                                <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded border bg-transparent" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-faint)' }}>K</kbd>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                        {/* Theme Toggle */}
                        <ThemeToggle isDark={isDark} onToggle={toggleTheme} />

                        <div className="h-6 w-[1px]" style={{ backgroundColor: 'var(--color-border)' }} />

                        {/* Notifications */}
                        <button className="relative p-2.5 rounded-xl transition-all active:scale-95 border theme-toggle-btn">
                            <Bell size={20} />
                            <span className="absolute top-2 right-2 h-2 w-2 bg-severity-high rounded-full animate-pulse"
                                style={{ boxShadow: '0 0 6px #E2484A' }}
                            />
                        </button>

                        <div className="h-6 w-[1px] mx-1" style={{ backgroundColor: 'var(--color-border)' }} />

                        {/* Profile / Settings */}
                        <Link 
                            href={route('profile.edit')}
                            className="p-1 rounded-xl transition-all flex items-center gap-3 pr-4 border border-transparent hover:border-navy/10"
                        >
                            <div className="h-9 w-9 rounded-xl bg-navy/10 text-navy border border-navy/20 flex items-center justify-center font-black text-xs uppercase">
                                {user.name.substring(0, 2)}
                            </div>
                            <span
                                className="text-xs font-bold hidden md:block font-display tracking-wide"
                                style={{ color: 'var(--color-text)' }}
                            >
                                Settings
                            </span>
                        </Link>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-6 lg:p-10 max-w-[1600px] mx-auto w-full relative z-10">
                    {children}
                </main>

                {/* Footer */}
                <footer
                    className="py-6 px-10 border-t text-center lg:text-left relative z-10"
                    style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}
                >
                    <p
                        className="text-[10px] font-black uppercase tracking-widest flex items-center justify-center lg:justify-start gap-2"
                        style={{ color: 'var(--color-text-faint)' }}
                    >
                        <span className="h-1 w-1 rounded-full bg-navy"></span>
                        SIRS — Smart Incident Reporting System © 2026
                        <span className="h-1 w-1 rounded-full bg-gov-blue"></span>
                    </p>
                </footer>
            </div>
        </div>
    );
}
