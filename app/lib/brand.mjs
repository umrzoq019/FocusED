// Two solid pages, mirrored exactly around x=24. The open spine stays clear at 16px.
export const BRAND_COLOR = '#385bcb';
export const BRAND_SIZE = 48;
export const BRAND_RADIUS = 11;
export const BRAND_REVISION = '20261021';
export const BRAND_PAGE_PATH = 'M10 13c5 0 9 1.4 12 4v19c-3-2.6-7-4-12-4V13Z M38 13c-5 0-9 1.4-12 4v19c3-2.6 7-4 12-4V13Z';

export const brandAsset = path => `${path}?v=${BRAND_REVISION}`;

export function brandSvg({ tileRadius = BRAND_RADIUS } = {}) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${BRAND_SIZE} ${BRAND_SIZE}" fill="none"><rect width="${BRAND_SIZE}" height="${BRAND_SIZE}" rx="${tileRadius}" fill="${BRAND_COLOR}"/><path d="${BRAND_PAGE_PATH}" fill="#fff"/></svg>`;
}
