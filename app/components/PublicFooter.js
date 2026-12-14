'use client';
import Link from 'next/link';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import Logo from './Logo';
import SocialLinks from './SocialLinks';
import AppearanceControls from './AppearanceControls';
import styles from './public-shell.module.css';
import { homeDiscoveryCopy } from '../lib/home-discovery-copy.mjs';
import { practiceEntryCopy } from '../lib/practice-entry-copy.mjs';

export default function PublicFooter({ compact = false }) {
    const { ui, language } = useLanguage();
    const { user } = useAuth();
    const installLabel = { en: 'Get the app', uz: 'Ilovani o‘rnatish', ru: 'Установить приложение', ko: '앱 설치', zh: '安装应用' }[language] || 'Get the app';
    const enterpriseLabel = { en: 'Schools & enterprises', uz: 'Maktablar va tashkilotlar', ru: 'Школам и организациям', ko: '학교 및 기업', zh: '学校与企业' }[language] || 'Schools & enterprises';
    const pricingLabel = { en: 'Pricing', uz: 'Narxlar', ru: 'Тарифы', ko: '요금제', zh: '价格' }[language] || 'Pricing';
    const helpLabel = { en: 'Help', uz: 'Yordam', ru: 'Справка', ko: '도움말', zh: '帮助' }[language] || 'Help';
    const updatesLabel = { en: 'Platform updates', uz: 'Platforma yangiliklari', ru: 'Обновления платформы', ko: '플랫폼 소식', zh: '平台更新' }[language] || 'Platform updates';
    const resourcesLabel = { en: 'Free resources', uz: 'Bepul materiallar', ru: 'Бесплатные материалы', ko: '무료 학습 자료', zh: '免费学习资料' }[language] || 'Free resources';
    const legal = {
        en: ['Email', 'Terms', 'Privacy', 'Responsible AI', 'Policies and contact'],
        uz: ['Elektron pochta', 'Shartlar', 'Maxfiylik', 'Mas’uliyatli AI', 'Qoidalar va aloqa'],
        ru: ['Электронная почта', 'Условия', 'Конфиденциальность', 'Ответственный ИИ', 'Правила и контакты'],
        ko: ['이메일', '이용약관', '개인정보', '책임 있는 AI', '정책 및 연락처'],
        zh: ['电子邮件', '使用条款', '隐私', '负责任的 AI', '政策与联系'],
    }[language] || ['Email', 'Terms', 'Privacy', 'Responsible AI', 'Policies and contact'];
    return <footer className={[styles.footer, compact && styles.compactFooter].filter(Boolean).join(' ')} data-public-footer>
        {!compact && <div className={styles.footerInner}>
            <div className={styles.footerBrand}><Link href="/" aria-label={'FocusED · ' + ui.nav.home}><Logo size={36} /></Link><p>{ui.footer.summary}</p><AppearanceControls showLabels className={styles.footerAppearance} /></div>
            <nav aria-label={ui.footer.explore} className={styles.footerColumn}><h2>{ui.footer.explore}</h2><Link href="/learn">{(homeDiscoveryCopy[language] || homeDiscoveryCopy.en).learn}</Link><Link href="/exam-prep">{ui.nav.prepare}</Link><Link href="/mock-exams">{(practiceEntryCopy[language] || practiceEntryCopy.en).nav}</Link><Link href="/university">{ui.nav.university}</Link><Link href="/community">{ui.nav.community}</Link></nav>
            <nav aria-label={ui.footer.support} className={styles.footerColumn}><h2>{ui.footer.support}</h2><Link href="/notices">{ui.nav.notices}</Link><Link href="/updates">{updatesLabel}</Link><Link href="/pricing">{pricingLabel}</Link><Link href="/help">{helpLabel}</Link><Link href="/contact">{ui.nav.contact}</Link><Link href="/contact#enterprise">{enterpriseLabel}</Link><Link href="/install">{installLabel}</Link>{!user && <Link href="/login">{ui.nav.signIn}</Link>}</nav>
        </div>}
        <div className={styles.footerBase}>
            <div style={{ flexBasis: '100%' }}><SocialLinks /></div>
            {!compact && <><p>© {new Date().getFullYear()} {ui.footer.copyright}</p><span>SAT · IELTS · AS / A level · AP · IGCSE</span></>}
            {compact && <p className={styles.footerContact}><Link href="/contact">{ui.nav.contact}</Link></p>}
            <p className={styles.footerCredit} lang="en">Developed with assistance from <a href="https://openai.com/codex/" target="_blank" rel="noopener noreferrer">OpenAI’s Codex</a> and <a href="https://claude.com/claude-code" target="_blank" rel="noopener noreferrer">Anthropic’s Claude Code</a>.</p>
            <nav className={styles.footerPolicies} aria-label={legal[4]}><Link href="/resources" prefetch={false}>{resourcesLabel}</Link><Link href="/terms">{legal[1]}</Link><Link href="/privacy">{legal[2]}</Link><Link href="/responsible-ai">{legal[3]}</Link></nav>
        </div>
    </footer>;
}
