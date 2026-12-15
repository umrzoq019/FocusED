'use client';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { lessonInlineSegments, lessonSelfChecks, lessonWorkedExamples, lessonRecallCards, lessonGuidedSections, lessonVisualSuggestions, parseLessonContent, withoutRepeatedTitle } from '../lib/lesson-reading.mjs';
import { ProductIcon } from './AppIcons';
import StudyMath, { Formula } from './StudyMath';
import LessonDiagram from './LessonDiagram';
import LessonActivity from './LessonActivity';
import LessonVisual from './LessonVisual';
import styles from './lesson-reader.module.css';

const COPY = {
 en: {reader:'Lesson reader',minute:'min read',estimate:'Estimated reading time',contents:'In this lesson',sections:'sections',larger:'Larger text',answer:'Show answer',code:'Code example',table:'Lesson table',information:'Course information',read:'Read lesson',examples:'Examples & models',recall:'Recall & practice',study:'Study tools',guide:'Read the explanation. Rebuild an example. Try the checks without looking.',exampleHint:'Work through each example on paper. Cover the solution and explain why each step is valid.',recallHint:'Answer from memory, compare with the explanation, then choose what to revisit.',session:'Your working stays in this lesson session. Self-review is not an exam score.',question:'Check',working:'Your answer or working',placeholder:'Write your reasoning before opening the answer…',compare:'Compare with answer',understood:'Understood',revisit:'Revisit',reviewed:'reviewed',previous:'Previous check',next:'Next check',reset:'Reset this check',notYet:'Not reviewed',emptyRecall:'This lesson has no separate answered checks yet. Use its study tasks and worked examples.',emptyExamples:'This lesson has no separately labelled worked examples.',readAgain:'Return to lesson',writeFirst:'Try the question before opening the explanation.'},
 uz: {reader:'Dars matni',minute:'daq. oʻqish',estimate:'Taxminiy oʻqish vaqti',contents:'Ushbu darsda',sections:'boʻlim',larger:'Yirikroq matn',answer:'Javobni koʻrsatish',code:'Kod namunasi',table:'Dars jadvali',information:'Kurs maʼlumotlari',read:'Darsni oʻqish',examples:'Misollar va namunalar',recall:'Eslash va mashq',study:'Oʻrganish vositalari',guide:'Izohni oʻqing. Misolni qayta yeching. Javobga qaramay tekshiring.',exampleHint:'Har bir misolni qogʻozda yeching. Yechimni yoping va har bir qadam sababini tushuntiring.',recallHint:'Xotiradan javob bering, izoh bilan solishtiring va takrorlanadigan qismlarni belgilang.',session:'Yozuvlaringiz ushbu dars seansida saqlanadi. Oʻzini tekshirish imtihon bahosi emas.',question:'Tekshiruv',working:'Javobingiz yoki yechimingiz',placeholder:'Javobni ochishdan oldin fikringizni yozing…',compare:'Javob bilan solishtirish',understood:'Tushundim',revisit:'Takrorlash',reviewed:'tekshirildi',previous:'Oldingi savol',next:'Keyingi savol',reset:'Ushbu javobni tozalash',notYet:'Tekshirilmagan',emptyRecall:'Bu darsda alohida javobli savollar hali yoʻq. Dars mashqlari va misollaridan foydalaning.',emptyExamples:'Bu darsda alohida belgilangan misollar yoʻq.',readAgain:'Darsga qaytish',writeFirst:'Izohni ochishdan oldin savolni yechib koʻring.'},
 ru: {reader:'Текст урока',minute:'мин чтения',estimate:'Примерное время чтения',contents:'В этом уроке',sections:'разделов',larger:'Крупнее текст',answer:'Показать ответ',code:'Пример кода',table:'Таблица урока',information:'Информация о курсе',read:'Читать урок',examples:'Примеры и образцы',recall:'Вспомнить и решить',study:'Инструменты обучения',guide:'Прочитайте объяснение. Восстановите пример. Решите задания без подсказок.',exampleHint:'Решите каждый пример на бумаге. Закройте решение и объясните каждый шаг.',recallHint:'Ответьте по памяти, сравните с объяснением и отметьте материал для повторения.',session:'Ваши записи остаются в текущем сеансе урока. Самопроверка не является оценкой экзамена.',question:'Проверка',working:'Ваш ответ или решение',placeholder:'Запишите рассуждение до открытия ответа…',compare:'Сравнить с ответом',understood:'Понятно',revisit:'Повторить',reviewed:'проверено',previous:'Предыдущий вопрос',next:'Следующий вопрос',reset:'Очистить этот ответ',notYet:'Не проверено',emptyRecall:'В этом уроке пока нет отдельных заданий с ответами. Используйте учебные задания и примеры.',emptyExamples:'В этом уроке нет отдельно обозначенных примеров.',readAgain:'Вернуться к уроку',writeFirst:'Попробуйте решить вопрос перед открытием объяснения.'},
 ko: {reader:'수업 읽기',minute:'분 읽기',estimate:'예상 읽기 시간',contents:'이 수업의 내용',sections:'개 섹션',larger:'큰 글씨',answer:'정답 보기',code:'코드 예제',table:'수업 표',information:'강좌 정보',read:'수업 읽기',examples:'예제 및 모범 답안',recall:'회상 및 연습',study:'학습 도구',guide:'설명을 읽고, 예제를 다시 풀고, 답을 보지 않고 확인해 보세요.',exampleHint:'각 예제를 종이에 풀어 보세요. 풀이를 가리고 각 단계의 이유를 설명하세요.',recallHint:'기억을 바탕으로 답한 뒤 설명과 비교하고 복습할 내용을 선택하세요.',session:'작성 내용은 현재 수업 세션에만 남습니다. 자기 점검은 시험 점수가 아닙니다.',question:'점검',working:'답안 또는 풀이',placeholder:'답을 열기 전에 풀이를 작성하세요…',compare:'답과 비교하기',understood:'이해함',revisit:'복습하기',reviewed:'개 점검함',previous:'이전 질문',next:'다음 질문',reset:'이 답안 초기화',notYet:'점검 전',emptyRecall:'이 수업에는 별도의 답안 포함 점검 문제가 없습니다. 학습 과제와 예제를 활용하세요.',emptyExamples:'이 수업에는 별도로 표시된 풀이 예제가 없습니다.',readAgain:'수업으로 돌아가기',writeFirst:'설명을 열기 전에 먼저 풀어 보세요.'},
 zh: {reader:'课程阅读',minute:'分钟阅读',estimate:'预计阅读时间',contents:'本课内容',sections:'个章节',larger:'放大文字',answer:'显示答案',code:'代码示例',table:'课程表格',information:'课程信息',read:'阅读课程',examples:'例题与范文',recall:'回忆与练习',study:'学习工具',guide:'阅读讲解，独立重做例题，再不看答案完成检查。',exampleHint:'在纸上完成每道例题。遮住解答，解释每一步的依据。',recallHint:'凭记忆作答，与讲解对照，再选择需要复习的内容。',session:'作答仅保留在当前课程会话中。自我检查不是考试成绩。',question:'检查',working:'你的答案或解题过程',placeholder:'打开答案前，先写出你的思路…',compare:'对照答案',understood:'已理解',revisit:'需复习',reviewed:'已检查',previous:'上一题',next:'下一题',reset:'清除此题作答',notYet:'未检查',emptyRecall:'本课尚无单独附答案的检查题，请使用学习任务和例题。',emptyExamples:'本课没有单独标注的例题。',readAgain:'返回课程',writeFirst:'打开讲解前，请先尝试作答。'},
};
export { COPY as LESSON_READER_COPY };
const GUIDED_COPY = {
 en:{mode:'Guided',full:'Full lesson',hint:'Study one part at a time, including the lesson’s diagrams and checks.',part:'Part',of:'of',previous:'Previous part',next:'Next part',region:'Guided lesson',choose:'Jump to a part',continued:'continued'},
 uz:{mode:'Bosqichma-bosqich',full:'Toʻliq dars',hint:'Darsning diagramma va tekshiruvlarini ham bir qismdan oʻrganing.',part:'Qism',of:'dan',previous:'Oldingi qism',next:'Keyingi qism',region:'Bosqichli dars',choose:'Qismni tanlang',continued:'davomi'},
 ru:{mode:'По шагам',full:'Полный урок',hint:'Изучайте материал по одной части, включая схемы и задания.',part:'Часть',of:'из',previous:'Предыдущая часть',next:'Следующая часть',region:'Пошаговый урок',choose:'Перейти к части',continued:'продолжение'},
 ko:{mode:'단계별 학습',full:'전체 수업',hint:'그림과 확인 문제를 포함하여 한 번에 한 부분씩 공부하세요.',part:'부분',of:'/',previous:'이전 부분',next:'다음 부분',region:'단계별 수업',choose:'부분 선택',continued:'계속'},
 zh:{mode:'分步学习',full:'完整课程',hint:'每次学习一部分，包括课程中的图表和检查题。',part:'第',of:'部分，共',previous:'上一部分',next:'下一部分',region:'分步课程',choose:'跳转到部分',continued:'续'},
};
export { GUIDED_COPY as LESSON_GUIDED_COPY };
const VISUAL_COPY={
 en:{mode:'Visual explanation',hint:'Change a control, predict the effect and connect the visual to the lesson. The full original text remains available.',supplement:'Supplementary models',supplementHint:'These original examples illustrate this topic; they do not replace the lesson’s own examples.'},
 uz:{mode:'Vizual tushuntirish',hint:'Boshqaruvni o‘zgartiring, natijani taxmin qiling va rasmni dars bilan bog‘lang. Asl dars matni to‘liq saqlanadi.',supplement:'Qo‘shimcha modellar',supplementHint:'Bu original misollar mavzuni ko‘rsatadi; ular darsning o‘z misollarini almashtirmaydi.'},
 ru:{mode:'Наглядное объяснение',hint:'Изменяйте параметры, предсказывайте результат и связывайте схему с уроком. Полный исходный текст остаётся доступным.',supplement:'Дополнительные модели',supplementHint:'Эти авторские примеры иллюстрируют тему, сохраняя все примеры самого урока.'},
 ko:{mode:'시각적 설명',hint:'값을 바꾸고 결과를 예상하며 그림과 수업을 연결하세요. 전체 원문은 그대로 볼 수 있습니다.',supplement:'추가 모델',supplementHint:'이 자체 제작 예시는 주제를 설명하며 수업의 원래 예시를 대체하지 않습니다.'},
 zh:{mode:'直观讲解',hint:'调整参数，预测结果，并将图示与课程联系起来。完整原文始终可用。',supplement:'补充模型',supplementHint:'这些原创例子用于说明本主题，不替代课程本身的例题。'},
};

function Inline({text}) {
 return lessonInlineSegments(text).map((segment,index)=>{
  if(segment.type==='strong')return <strong key={index}><StudyMath text={segment.text}/></strong>;
  if(segment.type==='code')return <code className={styles.inlineCode} key={index}>{segment.text}</code>;
  if(segment.type==='link')return <a href={segment.href} target="_blank" rel="noopener noreferrer" key={index}>{segment.text} ↗</a>;
  return <StudyMath key={index} text={segment.text}/>;
 });
}
function CheckContent({text,copy}) {
 const checks=lessonSelfChecks(text);
 if(!checks)return <p className={styles.paragraph}><Inline text={text}/></p>;
 return <ol className={styles.checks}>{checks.map(check=><li key={check.marker}><p className={styles.paragraph}><strong>{check.marker}</strong> <Inline text={check.question}/></p><details className={styles.answerReveal}><summary>{copy.answer}</summary><p className={styles.paragraph}><Inline text={check.answer}/></p></details></li>)}</ol>;
}
function LessonBlock({block,copy,prefix,language,sessionKey}) {
  const index=block.sourceStart, target=block.anchor?{id:prefix+'-'+block.anchor,tabIndex:-1}:{};
  if(block.type==='metadata')return <details className={styles.metadata} key={index}><summary>{copy.information}</summary><p><Inline text={block.text}/></p></details>;
  if(block.type==='heading') {const Heading='h'+block.level;return <Heading key={index} {...target} className={[styles.heading,block.kind&&styles[block.kind+'Heading']].filter(Boolean).join(' ')}>{block.kind&&<ProductIcon name={block.kind==='warning'?'warning':block.kind==='check'?'checkCircle':block.kind==='example'?'edit':'book'} size={21}/>}<Inline text={block.text}/></Heading>;}
  if(block.type==='callout'&&block.practiceAnswer)return <details key={index} className={styles.answerReveal}><summary>{copy.answer}</summary><p className={styles.paragraph}><Inline text={block.text}/></p></details>;
  if(block.type==='callout')return <section key={index} className={[styles.callout,block.kind&&styles[block.kind]].filter(Boolean).join(' ')} aria-labelledby={prefix+'-callout-'+index}><h3 id={prefix+'-callout-'+index} className={styles.calloutTitle}><ProductIcon name={block.kind==='warning'?'warning':block.kind==='check'||block.kind==='answer'?'checkCircle':'edit'} size={18}/><span {...target}><Inline text={block.label}/></span></h3>{block.kind==='check'?<CheckContent text={block.text} copy={copy}/>:<p className={styles.paragraph}><Inline text={block.text}/></p>}</section>;
  if(block.type==='code')return <div className={styles.codeBlock} key={index}><div className={styles.codeLabel}>{block.language||copy.code}</div><pre tabIndex={0} aria-label={copy.code}><code>{block.text}</code></pre></div>;
  if(block.type==='diagram')return <LessonDiagram key={sessionKey+'-'+index+'-'+block.raw} diagram={block.diagram} language={language}/>;
  if(block.type==='activity')return <LessonActivity key={sessionKey+'-'+index+'-'+block.raw} activity={block.activity} language={language} Inline={Inline}/>;
  if(block.type==='visual')return <LessonVisual key={sessionKey+'-'+index+'-'+block.raw} visual={block.visual} language={language}/>;
  if(block.type==='math')return <Formula key={index} text={block.text} raw={block.raw} display/>;
  if(block.type==='list') {const List=block.ordered?'ol':'ul';return <List key={index} className={styles.list} start={block.start}>{block.items.map((item,itemIndex)=><li key={itemIndex} value={block.ordered?Number.parseInt(item.marker,10):undefined} className={item.indent?styles.indentedItem:undefined}><Inline text={item.text}/></li>)}</List>;}
  if(block.type==='table')return <div className={styles.tableWrap} tabIndex={0} role="region" aria-label={copy.table} key={index}><table><thead><tr>{block.headers.map((cell,cellIndex)=><th scope="col" key={cellIndex}><Inline text={cell}/></th>)}</tr></thead><tbody>{block.rows.map((row,rowIndex)=><tr key={rowIndex}>{row.map((cell,cellIndex)=><td key={cellIndex}><Inline text={cell}/></td>)}</tr>)}</tbody></table></div>;
  return <p className={styles.paragraph} key={index}><Inline text={block.text}/></p>;
}
function Blocks({blocks,visualOnly=false,...props}) {
 return blocks.map(block=><div key={block.sourceStart} className={styles.lessonBlock} hidden={visualOnly&&!['diagram','visual'].includes(block.type)}><LessonBlock block={block} {...props}/></div>);
}

/** Content stays original. Recall is deliberately self-review, not grading. */
export default function LessonReader({content,title,className='',sessionKey=''}) {
 const {language}=useLanguage(),copy=COPY[language]||COPY.en;
 const document=useMemo(()=>withoutRepeatedTitle(parseLessonContent(content),title),[content,title]);
 const visualCopy=VISUAL_COPY[language]||VISUAL_COPY.en;
 const supplementaryVisuals=useMemo(()=>lessonVisualSuggestions(document,title),[document,title]);
 const visualCount=document.blocks.filter(block=>['diagram','visual'].includes(block.type)).length+supplementaryVisuals.length;
 const examples=useMemo(()=>lessonWorkedExamples(document),[document]),cards=useMemo(()=>lessonRecallCards(document),[document]);
 const guidedSections=useMemo(()=>lessonGuidedSections(document),[document]),guidedCopy=GUIDED_COPY[language]||GUIDED_COPY.en;
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,''),prefix='lesson-'+id;
 // Start with every authored section visible. Guided reading remains optional.
 const defaultView='read';
 const [larger,setLarger]=useState(false),[selectedView,setView]=useState(defaultView),[position,setPosition]=useState(0);
 const [review,setReview]=useState({content,sessionKey,entries:{}});
 const [guided,setGuided]=useState({content,sessionKey,index:0,visited:[0],fullRead:defaultView==='read'});
 const guidedHeading=useRef(null),focusGuidedHeading=useRef(false);
 const activeSession=useRef({content,sessionKey});activeSession.current={content,sessionKey};
 const current=review.content===content&&review.sessionKey===sessionKey;
 const view=current?selectedView:defaultView;
 const currentGuided=guided.content===content&&guided.sessionKey===sessionKey;
 const guidedIndex=currentGuided?Math.min(guided.index,Math.max(0,guidedSections.length-1)):0;
 const visitedParts=currentGuided?guided.visited:[0],mountAllParts=view==='read'||view==='visual'||currentGuided&&guided.fullRead;
 const partLabels=useMemo(()=>{
  let heading='';
  return guidedSections.map((blocks,index)=>{
   const own=blocks.find(block=>block.type==='heading'||block.type==='callout');
   if(own)heading=own.label||own.text;
   const label=own?heading:heading?`${heading} (${guidedCopy.continued})`:title||copy.reader;
   return `${index+1}. ${label}`;
  });
 },[guidedSections,guidedCopy.continued,title,copy.reader]);
 const entries=current?review.entries:{}, index=current?Math.min(position,Math.max(0,cards.length-1)):0;
 const card=cards[index],entry=card?entries[card.key]||{}:{};
 useEffect(()=>{try{setLarger(localStorage.getItem('focused-lesson-large-text')==='1');}catch{}},[]);
 useEffect(()=>{focusGuidedHeading.current=false;setView(defaultView);setPosition(0);setReview({content,sessionKey,entries:{}});setGuided({content,sessionKey,index:0,visited:[0],fullRead:defaultView==='read'});},[content,sessionKey,defaultView]);
 useEffect(()=>{
  if(!focusGuidedHeading.current||view!=='guided')return;
  focusGuidedHeading.current=false;
  guidedHeading.current?.focus({preventScroll:true});
  guidedHeading.current?.scrollIntoView({block:'start',behavior:'auto'});
 },[guidedIndex,view,content,sessionKey]);
 const update=patch=>{if(!card||activeSession.current.content!==content||activeSession.current.sessionKey!==sessionKey)return;setReview(previous=>({content,sessionKey,entries:{...(previous.content===content&&previous.sessionKey===sessionKey?previous.entries:{}),[card.key]:{...entry,...patch}}}));};
 const toggleText=()=>setLarger(value=>{const next=!value;try{localStorage.setItem('focused-lesson-large-text',next?'1':'0');}catch{}return next;});
 const jump=(event,anchor)=>{if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;globalThis.document.getElementById(prefix+'-'+anchor)?.focus({preventScroll:true});};
 const changeView=value=>{
  if(activeSession.current.content!==content||activeSession.current.sessionKey!==sessionKey)return;
  setView(value);
  if(value==='read')setGuided(previous=>({...previous,content,sessionKey,fullRead:true}));
 };
 const showGuidedPart=(next,focus=false)=>{
  if(activeSession.current.content!==content||activeSession.current.sessionKey!==sessionKey||!Number.isInteger(next)||next<0||next>=guidedSections.length||next===guidedIndex)return;
  focusGuidedHeading.current=focus;
  setGuided(previous=>{
   const valid=previous.content===content&&previous.sessionKey===sessionKey;
   const visited=valid?previous.visited:[0];
   return {content,sessionKey,index:next,visited:visited.includes(next)?visited:[...visited,next],fullRead:valid&&previous.fullRead};
  });
 };
 if(!document.wordCount)return null;
 return <article className={[styles.reader,larger&&styles.larger,className].filter(Boolean).join(' ')} aria-label={title||copy.reader}>
  <div className={styles.toolbar}><span className={styles.readTime} title={copy.estimate}><ProductIcon name="clock" size={16}/>{document.readingMinutes} {copy.minute}</span><button type="button" className={styles.textControl} aria-pressed={larger} onClick={toggleText}><span aria-hidden="true">Aa</span>{copy.larger}</button></div>
  <div className={styles.studyModes} role="group" aria-label={copy.study}>{[
   ...(guidedSections.length>1?[['guided','book',guidedCopy.mode,null]]:[]),
   ['read','book',guidedCopy.full,null],
   ...(visualCount?[['visual','eye',visualCopy.mode,visualCount]]:[]),
   ...(examples.length?[['examples','edit',copy.examples,examples.length]]:[]),
   ...(cards.length?[['recall','checkCircle',copy.recall,cards.length]]:[]),
  ].map(([key,icon,label,count])=><button key={key} type="button" aria-pressed={view===key} onClick={()=>changeView(key)}><ProductIcon name={icon} size={17}/><span>{label}</span>{count!==null&&<small>{count}</small>}</button>)}</div>
  <p className={styles.studyGuide}>{view==='visual'?visualCopy.hint:view==='read'?copy.guide:view==='guided'?guidedCopy.hint:view==='examples'?copy.exampleHint:copy.recallHint}</p>
  <section className={view==='guided'?styles.guided:undefined} aria-label={view==='visual'?visualCopy.mode:view==='guided'?guidedCopy.region:copy.read} hidden={!['guided','read','visual'].includes(view)}>
   {view==='read'&&document.outline.length>1&&<details className={styles.contents}><summary>{copy.contents}<span>{document.outline.length} {copy.sections}</span></summary><nav aria-label={copy.contents}><ol>{document.outline.map(row=><li key={row.anchor}><a href={'#'+prefix+'-'+row.anchor} onClick={event=>jump(event,row.anchor)}><Inline text={row.label}/></a></li>)}</ol></nav></details>}
   {view==='guided'&&<header className={styles.guidedHeader}>
    <h2 ref={guidedHeading} tabIndex={-1} className={styles.guidedProgress}>{guidedCopy.part} {guidedIndex+1} {guidedCopy.of} {guidedSections.length}</h2>
    <label className={styles.partLabel} htmlFor={prefix+'-part'}>{guidedCopy.choose}</label>
    <select className={styles.partPicker} id={prefix+'-part'} value={guidedIndex} onChange={event=>showGuidedPart(Number(event.target.value))}>{partLabels.map((label,i)=><option key={i} value={i}>{label}</option>)}</select>
    <div className={styles.guidedTrack} aria-hidden="true"><span style={{width:`${(guidedIndex+1)/guidedSections.length*100}%`}}/></div>
   </header>}
   {/* Keep visited parts mounted across modes. Revealing the same original
       exercise must not discard its working or reset an interactive check. */}
   <div key={sessionKey+'|'+content} className={styles.body} data-guided={view==='guided'}>{guidedSections.map((blocks,i)=><div className={styles.lessonPart} key={i} hidden={view==='guided'&&i!==guidedIndex}>{(mountAllParts||visitedParts.includes(i))&&<Blocks blocks={blocks} copy={copy} prefix={prefix} language={language} sessionKey={sessionKey} visualOnly={view==='visual'}/>}</div>)}</div>
   {supplementaryVisuals.length>0&&<section className={styles.supplementaryVisuals} aria-label={visualCopy.supplement} hidden={view!=='visual'}><h2>{visualCopy.supplement}</h2><p>{visualCopy.supplementHint}</p>{supplementaryVisuals.map(visual=><LessonVisual key={sessionKey+'|'+content+'|'+visual.type} visual={visual} language={language}/>)}</section>}
   {view==='guided'&&<div className={styles.guidedActions}><button type="button" className={styles.textControl} disabled={guidedIndex===0} onClick={()=>showGuidedPart(guidedIndex-1,true)}><ProductIcon name="arrowLeft" size={16}/>{guidedCopy.previous}</button><button type="button" className={styles.textControl} disabled={guidedIndex===guidedSections.length-1} onClick={()=>showGuidedPart(guidedIndex+1,true)}>{guidedCopy.next}<ProductIcon name="arrowRight" size={16}/></button></div>}
  </section>
  {view==='examples'&&<div className={`${styles.body} ${styles.exampleCollection}`}>{examples.length?examples.map((example,i)=><div className={styles.exampleCard} key={example.key}><div className={styles.exampleNumber}>{String(i+1).padStart(2,'0')}</div><Blocks key={content} blocks={example.blocks} copy={copy} prefix={prefix+'-examples'} language={language} sessionKey={sessionKey}/></div>):<p>{copy.emptyExamples}</p>}<button type="button" className={styles.textControl} onClick={()=>changeView('read')}><ProductIcon name="arrowLeft" size={16}/>{copy.readAgain}</button></div>}
  {view==='recall'&&<div className={`${styles.body} ${styles.recallBody}`}>
   <p className={styles.sessionNote}><ProductIcon name="info" size={16}/>{copy.session}</p>
   {card?<><div className={styles.recallProgress}><span>{copy.question} {index+1} / {cards.length}</span><span aria-live="polite">{Object.values(entries).filter(row=>row.status).length} / {cards.length} {copy.reviewed}</span></div><div className={styles.questionNav} role="group" aria-label={copy.recall}>{cards.map((row,i)=><button key={row.key} type="button" aria-current={i===index?'step':undefined} aria-label={`${copy.question} ${i+1}: ${entries[row.key]?.status==='understood'?copy.understood:entries[row.key]?.status==='revisit'?copy.revisit:copy.notYet}`} data-review={entries[row.key]?.status||''} onClick={()=>setPosition(i)}>{i+1}{entries[row.key]?.status&&<ProductIcon name={entries[row.key].status==='understood'?'check':'refresh'} size={12}/>}</button>)}</div>
    <section className={styles.recallCard} aria-label={`${copy.question} ${index+1}`}><p className={styles.recallQuestion}><Inline text={card.question}/></p><label className={styles.workingLabel} htmlFor={prefix+'-working'}>{copy.working}</label><textarea id={prefix+'-working'} value={entry.working||''} onChange={event=>update({working:event.target.value,revealed:false,status:null})} placeholder={copy.placeholder} rows={5}/><p className={styles.writeHint}>{copy.writeFirst}</p><button type="button" className={styles.compareButton} aria-expanded={Boolean(entry.revealed)} aria-controls={prefix+'-solution'} onClick={()=>update({revealed:!entry.revealed})}><ProductIcon name="eye" size={18}/>{copy.compare}</button>{entry.revealed&&<div className={styles.recallAnswer} id={prefix+'-solution'}><Inline text={card.answer}/></div>}
    {entry.revealed&&<div className={styles.selfReview}><button type="button" aria-pressed={entry.status==='understood'} onClick={()=>update({status:'understood'})}><ProductIcon name="checkCircle" size={17}/>{copy.understood}</button><button type="button" aria-pressed={entry.status==='revisit'} onClick={()=>update({status:'revisit'})}><ProductIcon name="refresh" size={17}/>{copy.revisit}</button></div>}</section>
    <div className={styles.recallActions}><button type="button" className={styles.textControl} disabled={index===0} onClick={()=>setPosition(value=>value-1)}><ProductIcon name="arrowLeft" size={16}/>{copy.previous}</button><button type="button" className={styles.resetControl} onClick={()=>update({working:'',revealed:false,status:null})}>{copy.reset}</button><button type="button" className={styles.textControl} disabled={index===cards.length-1} onClick={()=>setPosition(value=>value+1)}>{copy.next}<ProductIcon name="arrowRight" size={16}/></button></div></>:<p>{copy.emptyRecall}</p>}
  </div>}
 </article>;
}
