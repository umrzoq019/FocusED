import { brandAsset } from './lib/brand.mjs';

export default function manifest() {
    return {
        id: '/',
        name: 'FocusED',
        short_name: 'FocusED',
        description: 'Exam preparation, classrooms and university applications in one learning workspace.',
        start_url: '/dashboard',
        scope: '/',
        display: 'standalone',
        background_color: '#0d1420',
        theme_color: '#385bcb',
        lang: 'en',
        categories: ['education', 'productivity'],
        icons: [
            { src: brandAsset('/icons/icon-192.png'), sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: brandAsset('/icons/icon-512.png'), sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: brandAsset('/icons/maskable-512.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
            { name: 'Study', url: '/exam-prep', icons: [{ src: brandAsset('/icons/icon-192.png'), sizes: '192x192' }] },
            { name: 'My classrooms', url: '/classes', icons: [{ src: brandAsset('/icons/icon-192.png'), sizes: '192x192' }] },
            { name: 'University hub', url: '/university', icons: [{ src: brandAsset('/icons/icon-192.png'), sizes: '192x192' }] },
        ],
        prefer_related_applications: false,
    };
}
