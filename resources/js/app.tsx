import { createInertiaApp, router } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast } from 'sonner';

import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';
import EsCemilLayout from '@/layouts/es-cemil-layout';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

type FlashMessages = {
    success?: string;
    error?: string;
    warning?: string;
    info?: string;
};

function FlashToastListener() {
    useEffect(() => {
        const showToast = (
            type: 'success' | 'error' | 'warning' | 'info',
            message: string,
        ) => {
            toast.dismiss();
            toast[type](message, { duration: 3000 });
        };

        const removeFlashListener = router.on('flash', (event) => {
            const flash = (event as CustomEvent).detail?.flash;
            const data = flash?.toast;

            if (data?.type && data?.message) {
                showToast(data.type, data.message);
            }
        });

        const removeSuccessListener = router.on('success', (event) => {
            const flash = event.detail.page.props.flash as
                | FlashMessages
                | undefined;

            if (flash?.success) showToast('success', flash.success);
            if (flash?.error) showToast('error', flash.error);
            if (flash?.warning) showToast('warning', flash.warning);
            if (flash?.info) showToast('info', flash.info);
        });

        const removeErrorListener = router.on('error', (event) => {
            if (Object.keys(event.detail).length > 0) {
                showToast(
                    'error',
                    'Periksa kembali data yang dimasukkan. Ada kesalahan validasi.',
                );
            }
        });

        return () => {
            removeFlashListener();
            removeSuccessListener();
            removeErrorListener();
        };
    }, []);

    return null;
}

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),

    layout: (name) => {
        switch (true) {
            case name === 'welcome':
                return null;

            case name.startsWith('auth/'):
                return AuthLayout;

            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];

            case name === 'dashboard':
                return EsCemilLayout;

            case name === 'toppings/index':
                return null;

            case name.startsWith('ingredients/'):
                return null;

            case name.startsWith('recipes/'):
                return null;

            case name.startsWith('transactions/'):
                return null;

            case name.startsWith('expenses/'):
                return null;

            case name.startsWith('reports/'):
                return null;

            case name.startsWith('users/'):
                return null;

            case name === 'cashier/pos/index':
                return null;

            default:
                return AppLayout;
        }
    },

    strictMode: true,

    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                <FlashToastListener />
                {app}
                <Toaster />
            </TooltipProvider>
        );
    },

    progress: {
        color: '#4B5563',
    },
});

// Initialize light / dark mode
initializeTheme();
