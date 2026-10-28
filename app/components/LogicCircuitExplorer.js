'use client';
import { useId, useState } from 'react';
import { evaluateLogicCircuit, logicTruthTable } from '../lib/logic-circuit.mjs';
import styles from './logic-circuit-explorer.module.css';

const COPY = {
 en:{title:'Explore this circuit',hint:'Switch an input between 0 and 1. Follow how each gate changes the output.',input:'Input',gate:'Gate',output:'Output',values:'Gate values',table:'Show truth table',tableLabel:'Truth table',current:'Current output',session:'Input choices reset when you leave this diagram.'},
 uz:{title:'Sxemani sinab ko‘ring',hint:'Kirishni 0 va 1 o‘rtasida o‘zgartiring. Har bir element chiqishni qanday o‘zgartirishini kuzating.',input:'Kirish',gate:'Element',output:'Chiqish',values:'Element qiymatlari',table:'Haqiqat jadvalini ko‘rsatish',tableLabel:'Haqiqat jadvali',current:'Joriy chiqish',session:'Sxemadan chiqsangiz, kirish qiymatlari tiklanadi.'},
 ru:{title:'Исследуйте схему',hint:'Переключайте входы между 0 и 1. Следите за изменением выхода каждого элемента.',input:'Вход',gate:'Элемент',output:'Выход',values:'Значения элементов',table:'Показать таблицу истинности',tableLabel:'Таблица истинности',current:'Текущий выход',session:'При выходе из схемы значения входов сбрасываются.'},
 ko:{title:'회로 살펴보기',hint:'입력을 0과 1 사이에서 바꾸고 각 게이트의 출력 변화를 살펴보세요.',input:'입력',gate:'게이트',output:'출력',values:'게이트 값',table:'진리표 보기',tableLabel:'진리표',current:'현재 출력',session:'이 그림을 벗어나면 입력값이 초기화됩니다.'},
 zh:{title:'探索电路',hint:'将输入切换为 0 或 1，观察各逻辑门的输出变化。',input:'输入',gate:'逻辑门',output:'输出',values:'逻辑门的值',table:'显示真值表',tableLabel:'真值表',current:'当前输出',session:'离开此图时，输入选择将重置。'},
};

export default function LogicCircuitExplorer({diagram, language='en'}) {
    const copy = COPY[language] || COPY.en, id = useId();
    const [bits, setBits] = useState(() => Object.fromEntries(diagram.inputs.map(input => [input, 0])));
    const values = evaluateLogicCircuit(diagram, bits), rows = logicTruthTable(diagram);
    return <section className={styles.explorer} aria-labelledby={`${id}-title`}>
        <h3 id={`${id}-title`}>{copy.title}</h3><p>{copy.hint}</p>
        <div className={styles.inputs} role="group" aria-label={copy.input}>
            {diagram.inputs.map(input => <button type="button" key={input} className={styles.toggle} aria-pressed={bits[input] === 1} aria-label={`${copy.input} ${input}`} onClick={() => setBits(previous => ({...previous, [input]: 1 - previous[input]}))}><span>{input}</span><strong>{bits[input]}</strong></button>)}
        </div>
        <p className={styles.result} role="status" aria-atomic="true">{copy.current}: <strong>Y = {values[diagram.output]}</strong></p>
        <div className={styles.tableWrap}><table className={styles.table}><caption>{copy.values}</caption><thead><tr><th scope="col">{copy.gate}</th><th scope="col">{copy.output}</th></tr></thead><tbody>{diagram.gates.map(gate => <tr key={gate.id}><th scope="row">{gate.id} ({gate.kind})</th><td>{values[gate.id]}</td></tr>)}</tbody></table></div>
        <details className={styles.details}><summary>{copy.table}</summary><div className={styles.tableWrap}><table className={styles.table}><caption>{copy.tableLabel}</caption><thead><tr>{diagram.inputs.map(input => <th scope="col" key={input}>{input}</th>)}<th scope="col">Y</th></tr></thead><tbody>{rows.map((row,index) => <tr key={index}>{diagram.inputs.map(input => <td key={input}>{row.inputs[input]}</td>)}<td>{row.output}</td></tr>)}</tbody></table></div></details>
        <p className={styles.note}>{copy.session}</p>
    </section>;
}
