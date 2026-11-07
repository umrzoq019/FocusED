'use client';
import { useEffect, useRef } from 'react';
import StudyMath from './StudyMath';
import styles from './sat-module.module.css';

const formulas = [
    ['Circle', '$A=\\pi r^2$', '$C=2\\pi r$'],
    ['Rectangle', '$A=lw$'],
    ['Triangle', '$A=\\frac{1}{2}bh$'],
    ['Right triangle', '$a^2+b^2=c^2$'],
    ['Rectangular prism', '$V=lwh$'],
    ['Cylinder', '$V=\\pi r^2h$'],
    ['Sphere', '$V=\\frac{4}{3}\\pi r^3$'],
    ['Cone', '$V=\\frac{1}{3}\\pi r^2h$'],
    ['Pyramid', '$V=\\frac{1}{3}lwh$'],
];
export default function SatReferenceSheet({ onClose }) {
    const heading=useRef(null);
    useEffect(()=>{heading.current?.focus();},[]);
    return <div className={styles.overlay} onKeyDown={event=>{if(event.key==='Escape'){event.stopPropagation();onClose();}}}>
        <section className={styles.referenceSheet} role="dialog" aria-modal="true" aria-labelledby="sat-reference-title">
            <header><h2 id="sat-reference-title" ref={heading} tabIndex={-1}>Math reference sheet</h2><button type="button" className={styles.button} onClick={onClose} aria-label="Close reference sheet">×</button></header>
            <div className={styles.formulas}>{formulas.map(([name,...equations])=><div key={name}><h3>{name}</h3>{equations.map(equation=><p key={equation}><StudyMath text={equation}/></p>)}</div>)}</div>
            <div className={styles.specialTriangles}>
                <div><h3>30°–60°–90° triangle</h3><svg viewBox="0 0 180 110" role="img" aria-label="Right triangle: side opposite30degrees x, adjacent side x square root3, hypotenuse2x"><path d="M28 90H156L28 16Z" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M28 79H39V90" fill="none" stroke="currentColor"/><text x="8" y="58">x</text><text x="75" y="107">x√3</text><text x="94" y="48">2x</text><text x="111" y="84" fontSize="12">30°</text><text x="36" y="43" fontSize="12">60°</text></svg></div>
                <div><h3>45°–45°–90° triangle</h3><svg viewBox="0 0 180 110" role="img" aria-label="Right triangle: both legs x, hypotenuse x square root2"><path d="M45 90H135L45 0Z" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M45 79H56V90" fill="none" stroke="currentColor"/><text x="23" y="51">x</text><text x="87" y="107">x</text><text x="104" y="40">x√2</text><text x="101" y="83" fontSize="12">45°</text><text x="52" y="27" fontSize="12">45°</text></svg></div>
            </div>
            <p className={styles.referenceNote}>A circle has 360° or 2π radians. The angles in a triangle sum to 180°. Diagrams above illustrate the relationships; they are not drawn to scale.</p>
        </section>
    </div>;
}
