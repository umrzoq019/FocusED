'use client';

import Link from 'next/link';
import { useLanguage } from '../contexts/LanguageContext';
import { formatUZS } from '../lib/monetization.mjs';
import { pricingCopy as copy } from '../lib/pricing-copy.mjs';
import styles from './pricing.module.css';

export default function PricingView({ config }) {
  const { language } = useLanguage();
  const text = copy[language] || copy.en;
  const saving = Math.max(0, config.monthly_uzs * 12 - config.annual_uzs);
  const { free, pro, centre } = text.plans;
  const list = items => <ul className={styles.features}>{items.map(item => <li key={item}>{item}</li>)}</ul>;
  return <div className={styles.page}>
    <header className={styles.head}><p className={styles.eyebrow}>{text.eyebrow}</p><h1>{text.title}</h1><p>{text.intro}</p></header>
    <div className={styles.plans}>
      <section className={styles.card} aria-labelledby="plan-free"><p className={styles.tag}>{free.tag}</p><h2 id="plan-free">{free.name}</h2><p className={styles.price}>{free.price}</p>{list(text.free(config))}<Link className={styles.secondary} href={free.href}>{free.cta}</Link></section>
      <section className={[styles.card, styles.featured].join(' ')} aria-labelledby="plan-pro"><p className={styles.tag}>{pro.tag}</p><h2 id="plan-pro">{pro.name}</h2>
        <p className={styles.price}>{formatUZS(config.monthly_uzs)} <small>{text.month}</small></p>
        <p className={styles.yearly}>{formatUZS(config.annual_uzs)} {text.year}{saving > 0 && <> · {text.save(saving)}</>}</p>
        {list(text.pro(config))}<Link className={styles.primary} href={pro.href}>{pro.cta}</Link><p className={styles.note}>{pro.note}</p></section>
      <section className={styles.card} aria-labelledby="plan-centre"><p className={styles.tag}>{centre.tag}</p><h2 id="plan-centre">{centre.name}</h2><p className={styles.price}>{centre.price}</p>{list(text.centre)}<Link className={styles.secondary} href={centre.href}>{centre.cta}</Link></section>
    </div>
    <section className={styles.faq} aria-labelledby="faq-title"><h2 id="faq-title">{text.faqTitle}</h2>{text.faq.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}{question === text.faq[4][0] && <> <Link href="/responsible-ai">→</Link></>}</p></details>)}</section>
  </div>;
}
