# FocusED brand refresh · 21 October 2026

The new mark uses two solid white book pages mirrored exactly around an open spine, on a flat indigo tile (`#385bcb`). The platform name remains **FocusED**. It is deliberately simple enough to read at favicon and sidebar sizes.

`app/lib/brand.mjs` defines the geometry, color and shared asset revision. `BrandMark` renders the same vector in the website logo and both resource/update share images. The asset builder generates the favicon's 16/32/48px frames, web/PWA/Apple icons, desktop source icon and Android launcher sources from the same mark. Android's icon generator delegates to this canonical builder.

Icon URLs in layout, manifest and install shortcuts use the shared `?v=20261021` revision. The manifest's existing app identity, scope and start URL are preserved. The service worker caches only the offline page, so it has no old icon precache to evict. Existing installed shortcut refresh timing remains controlled by the browser/OS.

Checks: `node scripts/test-brand-icons.mjs` validates mirrored raster geometry at 16/28/32/48/192/512px, a visible spine at small sizes, generated-asset consistency, ICO frames, Android 66dp/PWA 80% safe circles, 5.95:1 white/indigo contrast, accessible names in full/collapsed/icon-only states, versioned manifest URLs, and real 1200×630 rendering of both share images. The test is included in `npm test`. Android platform checks passed 8/8 and desktop checks 9/9. Syntax and whitespace checks passed.

The University Hub header was also made more compact: the oversized gradient banner and decorative path are hidden, and the two collapsed degree/preference tools share a desktop row. Expanded forms retain full width; mobile tools remain stacked. This brings research controls and results closer to the page title.

Source icons are updated. Previously built native installers/APKs and dated marketing captures/video are not rebuilt or relabelled by this change. Publishing the website is still blocked by Vercel's 403 denial for the existing `focus-ed` team; this source work must not be reported as live until the correct team grant is restored and the deployment is verified.
