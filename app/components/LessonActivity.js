'use client';
import { useId, useState } from 'react';
import styles from './lesson-activity.module.css';

const COPY = {
    en:{title:'Quick check',check:'Check answer',correct:'Correct',incorrect:'Not quite',retry:'Try again',hint:'Choose one answer to check your understanding.'},
    uz:{title:'Tezkor tekshiruv',check:'Javobni tekshirish',correct:'Toʻgʻri',incorrect:'Bu javob toʻgʻri emas',retry:'Qayta urinish',hint:'Bilimingizni tekshirish uchun bitta javobni tanlang.'},
    ru:{title:'Быстрая проверка',check:'Проверить ответ',correct:'Верно',incorrect:'Не совсем',retry:'Попробовать снова',hint:'Выберите один ответ, чтобы проверить понимание.'},
    ko:{title:'빠른 점검',check:'정답 확인',correct:'정답입니다',incorrect:'다시 생각해 보세요',retry:'다시 풀기',hint:'이해도를 확인하려면 답 하나를 선택하세요.'},
    zh:{title:'快速检查',check:'检查答案',correct:'正确',incorrect:'再想一想',retry:'再试一次',hint:'选择一个答案来检查理解。'},
};

export default function LessonActivity({activity, language, Inline}) {
    const copy=COPY[language]||COPY.en, id=useId();
    const [selection,setSelection]=useState(null), [checked,setChecked]=useState(false);
    const correct=checked && selection===activity.correctIndex;
    return <section className={styles.activity} aria-labelledby={`${id}-title`}>
        <h3 id={`${id}-title`} className={styles.title}>{activity.title || copy.title}</h3>
        <p className={styles.hint}>{copy.hint}</p>
        <fieldset className={styles.choices}>
            <legend><Inline text={activity.question}/></legend>
            {activity.options.map((option,index)=><label key={index} className={styles.option} data-selected={selection===index}>
                <input type="radio" name={`${id}-answer`} value={index} checked={selection===index} disabled={checked} onChange={()=>setSelection(index)}/>
                <span><Inline text={option}/></span>
            </label>)}
        </fieldset>
        {!checked?<button type="button" className={styles.button} disabled={selection===null} onClick={()=>setChecked(true)}>{copy.check}</button>:<>
            <div className={styles.feedback} data-correct={correct} role="status"><strong>{correct?copy.correct:copy.incorrect}</strong><p><Inline text={activity.explanation}/></p></div>
            <button type="button" className={styles.retry} onClick={()=>{setSelection(null);setChecked(false);}}>{copy.retry}</button>
        </>}
    </section>;
}
