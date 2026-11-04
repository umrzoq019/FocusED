import ClientProviders from './components/ClientProviders';
import './interface-fonts.css';
import './globals.css';
import 'katex/dist/katex.min.css';
import { THEME_BOOTSTRAP } from './lib/appearance.mjs';
import InstallSupport from './components/InstallSupport';
import { SITE_ORIGIN, SITE_DESCRIPTION } from './lib/public-site.mjs';

export const metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: { default: 'FocusED | Study with a clear next step', template: '%s | FocusED' },
  description: SITE_DESCRIPTION,
  manifest: '/manifest.webmanifest',
  applicationName: 'FocusED',
  appleWebApp: { capable: true, title: 'FocusED', statusBarStyle: 'default' },
  icons: { apple: '/icons/apple-touch-icon.png' },
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#385bcb' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body>
        <InstallSupport />
        <ClientProviders>
          {children}
        </ClientProviders>
      </body>
    </html>
  );
}
