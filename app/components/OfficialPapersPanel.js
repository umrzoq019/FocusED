'use client';
import { useState } from 'react';
import { officialPaperCatalog } from '../../content/official-paper-catalog.mjs';
import { officialResourceURL, papersForScope } from '../lib/official-papers.mjs';
import { ProductIcon } from './AppIcons';
import styles from './official-papers.module.css';

export const paperCopy = {
    en: { title:'Official papers and samples', intro:'Use original FocusED topic practice to learn a method, then try an official paper under exam conditions.', all:'All resources', past:'Past papers', sample:'Official samples', year:'Year', allYears:'All years', paper:'Open official paper', scheme:'Mark scheme / answers', publisher:'Publisher', empty:'No official resources match these filters.', reset:'Clear filters', scope:'Paper-wide resource', note:'Papers open on the publisher’s website. Official samples and real past papers are labelled separately; follow the publisher’s use terms.', resources:'resources' },
    uz: { title:'Rasmiy imtihonlar va namunalar', intro:'Avval FocusED mavzuli mashqlarida usulni o‘rganing, so‘ng rasmiy ishni imtihon sharoitida bajaring.', all:'Barcha manbalar', past:'Oldingi imtihonlar', sample:'Rasmiy namunalar', year:'Yil', allYears:'Barcha yillar', paper:'Rasmiy ishni ochish', scheme:'Baholash mezoni / javoblar', publisher:'Nashriyot', empty:'Filtrlarga mos rasmiy manba topilmadi.', reset:'Filtrlarni tozalash', scope:'Butun imtihon ishi', note:'Hujjatlar nashriyot saytida ochiladi. Namunalar va haqiqiy oldingi imtihonlar alohida belgilanadi; foydalanish shartlariga rioya qiling.', resources:'manba' },
    ru: { title:'Официальные работы и образцы', intro:'Освойте метод на тематических заданиях FocusED, затем выполните официальную работу в условиях экзамена.', all:'Все материалы', past:'Прошлые экзамены', sample:'Официальные образцы', year:'Год', allYears:'Все годы', paper:'Открыть официальную работу', scheme:'Критерии / ответы', publisher:'Издатель', empty:'Нет официальных материалов по этим фильтрам.', reset:'Сбросить фильтры', scope:'Работа целиком', note:'Работы открываются на сайте издателя. Образцы и реальные прошлые экзамены отмечены отдельно; соблюдайте условия использования.', resources:'материалов' },
    ko: { title:'공식 기출 및 샘플', intro:'FocusED 주제별 문제로 풀이법을 익힌 다음 실제 시험 조건에서 공식 문제를 풀어 보세요.', all:'모든 자료', past:'기출문제', sample:'공식 샘플', year:'연도', allYears:'모든 연도', paper:'공식 문제 열기', scheme:'채점 기준 / 정답', publisher:'발행기관', empty:'필터에 맞는 공식 자료가 없습니다.', reset:'필터 초기화', scope:'전체 시험 자료', note:'자료는 발행기관 웹사이트에서 열립니다. 공식 샘플과 실제 기출문제를 구분하며 기관의 이용 조건을 따라 주세요.', resources:'개 자료' },
    zh: { title:'官方真题与样题', intro:'先用 FocusED 分主题练习掌握方法，再按考试要求完成官方试卷。', all:'所有资料', past:'历年真题', sample:'官方样题', year:'年份', allYears:'所有年份', paper:'打开官方试卷', scheme:'评分标准／答案', publisher:'发布机构', empty:'没有符合筛选条件的官方资料。', reset:'清除筛选', scope:'整份试卷资料', note:'试卷在发布机构网站打开。官方样题与真实历年试卷分别标注，请遵守发布机构的使用条款。', resources:'份资料' },
};
export default function OfficialPapersPanel({ examType, subjectId, unitId, language='en' }) {
    const copy = paperCopy[language] || paperCopy.en;
    const [kind,setKind] = useState('all'), [year,setYear] = useState('');
    const papers = papersForScope(officialPaperCatalog,{examType,subjectId,unitId});
    const years = [...new Set(papers.map(row=>row.year).filter(value=>Number.isInteger(value)))].sort((a,b)=>b-a);
    const activeYear = years.some(value=>String(value)===year) ? year : '';
    const filtered = papers.filter(row=>(kind==='all' || (kind==='past' ? row.kind==='official-past-paper' : row.kind!=='official-past-paper')) && (!activeYear || String(row.year)===activeYear));
    return <section className={styles.panel} aria-labelledby="official-papers-title">
        <header className={styles.header}><div><span className={styles.icon}><ProductIcon name="document" size={24}/></span><h2 id="official-papers-title">{copy.title}</h2><p>{copy.intro}</p></div><span>{papers.length} {copy.resources}</span></header>
        <div className={styles.filters}><div role="group" aria-label={copy.title}>{[['all',copy.all],['past',copy.past],['sample',copy.sample]].map(([value,label])=><button key={value} type="button" aria-pressed={kind===value} onClick={()=>setKind(value)}>{label}</button>)}</div><label>{copy.year}<select value={activeYear} onChange={event=>setYear(event.target.value)}><option value="">{copy.allYears}</option>{years.map(value=><option key={value} value={value}>{value}</option>)}</select></label></div>
        <p className={styles.note}>{copy.note}</p>
        <div className={styles.list}>{filtered.map(row=><article className={styles.card} key={row.id}>
            <div className={styles.meta}><span className={row.kind==='official-past-paper'?styles.past:styles.sample}>{row.kind==='official-past-paper'?copy.past:copy.sample}</span>{row.year && <span>{row.year}</span>}{row.session && <span>{row.session}</span>}{row.paperCode && <code>{row.paperCode}</code>}</div>
            <h3>{row.title}</h3><p className={styles.publisher}>{copy.publisher}: {row.publisher}</p>{row.accessNote && <p>{row.accessNote}</p>}
            {!(row.unitKeys?.length || row.unitKey) && <small>{copy.scope}</small>}
            <footer><a href={officialResourceURL(row.url)} target="_blank" rel="noopener noreferrer">{copy.paper}<ProductIcon name="arrowRight" size={16}/></a>{officialResourceURL(row.markSchemeUrl) && <a className={styles.secondary} href={officialResourceURL(row.markSchemeUrl)} target="_blank" rel="noopener noreferrer">{copy.scheme}</a>}</footer>
        </article>)}</div>
        {!filtered.length && <div className={styles.empty}><p>{copy.empty}</p><button className="btn btn-outline" onClick={()=>{setKind('all');setYear('');}}>{copy.reset}</button></div>}
    </section>;
}
