import { useEffect, useState } from 'react';
import {
    parseDashboardScreen,
    setDashboardScreen,
    type DashboardScreen
} from '@/features/dashboard/lib/tabs/dashboardTabUrl';

/** La segunda pantalla sigue la URL, incluido atrás y recargar. */
export function useDashboardScreen(screen: DashboardScreen) {
    const [open, setOpen] = useState(
        () => typeof window !== 'undefined' && parseDashboardScreen(window.location.pathname) === screen
    );

    useEffect(() => {
        const sync = () => setOpen(parseDashboardScreen(window.location.pathname) === screen);
        window.addEventListener('popstate', sync);
        window.addEventListener('losperris:navigation', sync);
        return () => {
            window.removeEventListener('popstate', sync);
            window.removeEventListener('losperris:navigation', sync);
        };
    }, [screen]);

    return {
        open,
        show: () => setDashboardScreen(screen),
        hide: () => setDashboardScreen(null)
    };
}
