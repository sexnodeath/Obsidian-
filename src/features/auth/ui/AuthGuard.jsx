import { useEffect } from 'react';
import { useAuthStore } from '../../entities/auth/model/authStore';
import { useWorkStore } from '../../entities/work/model/workStore';

/**
 * AuthGuard принимает fallback — компонент для неавторизованных пользователей.
 * Это позволяет избежать циклических зависимостей и проблем с резолвингом PWA-плагина.
 */
export function AuthGuard({ children, fallback = null }) {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const userHash = useAuthStore((state) => state.userHash);

    useEffect(() => {
        if (isAuthenticated && userHash) {
            useWorkStore.getState().initializeSubscriptions(userHash);
        }
    }, [isAuthenticated, userHash]);

    if (!isAuthenticated) {
        return fallback;
    }
    return children;
}
