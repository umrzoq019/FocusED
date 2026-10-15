'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '../contexts/LanguageContext';
import { ProductIcon } from '../components/AppIcons';
import { ANDROID_DOWNLOAD, isStandalone, getInstallOffer, rememberInstallOffer, subscribeInstallOffer } from '../lib/install.mjs';
import styles from './install.module.css';

const copy = {
    en: {
        eyebrow: 'FocusED on your device', title: 'Your workspace, one tap away', intro: 'Add FocusED to your home screen for a separate app window and a quick return to your learning. Your courses, classrooms and account stay connected to the same platform.',
        install: 'Install FocusED', installed: 'FocusED is already open as an app', accepted: 'Installation requested. Follow the browser instructions.', dismissed: 'You can install later from your browser menu.',
        android: 'Android', androidSteps: ['Open this website in Chrome or another browser that supports installing web apps.', 'Open the browser menu and choose “Add to home screen” or “Install app”.', 'Confirm, then open FocusED from its home-screen icon.'],
        apple: 'iPhone or iPad', appleSteps: ['Open FocusED in Safari.', 'Tap Share, then “Add to Home Screen”.', 'Keep “Open as Web App” enabled if shown, then tap Add.'],
        computer: 'Computer', computerSteps: ['Open FocusED in Chrome, Edge or another supporting browser.', 'Use the install icon in the address bar, or the browser menu’s install option.', 'Open FocusED from your apps or Start menu.'],
        online: 'Internet connection required', onlineText: 'Lessons, messages, exams and private documents load securely from the platform. The app does not download your account for offline use.',
        same: 'One account across devices', sameText: 'Use your existing FocusED sign-in. A home-screen app does not create a separate account or change your course access.',
        browser: 'If the install button is unavailable, use the steps below. Options vary by browser and device.', native: 'Android package', nativeText: 'The APK opens the same live platform using your Android browser. Download only from this official page.', download: 'Download Android APK', apkHelp: 'Android may ask you to allow installation from your browser. Allow it only for this download, then turn that permission off again.', back: 'Continue studying', failed: 'The browser could not open the install dialog. Use its menu instead.',
    },
    uz: {
        eyebrow: 'FocusED qurilmangizda', title: 'O‘quv muhitingiz bir bosish masofasida', intro: 'Alohida ilova oynasi va o‘qishga tez qaytish uchun FocusED’ni bosh ekranga qo‘shing. Kurslar, sinflar va hisobingiz shu platformaga ulangan bo‘lib qoladi.',
        install: 'FocusED’ni o‘rnatish', installed: 'FocusED ilova sifatida ochilgan', accepted: 'O‘rnatish so‘raldi. Brauzer ko‘rsatmalarini bajaring.', dismissed: 'Keyinroq brauzer menyusidan o‘rnatishingiz mumkin.',
        android: 'Android', androidSteps: ['Saytni Chrome yoki veb-ilovalarni o‘rnatishni qo‘llaydigan brauzerda oching.', 'Brauzer menyusidan “Bosh ekranga qo‘shish” yoki “Ilovani o‘rnatish”ni tanlang.', 'Tasdiqlang va bosh ekrandagi FocusED belgisini bosing.'],
        apple: 'iPhone yoki iPad', appleSteps: ['FocusED’ni Safari’da oching.', 'Ulashish, so‘ng “Bosh ekranga qo‘shish”ni bosing.', 'Ko‘rsatilsa, “Veb-ilova sifatida ochish”ni yoqib qoldiring va Qo‘shish tugmasini bosing.'],
        computer: 'Kompyuter', computerSteps: ['FocusED’ni Chrome, Edge yoki mos brauzerda oching.', 'Manzil satridagi o‘rnatish belgisidan yoki brauzer menyusidan foydalaning.', 'FocusED’ni ilovalar yoki Start menyusidan oching.'],
        online: 'Internet aloqasi kerak', onlineText: 'Darslar, xabarlar, imtihonlar va shaxsiy hujjatlar platformadan xavfsiz yuklanadi. Hisobingiz oflayn foydalanish uchun yuklab olinmaydi.',
        same: 'Barcha qurilmalarda bitta hisob', sameText: 'Mavjud FocusED hisobingiz bilan kiring. Bosh ekran ilovasi yangi hisob yaratmaydi va kurslarga kirishni o‘zgartirmaydi.',
        browser: 'O‘rnatish tugmasi chiqmasa, quyidagi ko‘rsatmalardan foydalaning. Tanlovlar qurilma va brauzerga bog‘liq.', native: 'Android paketi', nativeText: 'APK Android brauzeringiz orqali shu jonli platformani ochadi. Faqat ushbu rasmiy sahifadan yuklab oling.', download: 'Android APK’ni yuklab olish', apkHelp: 'Android brauzerdan o‘rnatishga ruxsat so‘rashi mumkin. Faqat shu yuklash uchun ruxsat bering, keyin uni o‘chiring.', back: 'O‘qishni davom ettirish', failed: 'Brauzer o‘rnatish oynasini ocholmadi. Brauzer menyusidan foydalaning.',
    },
    ru: {
        eyebrow: 'FocusED на вашем устройстве', title: 'Учебное пространство в одно касание', intro: 'Добавьте FocusED на главный экран, чтобы открывать платформу в отдельном окне. Курсы, классы и аккаунт останутся подключены к той же платформе.',
        install: 'Установить FocusED', installed: 'FocusED уже открыт как приложение', accepted: 'Установка запрошена. Следуйте указаниям браузера.', dismissed: 'Установить можно позже через меню браузера.',
        android: 'Android', androidSteps: ['Откройте сайт в Chrome или другом браузере с установкой веб-приложений.', 'В меню браузера выберите «Добавить на главный экран» или «Установить приложение».', 'Подтвердите и откройте FocusED с главного экрана.'],
        apple: 'iPhone или iPad', appleSteps: ['Откройте FocusED в Safari.', 'Нажмите «Поделиться», затем «На экран Домой».', 'Если доступно, оставьте включённым открытие как веб-приложения и нажмите «Добавить».'],
        computer: 'Компьютер', computerSteps: ['Откройте FocusED в Chrome, Edge или другом совместимом браузере.', 'Используйте значок установки в адресной строке или пункт в меню браузера.', 'Откройте FocusED из списка приложений или меню «Пуск».'],
        online: 'Требуется интернет', onlineText: 'Уроки, сообщения, экзамены и личные документы безопасно загружаются с платформы. Данные аккаунта не скачиваются для автономной работы.',
        same: 'Один аккаунт на всех устройствах', sameText: 'Используйте обычный вход в FocusED. Приложение на главном экране не создаёт отдельный аккаунт и не меняет доступ к курсам.',
        browser: 'Если кнопка установки недоступна, воспользуйтесь инструкциями ниже. Пункты зависят от браузера и устройства.', native: 'Пакет Android', nativeText: 'APK открывает ту же платформу через браузер Android. Скачивайте только с этой официальной страницы.', download: 'Скачать Android APK', apkHelp: 'Android может запросить разрешение на установку из браузера. Разрешите только эту установку, затем отключите разрешение.', back: 'Продолжить учёбу', failed: 'Браузер не смог открыть установку. Используйте его меню.',
    },
    ko: {
        eyebrow: '기기에서 사용하는 FocusED', title: '한 번의 터치로 학습 공간 열기', intro: 'FocusED를 홈 화면에 추가해 별도의 앱 창에서 빠르게 학습을 이어 가세요. 강좌, 교실, 계정은 동일한 플랫폼에 연결됩니다.',
        install: 'FocusED 설치', installed: 'FocusED가 앱으로 열려 있습니다', accepted: '설치를 요청했습니다. 브라우저 안내를 따라 주세요.', dismissed: '나중에 브라우저 메뉴에서 설치할 수 있습니다.',
        android: 'Android', androidSteps: ['Chrome 또는 웹 앱 설치를 지원하는 브라우저에서 사이트를 여세요.', '브라우저 메뉴에서 “홈 화면에 추가” 또는 “앱 설치”를 선택하세요.', '확인 후 홈 화면의 FocusED 아이콘을 여세요.'],
        apple: 'iPhone 또는 iPad', appleSteps: ['Safari에서 FocusED를 여세요.', '공유를 누른 다음 “홈 화면에 추가”를 선택하세요.', '표시되는 경우 “웹 앱으로 열기”를 켜 둔 상태로 추가를 누르세요.'],
        computer: '컴퓨터', computerSteps: ['Chrome, Edge 또는 지원 브라우저에서 FocusED를 여세요.', '주소 표시줄의 설치 아이콘이나 브라우저 메뉴를 사용하세요.', '앱 목록 또는 시작 메뉴에서 FocusED를 여세요.'],
        online: '인터넷 연결 필요', onlineText: '수업, 메시지, 시험, 개인 문서는 플랫폼에서 안전하게 불러옵니다. 계정 데이터를 오프라인용으로 다운로드하지 않습니다.',
        same: '모든 기기에서 같은 계정', sameText: '기존 FocusED 계정으로 로그인하세요. 홈 화면 앱은 별도 계정을 만들거나 강좌 접근 권한을 변경하지 않습니다.',
        browser: '설치 버튼이 없으면 아래 안내를 이용하세요. 브라우저와 기기에 따라 메뉴가 다릅니다.', native: 'Android 패키지', nativeText: 'APK는 Android 브라우저에서 같은 온라인 플랫폼을 엽니다. 이 공식 페이지에서만 다운로드하세요.', download: 'Android APK 다운로드', apkHelp: 'Android에서 브라우저를 통한 설치 허용을 요청할 수 있습니다. 이 다운로드에만 허용한 후 다시 해제하세요.', back: '학습 계속하기', failed: '설치 창을 열지 못했습니다. 브라우저 메뉴를 이용하세요.',
    },
    zh: {
        eyebrow: '在设备上使用 FocusED', title: '轻点一下，回到学习空间', intro: '将 FocusED 添加到主屏幕，在独立应用窗口中快速继续学习。课程、课堂和账户仍连接到同一个平台。',
        install: '安装 FocusED', installed: 'FocusED 已作为应用打开', accepted: '已请求安装。请按照浏览器提示操作。', dismissed: '稍后仍可通过浏览器菜单安装。',
        android: 'Android', androidSteps: ['用 Chrome 或支持安装网页应用的浏览器打开网站。', '在浏览器菜单中选择“添加到主屏幕”或“安装应用”。', '确认后，从主屏幕打开 FocusED 图标。'],
        apple: 'iPhone 或 iPad', appleSteps: ['在 Safari 中打开 FocusED。', '点按“分享”，然后选择“添加到主屏幕”。', '如有“作为网页应用打开”选项，保持开启，然后点按“添加”。'],
        computer: '电脑', computerSteps: ['在 Chrome、Edge 或其他支持的浏览器中打开 FocusED。', '使用地址栏中的安装图标，或浏览器菜单中的安装选项。', '从应用列表或开始菜单打开 FocusED。'],
        online: '需要互联网连接', onlineText: '课程、消息、考试和私人文件将从平台安全加载。应用不会下载账户数据供离线使用。',
        same: '所有设备使用同一账户', sameText: '使用现有 FocusED 账户登录。主屏幕应用不会创建新账户，也不会更改课程访问权限。',
        browser: '如未显示安装按钮，请使用下面的步骤。具体选项因浏览器和设备而异。', native: 'Android 安装包', nativeText: 'APK 通过 Android 浏览器打开同一个在线平台。请仅从此官方页面下载。', download: '下载 Android APK', apkHelp: 'Android 可能要求允许通过浏览器安装。仅为本次下载授权，之后关闭该权限。', back: '继续学习', failed: '浏览器无法打开安装对话框，请使用浏览器菜单。',
    },
};

export default function InstallPage() {
    const { language } = useLanguage();
    const t = copy[language] || copy.en;
    const [prompt, setPrompt] = useState(null);
    const [installed, setInstalled] = useState(false);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState('');
    useEffect(() => {
        setInstalled(isStandalone(window));
        setPrompt(getInstallOffer());
        const unsubscribe = subscribeInstallOffer(setPrompt);
        const complete = () => { setInstalled(true); setPrompt(null); };
        window.addEventListener('appinstalled', complete);
        return () => {
            unsubscribe();
            window.removeEventListener('appinstalled', complete);
        };
    }, []);
    const install = async () => {
        if (!prompt || busy) return;
        setBusy(true);
        try {
            await prompt.prompt();
            const choice = await prompt.userChoice;
            setMessage(choice.outcome === 'accepted' ? t.accepted : t.dismissed);
        } catch { setMessage(t.failed); }
        finally { rememberInstallOffer(null); setBusy(false); }
    };
    return <div className={styles.page}>
        <header className={styles.hero}>
            <span className={styles.eyebrow}>{t.eyebrow}</span><h1>{t.title}</h1><p>{t.intro}</p>
            <div className={styles.actions}>
                {prompt && !installed && <button className="btn btn-primary" onClick={install} disabled={busy}><ProductIcon name="download" />{t.install}</button>}
                <Link href="/exam-prep" className="btn btn-outline">{t.back}<ProductIcon name="arrowRight" /></Link>
            </div>
            <p className={styles.hint} role="status">{message || (installed ? t.installed : t.browser)}</p>
        </header>
        {ANDROID_DOWNLOAD && <section className={styles.download} aria-labelledby="android-package">
            <div><h2 id="android-package">{t.native}</h2><p>{t.nativeText}</p><small>{t.apkHelp}</small></div>
            <a className="btn btn-primary" href={ANDROID_DOWNLOAD.url} download><ProductIcon name="download" />{t.download} · {ANDROID_DOWNLOAD.version}</a>
        </section>}
        <div className={styles.devices}>
            {[['phone', t.android, t.androidSteps], ['phone', t.apple, t.appleSteps], ['monitor', t.computer, t.computerSteps]].map(([icon, title, steps]) => <section className={styles.device} key={title}>
                <ProductIcon name={icon} size={26} /><h2>{title}</h2><ol>{steps.map(step => <li key={step}>{step}</li>)}</ol>
            </section>)}
        </div>
        <div className={styles.details}>
            <section><ProductIcon name="globe" /><div><h2>{t.online}</h2><p>{t.onlineText}</p></div></section>
            <section><ProductIcon name="user" /><div><h2>{t.same}</h2><p>{t.sameText}</p></div></section>
        </div>
    </div>;
}
