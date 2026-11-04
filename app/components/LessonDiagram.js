import styles from './lesson-diagram.module.css';
import { logicCircuitLayout } from '../lib/lesson-diagrams.mjs';
import IeltsTaskOneChart from './IeltsTaskOneChart';
import LogicCircuitExplorer from './LogicCircuitExplorer';

function LogicCircuit({ diagram, language }) {
    const {positions,width,height} = logicCircuitLayout(diagram);
    const output = positions.get(diagram.output);
    return <>
        <div className={styles.circuitScroll} tabIndex={0} role="region" aria-label={`${diagram.title}: circuit diagram`}>
            <svg className={styles.circuit} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={diagram.title} style={{minWidth:width}}>
                <title>{diagram.title}</title>
                <g className={styles.wires} fill="none" stroke="currentColor" strokeWidth="1.6">
                    {diagram.gates.flatMap(gate => gate.sources.map((source,index) => {
                        const start = positions.get(source), end = positions.get(gate.id);
                        const x1 = start.x+(diagram.inputs.includes(source)?23:40), x2 = end.x-(gate.kind==='NOT'?22:['OR','NOR','XOR'].includes(gate.kind)?19:26), y2 = end.y+(gate.kind==='NOT'?0:index===0?-10:10);
                        const middle = x1+(x2-x1)*.5;
                        return <path key={`${gate.id}:${index}`} d={`M${x1} ${start.y}H${middle}V${y2}H${x2}`}/>;
                    }))}
                    <path d={`M${output.x+40} ${output.y}H${width-55}`}/>
                </g>
                {diagram.inputs.map(input => { const point=positions.get(input); return <text key={input} x={point.x} y={point.y+5} textAnchor="middle">{input}</text>; })}
                {diagram.gates.map(gate => {
                    const point=positions.get(gate.id), or=['OR','NOR','XOR'].includes(gate.kind), inverted=['NAND','NOR','NOT'].includes(gate.kind);
                    return <g key={gate.id} transform={`translate(${point.x} ${point.y})`}>
                        <text className={styles.gateLabel} x="0" y="-34" textAnchor="middle">{gate.id}</text>
                        <path className={styles.gate} d={gate.kind==='NOT'?'M-22 -22L22 0L-22 22Z':or?'M-26 -22Q-5 0-26 22Q8 25 28 0Q8-25-26-22Z':'M-26 -22H-2A22 22 0 0 1-2 22H-26Z'}/>
                        {gate.kind==='XOR' && <path className={styles.gateCurve} d="M-33 -22Q-12 0-33 22"/>}
                        {inverted ? <><path className={styles.gateCurve} d={`M${or?28:gate.kind==='NOT'?22:20} 0H${or?29:25}`}/><circle className={styles.gate} cx={or?33:29} cy="0" r="4"/><path className={styles.gateCurve} d={`M${or?37:33} 0H40`}/></> : <path className={styles.gateCurve} d={`M${or?28:20} 0H40`}/>}
                        <text className={styles.gateLabel} x="0" y="44" textAnchor="middle">{gate.kind}</text>
                    </g>;
                })}
                <text x={width-35} y={output.y+5} textAnchor="middle">Y</text>
            </svg>
        </div>
        <LogicCircuitExplorer key={JSON.stringify(diagram)} diagram={diagram} language={language}/>
        <details className={styles.connections}><summary>Connections and output</summary><ul>{diagram.gates.map(gate => <li key={gate.id}><code>{gate.id} = {gate.kind}({gate.sources.join(', ')})</code></li>)}</ul><p>Output: <code>Y = {diagram.output}</code>. Follow the wires from each input to the output; the small output circle means inversion.</p></details>
    </>;
}

/** Normal React text nodes keep even adversarial figure labels inert. */
export default function LessonDiagram({ diagram, language }) {
    if (!diagram) return null;
    return <figure className={styles.figure} aria-label={diagram.title}>
        <figcaption className={styles.title}>{diagram.title}</figcaption>
        {diagram.type === 'data-chart' ? <IeltsTaskOneChart diagram={diagram}/> : diagram.type === 'logic' ? <LogicCircuit diagram={diagram} language={language}/> : diagram.type === 'flow' ? <ol className={styles.flow} data-horizontal={diagram.steps.length <= 4} style={{ '--steps': diagram.steps.length }}>
            {diagram.steps.map((step, index) => <li key={index}><div className={styles.step}><span className={styles.number} aria-hidden="true">{index + 1}</span><strong>{step.label}</strong>{step.detail && <p>{step.detail}</p>}</div>{index < diagram.steps.length - 1 && <svg className={styles.arrow} viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>}</li>)}
        </ol> : <div className={styles.groups}>{diagram.groups.map((group, index) => <div className={styles.bitGroup} key={index}><strong>{group.label}</strong><div className={styles.bits} role="img" aria-label={`${group.label}: ${group.bits.split('').join(' ')}`}>{[...group.bits].map((bit, position) => <span key={position} data-value={bit} aria-hidden="true">{bit}</span>)}</div><code>{group.bits}</code></div>)}</div>}
        {diagram.caption && <p className={styles.caption}>{diagram.caption}</p>}
    </figure>;
}
