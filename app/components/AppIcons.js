'use client';

// Shared decorative SVGs: the surrounding link or control owns its label.
const SHAPES = {
 phone: <><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M10 5h4M11 19h2"/></>,
 monitor: <><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></>,
 book: <><path d="M12 5.5C9 3.5 5.5 3.2 2.5 4.2v15c3-1 6.5-.7 9.5 1.3 3-2 6.5-2.3 9.5-1.3v-15c-3-1-6.5-.7-9.5 1.3Z"/><path d="M12 5.5v15M6 8h2.5M6 12h2.5M15.5 8H18M15.5 12H18"/></>,
 dashboard: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
 document: <><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M14 3v6h6M8 13h8M8 17h6"/></>,
 target: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
 university: <><path d="m2 8 10-5 10 5M3 21h18M5 11v7M10 11v7M14 11v7M19 11v7M3 8h18"/></>,
 chat: <><path d="M21 11.5a8.8 8.8 0 0 1-9 8.5 9.6 9.6 0 0 1-4-.9L3 21l1.5-4.5A8.1 8.1 0 0 1 3 11.5 8.8 8.8 0 0 1 12 3a8.8 8.8 0 0 1 9 8.5Z"/><path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01"/></>,
 users: <><circle cx="9" cy="7" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 4.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.6V21"/></>,
 user: <><circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></>,
 check: <path d="m5 12 4 4L19 6"/>,
 checkCircle: <><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>,
 circle: <circle cx="12" cy="12" r="8"/>,
 sparkle: <><path d="m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3Z"/><path d="M20 3v4M18 5h4"/></>,
 arrowRight: <path d="M4 12h16m-6-6 6 6-6 6"/>,
 arrowLeft: <path d="M20 12H4m6-6-6 6 6 6"/>,
 upload: <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3M12 16V3m-5 5 5-5 5 5"/>,
 download: <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3M12 3v13m-5-5 5 5 5-5"/>,
 trash: <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>,
 clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
 cards: <><rect x="3" y="7" width="14" height="13" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v11M7 11h6M7 15h4"/></>,
 chart: <path d="M4 20h17M7 16v-5M12 16V5M17 16V9"/>,
 cross: <path d="m6 6 12 12M6 18 18 6"/>,
 archive: <><rect x="3" y="3" width="18" height="5" rx="1"/><path d="M5 8v13h14V8M10 12h4"/></>,
 calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 11h18M7 15h2M13 15h2"/></>,
 star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z"/>,
 warning: <><path d="m12 3 10 18H2Z"/><path d="M12 9v4M12 17h.01"/></>,
 info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/></>,
 pin: <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/></>,
 shield: <><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6Z"/><path d="m8 12 3 3 5-6"/></>,
 edit: <><path d="m15 4 5 5M4 20l5-1L21 7l-5-5L4 14ZM4 20h16"/></>,
 link: <><path d="m9 15 6-6M8 16l-2 2a3.5 3.5 0 0 1-5-5l5-5a3.5 3.5 0 0 1 5 0M13 16a3.5 3.5 0 0 0 5 0l5-5a3.5 3.5 0 0 0-5-5l-2 2"/></>,
 attachment: <path d="m8 13 7-7a3 3 0 0 1 4 4L9 20a5 5 0 0 1-7-7L12 3a4 4 0 0 1 6 6L8 19"/>,
 bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M10 21h4"/></>,
 mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
 send: <path d="m22 2-7 20-4-9L2 9ZM22 2 11 13"/>,
 lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></>,
 unlock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 7.5-2M12 14v3"/></>,
 refresh: <path d="M20 8a8 8 0 0 0-14-3L3 8m0-5v5h5M4 16a8 8 0 0 0 14 3l3-3m0 5v-5h-5"/>,
 save: <><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12l4 4v12a2 2 0 0 1-2 2ZM7 3v6h9V3M7 21v-7h10v7"/></>,
 print: <><path d="M7 8V3h10v5M7 17H3V8h18v9h-4M7 14h10v7H7Z"/><path d="M17 11h.01"/></>,
 settings: <><path d="m9 3-.6 2.1-2.1 1.2L4.2 6 2 10l1.5 1.5v2L2 15l2.2 4 2.1-.3 2.1 1.2L9 22h6l.6-2.1 2.1-1.2 2.1.3 2.2-4-1.5-1.5v-2L22 10l-2.2-4-2.1.3-2.1-1.2L15 3Z"/><circle cx="12" cy="12.5" r="3"/></>,
 trophy: <><path d="M8 3h8v7a4 4 0 0 1-8 0ZM8 5H4v3a4 4 0 0 0 4 4M16 5h4v3a4 4 0 0 1-4 4M12 14v6M8 21h8"/></>,
 gift: <><path d="M3 8h18v4H3ZM5 12v9h14v-9M12 8v13"/><path d="M12 8C3 8 7 0 12 8c5-8 9 0 0 0Z"/></>,
 graduation: <path d="m2 8 10-5 10 5-10 5ZM6 11v6c4 3 8 3 12 0v-6M22 8v7"/>,
 headphones: <><path d="M4 14v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="12" width="4" height="8" rx="1.5"/><rect x="17" y="12" width="4" height="8" rx="1.5"/></>,
 calculator: <><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8M8 11h1M14 11h2M8 15h1M14 15h2M8 19h1M14 19h2"/></>,
 list: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>,
 eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></>,
 lightbulb: <path d="M9 18h6M10 22h4M8 14a7 7 0 1 1 8 0l-1 4H9Z"/>,
 rocket: <><path d="M12 15 9 12c3-7 7-9 12-9 0 5-2 9-9 12ZM9 12H4l-2 5 7-1M12 15v5l-5 2 1-7"/><circle cx="16" cy="8" r="1"/></>,
 image: <><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 5-5 4 4 4-6 5 7"/></>,
 cloud: <path d="M6 18a4 4 0 1 1 .5-8A6 6 0 0 1 18 8a5 5 0 0 1 0 10Z"/>,
 menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
 copy: <><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/></>,
 globe: <><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></>,
};
const ALIASES = { courses:'book',lesson:'book',prep:'target',close:'cross',ai:'sparkle',profile:'user',flashcards:'cards',achievement:'trophy',message:'chat',file:'document',delete:'trash',premium:'star',notes:'document',feedback:'checkCircle' };
export function ProductIcon({ name='book', size=20, color='currentColor', className='', ...props }) {
 return <svg {...props} className={className || undefined} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{flexShrink:0,verticalAlign:'middle',...props.style}}>{SHAPES[ALIASES[name] || name] || SHAPES.book}</svg>;
}
const icon = name => function Icon(props) { return <ProductIcon name={name} {...props}/>; };
export const IconCourses=icon('book'), IconDashboard=icon('dashboard'), IconCreator=icon('document'), IconPrep=icon('target'), IconUni=icon('university'), IconMessages=icon('chat'), IconClasses=icon('users'), IconFeedback=icon('checkCircle'), IconAI=icon('sparkle'), ArrowRight=icon('arrowRight'), Sparkles=icon('sparkle'), FileText=icon('document'), Upload=icon('upload'), IconBin=icon('trash'), IconStudyRoom=icon('clock'), IconFlashcards=icon('cards'), IconNotes=icon('document'), IconMetrics=icon('chart'), IconMistakeLog=icon('warning'), IconStudyArchive=icon('archive'), IconStudyPlans=icon('calendar'), IconPremiumStar=icon('star'), IconCheck=icon('check');
export const IconChat=IconMessages;
export const IconPractice=icon('trophy'), IconSkills=icon('graduation'), IconReports=icon('print'), IconHelp=icon('info');
