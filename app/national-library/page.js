import Link from 'next/link';
import { nationalResources, NATIONAL_LIBRARY_CHECKED_AT } from '../../content/uzbek-national-resources.mjs';
import { publicPageMetadata, serializeStructuredData, SITE_ORIGIN } from '../lib/public-site.mjs';
import ResourceCatalog from './ResourceCatalog';
import styles from './national-library.module.css';

export const metadata = publicPageMetadata({
    title: 'O‘zbekiston darsliklari va milliy imtihon manbalari',
    description: '2022–2026-yil maktab darsliklari, BMB / DTM 2026/2027 qabul hujjatlari, milliy sertifikat va CEFR manbalarini fan, sinf va yil bo‘yicha toping.',
    path: '/national-library',
});

export default function NationalLibraryPage() {
    const textbooks = nationalResources.filter(resource => resource.category === 'textbook');
    const officialCount = nationalResources.filter(resource => resource.sourceType === 'official').length;
    const data = {
        '@context': 'https://schema.org', '@type': 'CollectionPage',
        name: 'O‘zbekiston darsliklari va milliy imtihon manbalari', inLanguage: 'uz',
        url: SITE_ORIGIN + '/national-library', dateModified: NATIONAL_LIBRARY_CHECKED_AT,
        isAccessibleForFree: true,
        mainEntity: { '@type': 'ItemList', numberOfItems: nationalResources.length, itemListElement: nationalResources.map((resource, index) => ({ '@type': 'ListItem', position: index + 1, name: resource.title, url: resource.url })) },
    };
    return <div className={styles.page} lang="uz">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeStructuredData(data) }} />
        <header className={styles.intro}>
            <p className={styles.eyebrow}>O‘zbekiston · Ochiq manbalar kutubxonasi</p>
            <h1>Kerakli darslik.<br /><span>Ishonchli imtihon manbasi.</span></h1>
            <p>2022–2026-yil darsliklari, BMB / DTM qabul hujjatlari, milliy sertifikat va CEFR manbalarini bir joydan toping. Fan, sinf va yilni tanlang, eng yangi tasdiqlangan materiallardan boshlang.</p>
            <div className={styles.introLinks}><a href="#kutubxona" className={styles.primaryLink}>Materiallarni topish <span aria-hidden="true">↓</span></a><Link href="/exam-prep/dtm" prefetch={false} className={styles.secondaryLink}>FocusED BMB / DTM mashqlari <span aria-hidden="true">→</span></Link></div>
            <p className={styles.checked}>Havolalar va nashr dalillari tekshirildi: <time dateTime={NATIONAL_LIBRARY_CHECKED_AT}>2026-yil 4-noyabr</time>.</p>
        </header>
        <div className={styles.stats} aria-label="Kutubxona tarkibi">
            <div><strong>{textbooks.length}</strong><span>2022-yil va undan keyingi darslik</span></div>
            <div><strong>{officialCount}</strong><span>rasmiy imtihon manbasi</span></div>
            <div><strong>2026/27</strong><span>qabul hujjatlari va fanlar majmuasi</span></div>
        </div>
        <aside className={styles.sourceNote} aria-label="Manba va yil haqida">
            <strong>Har bir materialning manbasi va yili ochiq.</strong>
            <p>Darsliklar Oliygoh.uz tashqi nusxalariga olib boradi; ular rasmiy nashriyot sayti emas. Imtihon hujjatlari davlat manbalaridan olingan. Nashr yili ko‘rsatilmagan hujjatlar shunday belgilanadi va «2022+» filtriga kirmaydi.</p>
        </aside>
        <ResourceCatalog />
        <section className={styles.nextSteps}>
            <div><p className={styles.eyebrow}>Keyingi qadam</p><h2>Manbani tanlang. Mavzuni mashq qiling.</h2><p>Rasmiy hujjatdan mavzular va imtihon talablarini tekshiring. FocusED darslari va mashqlari bilan tayyorgarligingizni davom ettiring.</p></div>
            <div className={styles.introLinks}><Link href="/exam-prep/dtm" prefetch={false} className={styles.primaryLink}>BMB / DTM tayyorgarlik</Link><Link href="/exam-prep/ielts" prefetch={false} className={styles.secondaryLink}>IELTS tayyorgarlik <span aria-hidden="true">→</span></Link></div>
        </section>
    </div>;
}
