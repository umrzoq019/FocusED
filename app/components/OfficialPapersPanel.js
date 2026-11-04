'use client';
import { useState } from 'react';
import { officialPaperCatalog } from '../../content/official-paper-catalog.mjs';
import { discoverOfficialPapers, officialResourceURL, papersForScope } from '../lib/official-papers.mjs';
import { ProductIcon } from './AppIcons';
import styles from './official-papers.module.css';

export const paperCopy = {
    en: { title:'Official papers and samples', intro:'Use original FocusED topic practice to learn a method, then try an official paper under exam conditions.', all:'All resources', past:'Past papers', sample:'Official samples', year:'Year', allYears:'All years', paper:'Open official paper', scheme:'Mark scheme / answers', publisher:'Publisher', empty:'No official resources match these filters.', reset:'Clear filters', scope:'Paper-wide resource', note:'Papers open on the publisher’s website. Official samples and real past papers are labelled separately; follow the publisher’s use terms.', resources:'resources' },
    uz: { title:'Rasmiy imtihonlar va namunalar', intro:'Avval FocusED mavzuli mashqlarida usulni o‘rganing, so‘ng rasmiy ishni imtihon sharoitida bajaring.', all:'Barcha manbalar', past:'Oldingi imtihonlar', sample:'Rasmiy namunalar', year:'Yil', allYears:'Barcha yillar', paper:'Rasmiy ishni ochish', scheme:'Baholash mezoni / javoblar', publisher:'Nashriyot', empty:'Filtrlarga mos rasmiy manba topilmadi.', reset:'Filtrlarni tozalash', scope:'Butun imtihon ishi', note:'Hujjatlar nashriyot saytida ochiladi. Namunalar va haqiqiy oldingi imtihonlar alohida belgilanadi; foydalanish shartlariga rioya qiling.', resources:'manba' },
    ru: { title:'Официальные работы и образцы', intro:'Освойте метод на тематических заданиях FocusED, затем выполните официальную работу в условиях экзамена.', all:'Все материалы', past:'Прошлые экзамены', sample:'Официальные образцы', year:'Год', allYears:'Все годы', paper:'Открыть официальную работу', scheme:'Критерии / ответы', publisher:'Издатель', empty:'Нет официальных материалов по этим фильтрам.', reset:'Сбросить фильтры', scope:'Работа целиком', note:'Работы открываются на сайте издателя. Образцы и реальные прошлые экзамены отмечены отдельно; соблюдайте условия использования.', resources:'материалов' },
    ko: { title:'공식 기출 및 샘플', intro:'FocusED 주제별 문제로 풀이법을 익힌 다음 실제 시험 조건에서 공식 문제를 풀어 보세요.', all:'모든 자료', past:'기출문제', sample:'공식 샘플', year:'연도', allYears:'모든 연도', paper:'공식 문제 열기', scheme:'채점 기준 / 정답', publisher:'발행기관', empty:'필터에 맞는 공식 자료가 없습니다.', reset:'필터 초기화', scope:'전체 시험 자료', note:'자료는 발행기관 웹사이트에서 열립니다. 공식 샘플과 실제 기출문제를 구분하며 기관의 이용 조건을 따라 주세요.', resources:'개 자료' },
    zh: { title:'官方真题与样题', intro:'先用 FocusED 分主题练习掌握方法，再按考试要求完成官方试卷。', all:'所有资料', past:'历年真题', sample:'官方样题', year:'年份', allYears:'所有年份', paper:'打开官方试卷', scheme:'评分标准／答案', publisher:'发布机构', empty:'没有符合筛选条件的官方资料。', reset:'清除筛选', scope:'整份试卷资料', note:'试卷在发布机构网站打开。官方样题与真实历年试卷分别标注，请遵守发布机构的使用条款。', resources:'份资料' },
};
export const paperDiscoveryCopy = {
    en: { search:'Find a paper or sample', searchHint:'Title, paper code or publisher', session:'Session', allSessions:'All sessions', code:'Paper code', allCodes:'All paper codes', sampleAnswers:'Sample answers / commentary', missingScheme:'No separate answer key is linked.', undated:'Date not listed' },
    uz: { search:'Imtihon ishi yoki namuna qidirish', searchHint:'Nomi, ish kodi yoki nashriyot', session:'Sessiya', allSessions:'Barcha sessiyalar', code:'Ish kodi', allCodes:'Barcha ish kodlari', sampleAnswers:'Namunaviy javoblar / izohlar', missingScheme:'Alohida javoblar kaliti bog‘lanmagan.', undated:'Sana ko‘rsatilmagan' },
    ru: { search:'Найти работу или образец', searchHint:'Название, код работы или издатель', session:'Сессия', allSessions:'Все сессии', code:'Код работы', allCodes:'Все коды работ', sampleAnswers:'Примеры ответов / комментарии', missingScheme:'Отдельный ключ ответов не добавлен.', undated:'Дата не указана' },
    ko: { search:'시험지 또는 샘플 찾기', searchHint:'제목, 시험지 코드 또는 발행기관', session:'시험 시기', allSessions:'모든 시기', code:'시험지 코드', allCodes:'모든 시험지 코드', sampleAnswers:'예시 답안 / 해설', missingScheme:'별도의 정답표가 연결되어 있지 않습니다.', undated:'날짜 미표시' },
    zh: { search:'查找试卷或样题', searchHint:'标题、试卷代码或发布机构', session:'考季', allSessions:'所有考季', code:'试卷代码', allCodes:'所有试卷代码', sampleAnswers:'示例答案／评语', missingScheme:'未链接单独的答案。', undated:'未列出日期' },
};
const initialFilters = scope => ({ scope, kind:'all', query:'', year:'', session:'', paperCode:'' });
export default function OfficialPapersPanel({ examType, subjectId, unitId, language='en' }) {
    const copy = { ...(paperCopy[language] || paperCopy.en), ...(paperDiscoveryCopy[language] || paperDiscoveryCopy.en) };
    const scope = JSON.stringify([examType, subjectId || '', unitId || '']);
    const [stored,setStored] = useState(initialFilters(scope));
    const papers = papersForScope(officialPaperCatalog,{examType,subjectId,unitId});
    const { rows:filtered, facets, filters, groups } = discoverOfficialPapers(papers, stored.scope === scope ? stored : initialFilters(scope));
    const change = (field,value) => setStored({ scope, ...filters, [field]:value });
    const reset = () => setStored(initialFilters(scope));
    const active = filters.kind !== 'all' || filters.query || filters.year || filters.session || filters.paperCode;
    return <section className={styles.panel} aria-labelledby="official-papers-title">
        <header className={styles.header}><div><span className={styles.icon}><ProductIcon name="document" size={24}/></span><h2 id="official-papers-title">{copy.title}</h2><p>{copy.intro}</p></div><span role="status" aria-live="polite" aria-atomic="true">{filtered.length} / {papers.length} {copy.resources}</span></header>
        <div className={styles.filters}>
            <div className={styles.filterActions}><div className={styles.kindFilters} role="group" aria-label={copy.title}>{[['all',copy.all],['past',copy.past],['sample',copy.sample]].map(([value,label])=><button key={value} type="button" aria-pressed={filters.kind===value} onClick={()=>change('kind',value)}>{label}</button>)}</div>{active && <button className={styles.reset} type="button" onClick={reset}>{copy.reset}</button>}</div>
            <div className={styles.searchFilters}>
                <label className={styles.search}>{copy.search}<input type="search" value={filters.query} maxLength={120} placeholder={copy.searchHint} onChange={event=>change('query',event.target.value.slice(0,120))}/></label>
                {!!facets.years.length && <label>{copy.year}<select value={filters.year} onChange={event=>change('year',event.target.value)}><option value="">{copy.allYears}</option>{facets.years.map(value=><option key={value} value={value}>{value}</option>)}</select></label>}
                {facets.sessions.length>1 && <label>{copy.session}<select value={filters.session} onChange={event=>change('session',event.target.value)}><option value="">{copy.allSessions}</option>{facets.sessions.map(value=><option key={value} value={value}>{value}</option>)}</select></label>}
                {facets.paperCodes.length>1 && <label>{copy.code}<select value={filters.paperCode} onChange={event=>change('paperCode',event.target.value)}><option value="">{copy.allCodes}</option>{facets.paperCodes.map(value=><option key={value} value={value}>{value}</option>)}</select></label>}
            </div>
        </div>
        <p className={styles.note}>{copy.note}</p>
        <div className={styles.groups}>{groups.map(group=><div className={styles.group} key={group.key}>
            <header className={styles.groupHeader}><div><h3>{group.year || (group.kind==='official-past-paper'?copy.undated:copy.sample)}</h3>{group.session && <span>{group.session}</span>}</div><span>{group.rows.length} {copy.resources}</span></header>
            <div className={styles.list}>{group.rows.map(row=><article className={styles.card} key={row.id}>
            <div className={styles.meta}><span className={row.kind==='official-past-paper'?styles.past:styles.sample}>{row.kind==='official-past-paper'?copy.past:copy.sample}</span>{row.paperCode && <code>{row.paperCode}</code>}</div>
            <h4>{row.title}</h4><p className={styles.publisher}>{copy.publisher}: {row.publisher}</p>{row.accessNote && <p>{row.accessNote}</p>}
            {!(row.unitKeys?.length || row.unitKey) && <small>{copy.scope}</small>}
            <footer><a href={officialResourceURL(row.url)} aria-label={`${copy.paper}: ${row.title}`} target="_blank" rel="noopener noreferrer">{copy.paper}<ProductIcon name="arrowRight" size={16}/></a>{officialResourceURL(row.markSchemeUrl) ? <a className={styles.secondary} href={officialResourceURL(row.markSchemeUrl)} aria-label={`${row.qualification==='ielts'?copy.sampleAnswers:copy.scheme}: ${row.title}`} target="_blank" rel="noopener noreferrer">{row.qualification==='ielts'?copy.sampleAnswers:copy.scheme}</a> : <span className={styles.unavailable}>{copy.missingScheme}</span>}</footer>
        </article>)}</div></div>)}</div>
        {!filtered.length && <div className={styles.empty}><p>{copy.empty}</p>{!active && <button className="btn btn-outline" type="button" onClick={reset}>{copy.reset}</button>}</div>}
    </section>;
}
