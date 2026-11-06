export const SITE_ORIGIN = 'https://focused-edu.vercel.app';
export const SITE_DESCRIPTION = 'Study with worked examples and original practice for SAT, IELTS, A levels, AP and IGCSE. Organize courses, classrooms and university plans with FocusED.';

export function publicPageMetadata({ title, description, path }) {
    return {
        title,
        description,
        alternates: { canonical: SITE_ORIGIN + path },
        openGraph: { title: `${title} | FocusED`, description, url: SITE_ORIGIN + path, siteName: 'FocusED', type: 'website', images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'FocusED — Understand. Practise. Move forward.' }] },
        twitter: { card: 'summary_large_image', title: `${title} | FocusED`, description, images: ['/opengraph-image'] },
    };
}

export const qualificationPages = {
    'a-level': { title: 'AS & A level preparation', description: 'Explore AS and A level subject units, worked examples, original topic practice and official-resource links. Inspect available coverage before starting.' },
    ielts: { title: 'IELTS Academic preparation', description: 'Practise IELTS Academic reading, writing, speaking and listening skills with explanations, text drills and original practice. Check each resource for its format.' },
    ap: { title: 'AP exam preparation', description: 'Explore available AP subject units, including Calculus AB and BC. Learn from worked examples, practise by topic and find official AP resources.' },
    sat: { title: 'Digital SAT preparation', description: 'Find Digital SAT preparation subjects and topics. Develop mathematical reasoning and Reading and Writing skills with available original practice.' },
    igcse: { title: 'IGCSE preparation', description: 'Browse available IGCSE subject units, explanations, topic practice and official-resource links. Choose the materials that match your qualification.' },
    ib: { title: 'IB preparation', description: 'Browse the current IB preparation catalog on FocusED and check available subjects, topics and resources before planning your study.' },
    duolingo: { title: 'Duolingo English Test preparation', description: 'Explore the current Duolingo English Test preparation route on FocusED. Check the available materials and use official guidance for test requirements.' },
    dtm: { title: 'National certificate and BMB / DTM preparation', description: 'Study original Uzbek foundation lessons for national Mathematics, Ona tili and CEFR/Multilevel, with visual explanations, worked examples and answered practice. Course cards state their introductory scope.' },
    presidential: { title: 'Presidential school preparation', description: 'Explore the original Presidential school preparation starter library on FocusED. Find introductory topics, worked examples and practice questions.' },
};

// Static editorial content only; escape HTML-significant characters even if a
// future description contains markup. Never pass account or user content here.
export function serializeStructuredData(value) {
    return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}
