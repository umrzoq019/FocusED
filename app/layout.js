import ClientProviders from './components/ClientProviders';
import './interface-fonts.css';
import './globals.css';
import 'katex/dist/katex.min.css';
import { THEME_BOOTSTRAP } from './lib/appearance.mjs';
import InstallSupport from './components/InstallSupport';
import { SITE_ORIGIN, SITE_DESCRIPTION } from './lib/public-site.mjs';
import TelegramExperience from './components/TelegramExperience';
import { brandAsset } from './lib/brand.mjs';

export const metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: { default: 'FocusED | Study with a clear next step', template: '%s | FocusED' },
  description: SITE_DESCRIPTION,
  manifest: '/manifest.webmanifest',
  applicationName: 'FocusED',
  appleWebApp: { capable: true, title: 'FocusED', statusBarStyle: 'default' },
  icons: { apple: brandAsset('/icons/apple-touch-icon.png') },
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#2b36d1' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <link rel="preload" href="/fonts/inter-7607354f1c7c3aff.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/unbounded-22f9b928aa3928a8.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
        <link rel="icon" href={brandAsset('/favicon.svg')} type="image/svg+xml" />
      </head>
      <body>
        <InstallSupport />
        <TelegramExperience />
        <ClientProviders>
          {children}
        </ClientProviders>
      </body>
    </html>
  );
}
