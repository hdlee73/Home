// 한글/영문 전환: 화면의 고정 문구는 index.html 에 한국어로 두고, data-i18n 표시가 있는 곳만 영어로 바꾼다.
// - data-i18n="키"            : 요소 안 내용(HTML)을 EN[키]로 바꾼다
// - data-i18n-attr="속성=키,…" : placeholder·title·alt·aria-label 같은 속성을 바꾼다
// 선택한 언어는 localStorage(hdlee_lang)에 저장하고, 처음 온 방문자는 브라우저 언어를 따른다(한국어가 아니면 영어).
// 주소에 ?lang=en / ?lang=ko 를 붙이면 그 언어로 연다(링크 공유용).
// 언어가 바뀌면 'hdlee:lang' 이벤트를 보내 site.js 가 앱·자료실·게시판 목록을 다시 그린다.
(() => {
    const KEY = 'hdlee_lang';
    const LANGS = ['ko', 'en'];

    const EN = {
        'site.title': "Hyun Duk Lee's Homepage",
        'banner.pre': 'A new version of this site (',
        'banner.post': ') has been released.',
        'banner.reload': 'Refresh',

        // 프로필 카드
        'profile.photoAlt': 'Illustration of Hyun Duk Lee',
        'profile.badgeTitle': '26 years at the Financial Supervisory Service',
        'profile.cert': '<i class="fa-solid fa-certificate"></i> Korean Certified Public Accountant (KICPA)',
        'profile.name': 'Hyun Duk Lee <span class="text-lg sm:text-xl font-normal text-slate-500 ml-2">이현덕</span>',
        'profile.lead': 'I served at the Financial Supervisory Service (FSS) of Korea for 26 years, handling supervision and regulatory policy across financial investment, banking, accounting, and virtual assets. Along the way, I witnessed several financial crises and structural shifts in the market firsthand. Market integrity and investor protection have always been the guiding principles of my work. Building on this experience, I hope to help identify emerging financial risks and reflect them in regulation.',
        'profile.headline': 'Senior Financial Regulator | Market Surveillance, Securities & Asset Management Supervision',
        'profile.resume': 'Résumé in Korean (PDF)',
        'profile.resumeEn': 'English CV (PDF)',
        'profile.admin': 'Change photo · résumé (admin)',
        'nav.home': 'Back to main',
        'nav.profileSub': 'Career · Education · Credentials',
        'nav.appsSub': 'Download apps I built',
        'nav.linksSub': 'Curated resources',
        'nav.boardSub': 'Notices · Guestbook',

        // 이력(Experience)
        'about.title': 'About Me',
        'about.p1': 'Since joining the Financial Supervisory Service in 2000, I have worked across the core areas of the capital markets, including disclosure review, accounting enforcement, examinations and off-site monitoring of banks, securities firms and asset managers, countering illegal finance, virtual asset supervision, and a secondment to the Korea Exchange (KRX) Market Oversight Commission.',
        'about.p2': 'I have worked through market challenges on the ground, step by step: responding to large-scale suspensions of private fund redemptions and setting up a bridge asset manager, managing liquidity crises at securities firms, and laying the foundation for regulating virtual asset service providers.',
        'about.quote': '"I strive to help build a sound capital market grounded in mutual trust, fostered through open communication between the market and supervisory authorities."',

        'edu.title': 'Education',
        'edu.kaist': 'KAIST College of Business',
        'edu.kaistSub': 'M.S. in Finance (2013.02 ~ 2015.02)',
        'edu.cau': 'Chung-Ang University',
        'edu.cauSub': 'B.A. in Business Administration (1992.03 ~ 2000.02)',
        'edu.hs': 'Kyungdong High School',
        'edu.hsSub': 'Graduated (1989.03 ~ 1992.02)',

        'award.title': 'Credentials & Awards',
        'award.cpa': 'Passed the Korean CPA Exam (KICPA)',
        'award.fsc': 'Commendation from the Chairman of the Financial Services Commission',
        'award.fscSub': 'For contributions to the financial industry (2021.12)',
        'award.fss': 'Commendation from the Governor of the Financial Supervisory Service',
        'award.fssSub': 'For distinguished service (2009.12)',
        'award.pros': "Commendation from the Chief Prosecutor of the High Prosecutors' Office",
        'award.prosSub': 'For contributions to an investigation (2008.04)',

        'duty.title': 'Key Areas of Expertise',
        'duty.1': 'Examinations of financial institutions (banks, securities firms, asset managers)',
        'duty.2': 'Off-site monitoring of financial institutions',
        'duty.3': 'Accounting audits and reviews of listed companies',
        'duty.4': 'Supervision of virtual asset service providers (VASPs)',
        'duty.5': 'Review of financial investment products (banks, securities firms, asset managers)',
        'duty.6': 'Market surveillance and exchange coordination',

        'ach.title': 'Key Accomplishments',
        'ach.1.role': 'Private fund management [Head of Off-site Monitoring Team, Asset Management Examination Dept.]',
        'ach.1.title': 'Response to large-scale private fund redemption suspensions',
        'ach.1.desc': 'Led the response to redemption suspensions at private funds, including the Lime funds, and directed the setup of a bridge asset manager to stabilize and recover fund assets.',
        'ach.2.role': 'Financial order [Head of Illegal Finance Response Team, Illegal Finance Response Group]',
        'ach.2.title': 'Supervision of illegal private lending and unlicensed investment businesses',
        'ach.2.desc': 'As a team head at the Illegal Finance Response Group, led efforts to block financial crimes targeting vulnerable groups and to protect financial consumers.',
        'ach.3.role': 'Market stability monitoring [Head of Off-site Monitoring Team, Financial Investment Examination Dept.]',
        'ach.3.title': "Response to the Legoland crisis and securities firms' liquidity stress",
        'ach.3.desc': 'Amid a freeze in short-term funding markets, ran the off-site liquidity risk monitoring system for securities firms and carried out real-time crisis monitoring.',
        'ach.4.role': 'Asset manager examination planning [Head of Planning Team, Asset Management Examination Dept.]',
        'ach.4.title': 'Planning inspections into self-dealing by major shareholders of asset managers',
        'ach.4.desc': "As the department's lead team head, planned inspections into self-dealing by major shareholders and executives of asset managers and handled the resulting sanctions.",
        'ach.5.role': 'Building the virtual asset supervisory framework [Director General, Virtual Asset Supervision Dept.]',
        'ach.5.title': 'Supervision and examination of VASPs',
        'ach.5.desc': 'Laid the groundwork for institutionalizing the virtual asset industry, including supervision and examination under the Virtual Asset User Protection Act and building a market surveillance system.',
        'ach.6.role': 'Asset manager & securities firm examinations [Director General, Financial Investment Examination Dept. II]',
        'ach.6.title': "Examinations of asset managers and securities firms' IT systems",
        'ach.7.role': 'Market surveillance & exchange coordination [Seconded Coordinating Officer, Korea Exchange]',
        'ach.7.title': 'Secondment to the KRX Market Oversight Commission',
        'ach.7.desc': 'As the FSS liaison officer, strengthened regulatory alignment between exchange-level market surveillance and supervisory enforcement, and coordinated market integrity monitoring and supervisory cooperation between the Exchange and the FSS.',
        'ach.6.desc': "Oversaw examinations of how public funds such as ETFs and MMFs are managed, and of how securities firms build and run their IT systems.",

        'career.title': 'Career History',
        'career.range': '1999 ~ 2026',
        'career.now': 'Seconded to the Market Oversight Commission, Korea Exchange (KRX)',
        'career.nowSub': 'Seconded Coordinating Officer (FSS Liaison)',
        'career.c1': 'Director General, Financial Investment Examination Dept. II, FSS',
        'career.c1Sub': 'Led examination and supervision of financial investment companies, including securities firms and asset managers',
        'career.c2': 'Director General, Virtual Asset Supervision Dept., FSS',
        'career.c2Sub': 'Built and put into practice the supervisory and regulatory framework for virtual asset service providers',
        'career.c3': 'Asset Management Examination Dept. II, FSS',
        'career.c3Sub': 'Head of Asset Management Planning Team',
        'career.c4': 'Financial Investment Examination Dept., FSS',
        'career.c4Sub': 'Head of Off-site Monitoring Team (liquidity response, including the Legoland crisis)',
        'career.c5': 'Illegal Finance Response Group, FSS',
        'career.c5Sub': 'Head of Illegal Private Lending Response Team',
        'career.c6': 'Asset Management Examination Dept., FSS',
        'career.c6Sub': 'Head of Off-site Monitoring Team (managing Lime and other private funds; set up a bridge asset manager)',
        'career.c7': 'Disclosure Review Dept., FSS',
        'career.c7Sub': 'Head of Disclosure Review Team 2',
        'career.c8': 'Gyeongnam Regional Office, FSS',
        'career.c8Sub': 'Head of Consumer Protection Team',
        'career.e1': '<strong>FSS Disclosure Review Dept., Gwangju Regional Office, Asset Management Supervision Office</strong>',
        'career.e2': '<strong>Domestic academic training (KAIST Graduate School of Finance)</strong>',
        'career.e3': '<strong>FSS Special Bank Examination Dept., Accounting Policy Office</strong>',
        'career.e4': '<strong>Seconded to the Special Prosecutor investigating the Samsung slush fund allegations</strong>',
        'career.e5': '<strong>FSS Bank Examination Dept. II (Examination Team)</strong>',
        'career.e6': "<strong>Seconded to the Seoul Central District Prosecutors' Office (Financial & Tax Investigation Division)</strong>",
        'career.e7': '<strong>FSS Disclosure Review Dept., Investigation & Accounting Review Office, Disclosure Supervision Dept., Accounting Supervision Dept.</strong>',
        'career.e8': '<strong>Ahn Kwon & Co. (Accounting Firm)</strong>',

        // 내 앱 · 자료실 · 게시판
        'apps.admin': '<i class="fa-solid fa-key text-amber-500"></i> Select apps (admin)',
        'apps.github': '<i class="fa-brands fa-github"></i> View all on GitHub',
        'apps.intro': 'Public apps I built myself. You can download the <strong>latest release</strong> of each app right here.',
        'apps.loading': '<i class="fa-solid fa-spinner fa-spin mr-1"></i> Loading apps...',
        'links.admin': '<i class="fa-solid fa-key text-amber-500"></i> Manage links (admin)',
        'links.search': 'Search titles, summaries, tags',
        'links.loading': '<i class="fa-solid fa-spinner fa-spin mr-1"></i> Loading resources...',
        'links.more': 'Show more <i class="fa-solid fa-chevron-down ml-1"></i>',
        'board.notices': 'Notices',
        'board.admin': '<i class="fa-solid fa-key text-amber-500"></i> Manage board (admin)',
        'board.loading': '<i class="fa-solid fa-spinner fa-spin mr-1"></i> Loading...',
        'board.guestbook': 'Guestbook',
        'board.refresh': '<i class="fa-solid fa-rotate"></i> Refresh',
        'board.write': '<i class="fa-solid fa-pen"></i> Write',
        'board.desc': 'Anyone can post without signing in. Abusive posts and spam will be removed by the admin. (The posting form is in Korean.)',
        'board.formTitle': 'Write a guestbook post',
        'board.preparing': 'The guestbook is being prepared.',

        // 바닥글 · 업데이트 내역
        'footer.name': "Hyun Duk Lee's Homepage",
        'footer.by': 'Made by',
        'footer.byName': 'Hyun Duk Lee',
        'footer.changelog': 'Update history',
        'footer.copy': '© 2026 Hyun Duk Lee. All rights reserved.',
        'changelog.title': 'Update History',
        'changelog.current': 'Version you are viewing:',
        'changelog.note': '· When a new version is released, a refresh notice appears at the top of the page. Release notes are written in Korean.',
        'changelog.loading': 'Loading...',
        'common.close': 'Close',
        'common.yearSuffix': '',
        'lang.label': 'Language',
    };

    const params = new URLSearchParams(location.search);
    const stored = (() => { try { return localStorage.getItem(KEY); } catch { return null; } })();
    const fromUrl = params.get('lang');
    const browser = (navigator.languages?.[0] || navigator.language || 'ko').toLowerCase().startsWith('ko') ? 'ko' : 'en';
    let lang = LANGS.includes(fromUrl) ? fromUrl : LANGS.includes(stored) ? stored : browser;

    // 처음 읽을 때 한국어 원문을 기억해 두고, 한국어로 돌아올 때 그대로 되돌린다.
    const koHtml = new WeakMap();
    const koAttr = new WeakMap();

    const parseAttr = (spec) => String(spec || '').split(',').map((s) => s.trim().split('=')).filter((p) => p.length === 2 && p[0] && p[1]);

    function apply() {
        document.querySelectorAll('[data-i18n]').forEach((el) => {
            if (!koHtml.has(el)) koHtml.set(el, el.innerHTML);
            const en = EN[el.dataset.i18n];
            const next = lang === 'en' && en != null ? en : koHtml.get(el);
            if (el.innerHTML !== next) el.innerHTML = next;
        });
        document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
            if (!koAttr.has(el)) koAttr.set(el, {});
            const saved = koAttr.get(el);
            parseAttr(el.dataset.i18nAttr).forEach(([attr, key]) => {
                if (!(attr in saved)) saved[attr] = el.getAttribute(attr);
                const en = EN[key];
                const next = lang === 'en' && en != null ? en : saved[attr];
                if (next == null) el.removeAttribute(attr); else el.setAttribute(attr, next);
            });
        });
        document.documentElement.lang = lang;
        document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
            const on = btn.dataset.langBtn === lang;
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
            btn.classList.toggle('bg-blue-600', on);
            btn.classList.toggle('text-white', on);
            btn.classList.toggle('shadow-sm', on);
            btn.classList.toggle('text-slate-500', !on);
            btn.classList.toggle('hover:text-blue-600', !on);
        });
    }

    function set(next) {
        if (!LANGS.includes(next) || next === lang) return;
        lang = next;
        try { localStorage.setItem(KEY, lang); } catch {}
        // ?lang= 으로 들어왔다면 주소에서 지워, 새로고침해도 고른 언어가 유지되게 한다.
        if (params.has('lang')) {
            params.delete('lang');
            const q = params.toString();
            history.replaceState(history.state, '', `${location.pathname}${q ? `?${q}` : ''}${location.hash}`);
        }
        apply();
        document.dispatchEvent(new CustomEvent('hdlee:lang', { detail: { lang } }));
    }

    window.hdleeI18n = {
        get lang() { return lang; },
        // L('한국어', 'English'): 지금 언어에 맞는 쪽을 돌려준다.
        L: (ko, en) => (lang === 'en' ? en : ko),
        t: (key, fallback) => (lang === 'en' && EN[key] != null ? EN[key] : fallback),
        set,
        apply,
    };

    document.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-lang-btn]');
        if (btn) set(btn.dataset.langBtn);
    });

    apply();
})();
