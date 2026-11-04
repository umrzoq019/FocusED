import { BRAND_COLOR, BRAND_PAGE_PATH, BRAND_RADIUS, BRAND_SIZE } from '../lib/brand.mjs';

/** Decorative mark; Logo supplies the accessible brand name. */
export default function BrandMark({ size = 40 }) {
    return <svg width={size} height={size} viewBox={`0 0 ${BRAND_SIZE} ${BRAND_SIZE}`} fill="none" aria-hidden="true" focusable="false" style={{ flexShrink: 0 }}>
        <rect width={BRAND_SIZE} height={BRAND_SIZE} rx={BRAND_RADIUS} fill={BRAND_COLOR} />
        <path d={BRAND_PAGE_PATH} fill="#fff" />
    </svg>;
}
