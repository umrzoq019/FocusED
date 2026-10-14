import ClientProviders from './components/ClientProviders';
import './interface-fonts.css';
import './globals.css';
import 'katex/dist/katex.min.css';
import { THEME_BOOTSTRAP } from './lib/appearance.mjs';

export const metadata = {
  title: 'FocusED | The All-in-One Educational Platform',
  description: 'AI exam creator, exam prep, university admissions, and classroom management.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP }} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body>
        <ClientProviders>
          {children}
        </ClientProviders>
      </body>
    </html>
  );
}
