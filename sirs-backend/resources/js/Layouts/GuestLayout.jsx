import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    return (
        <div className="flex min-h-screen flex-col items-center pt-6 sm:justify-center sm:pt-0" style={{ backgroundColor: '#F1EFE8' }}>
            <div>
                <Link href="/">
                    <div className="h-16 w-16 bg-navy rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-sm">
                        S
                    </div>
                </Link>
            </div>

            <div className="mt-6 w-full overflow-hidden bg-white px-6 py-4 shadow-md sm:max-w-md sm:rounded-lg border" style={{ borderColor: 'rgba(44,44,42,0.10)' }}>
                {children}
            </div>
        </div>
    );
}
