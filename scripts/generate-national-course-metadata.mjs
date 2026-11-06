// Browser-safe identifiers and authored scope only; never ship Node crypto or lesson bodies.
import { writeFileSync } from 'node:fs';
import { buildNationalFoundationCards, buildNationalFoundationLinks } from './lib/national-course-import.mjs';
import { COURSE_PREP_LINKS } from '../app/lib/prep-course-links.mjs';
const cards = buildNationalFoundationCards();
writeFileSync('app/lib/national-course-catalog.mjs', '// Original national foundation track metadata. Regenerate with scripts/generate-national-course-metadata.mjs.\nexport const nationalCourseCatalog = Object.freeze(' + JSON.stringify(cards, null, 2) + ');\n');
const links = { ...COURSE_PREP_LINKS, ...buildNationalFoundationLinks() };
writeFileSync('app/lib/prep-course-links.mjs', '// Stable metadata only; no teaching bodies or browser crypto.\n// Rechecked against the native curriculum importers in test-prep-navigation.mjs.\nexport const COURSE_PREP_LINKS = Object.freeze(' + JSON.stringify(links, null, 2) + ');\n');
console.log(`National tracks: ${cards.length}; total explicit course links: ${Object.keys(links).length}.`);
