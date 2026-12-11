import Link from 'next/link';
import { nationalResources, NATIONAL_LIBRARY_CHECKED_AT } from '../../content/uzbek-national-resources.mjs';
import { publicPageMetadata, serializeStructuredData, SITE_ORIGIN } from '../lib/public-site.mjs';
import ResourceCatalog from './ResourceCatalog';
import styles from './national-library.module.css';
import { nationalCourseCatalog } from '../lib/national-course-catalog.mjs';
import { UZBEKISTAN_PRACTICE } from '../lib/uzbekistan-assessments.mjs';

export const metadata = publicPageMetadata({
    title: 'O‘zbekiston darsliklari va milliy imtihon manbalari',
    description: 'Milliy matematika, ona tili va CEFR/Multilevel uchun original o‘zbekcha darslar, yechilgan misollar va mashqlar. Shuningdek, 2022–2026 darsliklari va rasmiy imtihon manbalari.',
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
            <h1>Darsdan boshlang.<br /><span>Bilimingizni mashq bilan mustahkamlang.</span></h1>
            <p>Milliy matematika, ona tili va CEFR/Multilevel uchun original o‘zbekcha darslar bilan o‘rganing. Yechilgan misollar, boshqariladigan ko‘rgazmalar va javobli mashqlardan foydalaning. Rasmiy talablar va 2022–2026-yil darsliklari quyidagi kutubxonada saqlanadi.</p>
            <div className={styles.introLinks}><a href="#tayyorgarlik-kurslari" className={styles.primaryLink}>Darsni tanlash <span aria-hidden="true">↓</span></a><Link href={UZBEKISTAN_PRACTICE} className={styles.secondaryLink}>Maktab diagnostikasi va YaDI <span aria-hidden="true">→</span></Link><a href="#kutubxona" className={styles.secondaryLink}>Darslik va rasmiy manbalar <span aria-hidden="true">↓</span></a></div>
            <p className={styles.checked}>Havolalar va nashr dalillari tekshirildi: <time dateTime={NATIONAL_LIBRARY_CHECKED_AT}>2026-yil 4-noyabr</time>.</p>
        </header>
        <section className={styles.courseSection} id="tayyorgarlik-kurslari" aria-labelledby="national-course-heading">
            <p className={styles.eyebrow}>Tushuntirish · Ko‘rgazma · Yechilgan misol · Mashq</p><h2 id="national-course-heading">Tayyorgarlik kurslari</h2><p className={styles.courseIntro}>Har bir yo‘nalishda uchta boshlang‘ich dars bor. Bular FocusEDning original o‘quv materiallari; to‘liq sertifikat dasturi yoki rasmiy savollar to‘plami sifatida ko‘rsatilmaydi.</p>
            <div className={styles.courseGrid}>{nationalCourseCatalog.map(course => <article className={styles.courseCard} key={course.key} data-national-course={course.key}><span className={styles.courseQualification}>{course.qualification}</span><h3>{course.title}</h3><p>{course.description}</p><ul>{course.lessons.map(lesson => <li key={lesson.unitId}>{lesson.title}</li>)}</ul><p className={styles.courseCounts}>{course.lessonCount} dars · {course.questions} javobli mashq · {course.interactiveChecks} interaktiv tekshiruv</p><div className={styles.courseActions}><Link href={course.studyHref} className={styles.primaryLink}>Darsni boshlash →</Link><Link href={course.courseHref} className={styles.secondaryLink}>Kurs va kartochkalar →</Link></div></article>)}</div>
        </section>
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
