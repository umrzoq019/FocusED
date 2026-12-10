'use client';
import { useLanguage } from '../contexts/LanguageContext';
import { FOCUSED_SOCIAL_LINKS, socialLabels } from '../lib/social-links.mjs';
import styles from './social-links.module.css';

export default function SocialLinks({ place }) {
    const { language } = useLanguage();
    const labels = socialLabels[language] || socialLabels.en;
    return <nav className={styles.links} aria-label={place ? labels[0] + ' · ' + place : labels[0]}>{FOCUSED_SOCIAL_LINKS.map((link, index) => <a key={link.id} href={link.href} target="_blank" rel="noopener noreferrer">{labels[index + 1]}<span aria-hidden="true">↗</span></a>)}</nav>;
}
