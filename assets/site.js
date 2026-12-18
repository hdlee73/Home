// 내 앱 · 자료 링크 저장소 · 게시판 · 방문자 수 · 버전/업데이트 안내
(() => {
    const GITHUB_OWNER = 'hdlee73';
    const SITE_VERSION = document.querySelector('meta[name="site-version"]')?.content || '0.0.0';
    const LINKS_PAGE_SIZE = 9;
    // 한글/영문 전환(assets/i18n.js). i18n.js 가 없으면 한국어로 보인다.
    const L = (ko, en) => (window.hdleeI18n?.lang === 'en' ? en : ko);

    const esc = (text) => String(text ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

    const safeUrl = (url) => {
        try {
            const u = new URL(url);
            return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : '#';
        } catch {
            return '#';
        }
    };

    const fmtDate = (iso) => {
        if (!iso) return '';
        const d = new Date(iso);
        return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
    };

    const fmtSize = (bytes) => {
        if (!bytes) return '';
        const units = ['B', 'KB', 'MB', 'GB'];
        let i = 0;
        let n = bytes;
        while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
        return `${n.toFixed(i ? 1 : 0)} ${units[i]}`;
    };

    const fetchJson = async (url) => {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) throw new Error(`${url} ${res.status}`);
        return res.json();
    };

    // ---------- 내 앱 ----------

    function appCard(app) {
        const rel = app.release;
        const primary = rel?.assets.find((a) => a.name === rel.primaryAsset);
        const downloadUrl = primary?.url || rel?.zipball || null;
        const topics = (app.topics || []).slice(0, 4).map((t) =>
            `<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px]">#${esc(t)}</span>`).join('');
        const otherAssets = rel && rel.assets.length > 1
            ? `<details class="text-[11px] text-slate-500">
                   <summary class="cursor-pointer hover:text-blue-600">${L(`다른 파일 ${rel.assets.length - 1}개`, `${rel.assets.length - 1} other file${rel.assets.length > 2 ? 's' : ''}`)}</summary>
                   <ul class="mt-1.5 space-y-1">
                       ${rel.assets.filter((a) => a.name !== rel.primaryAsset).map((a) => `
                           <li><a href="${safeUrl(a.url)}" class="hover:text-blue-600 hover:underline break-all"><i class="fa-solid fa-file-arrow-down mr-1"></i>${esc(a.name)}</a>
                               <span class="text-slate-400">${fmtSize(a.size)}</span></li>`).join('')}
                   </ul>
               </details>`
            : '';

        // 영문 화면에서는 관리자가 적은 영문 소개(descriptionEn)를 쓰고, 없으면 한국어 소개를 그대로 보여준다.
        const description = L(app.description, app.descriptionEn || app.description);
        return `
            <article class="p-5 rounded-2xl bg-slate-50 border border-slate-100 hover:border-blue-200 transition-all flex flex-col gap-3">
                <div class="flex items-start justify-between gap-3">
                    <div class="flex items-center gap-3 min-w-0">
                        <span class="w-10 h-10 flex-shrink-0 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                            ${app.icon ? `<img src="${safeUrl(app.icon)}" alt="" class="w-full h-full rounded-xl object-cover">` : '<i class="fa-solid fa-cube"></i>'}
                        </span>
                        <div class="min-w-0">
                            <h3 class="font-bold text-slate-800 text-sm sm:text-base break-words">${esc(app.name)}</h3>
                            <div class="text-[11px] text-slate-400 flex items-center gap-2">
                                ${app.language ? `<span><i class="fa-solid fa-code mr-0.5"></i>${esc(app.language)}</span>` : ''}
                                ${app.stars ? `<span><i class="fa-solid fa-star text-amber-400 mr-0.5"></i>${app.stars}</span>` : ''}
                            </div>
                        </div>
                    </div>
                    ${rel ? `<span class="flex-shrink-0 text-[11px] font-semibold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">${esc(rel.tag)}</span>` : ''}
                </div>
                <p class="text-slate-600 text-xs leading-relaxed flex-1 whitespace-pre-line">${esc(description) || `<span class="text-slate-400">${L('설명이 아직 없습니다.', 'No description yet.')}</span>`}</p>
                ${topics ? `<div class="flex flex-wrap gap-1">${topics}</div>` : ''}
                ${rel ? `<p class="text-[11px] text-slate-400">${L('최신 릴리스', 'Latest release')} ${fmtDate(rel.publishedAt)}${primary ? ` · ${esc(primary.name)} ${fmtSize(primary.size)}` : ''}</p>` : ''}
                <div class="flex flex-wrap gap-2 pt-1">
                    ${downloadUrl
                        ? `<a href="${safeUrl(downloadUrl)}" class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium shadow-sm transition-all">
                               <i class="fa-solid fa-download"></i> ${L('최신 버전 다운로드', 'Download latest')}</a>`
                        : app.homepage
                            ? `<a href="${safeUrl(app.homepage)}" target="_blank" rel="noopener" class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium shadow-sm transition-all">
                                   <i class="fa-solid fa-arrow-up-right-from-square"></i> ${L('웹사이트 열기', 'Open website')}</a>`
                            : `<span class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-200 text-slate-500 text-xs font-medium">
                                   <i class="fa-solid fa-hourglass-half"></i> ${L('릴리스 준비 중', 'Release coming soon')}</span>`}
                    ${rel ? `<a href="${safeUrl(rel.url)}" target="_blank" rel="noopener" class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-300 hover:text-blue-600 text-slate-600 text-xs font-medium transition-all">
                               <i class="fa-solid fa-scroll"></i> ${L('릴리스 노트', 'Release notes')}</a>` : ''}
                    <a href="${safeUrl(app.url)}" target="_blank" rel="noopener" class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-300 hover:text-blue-600 text-slate-600 text-xs font-medium transition-all">
                        <i class="fa-brands fa-github"></i> GitHub</a>
                    ${app.homepage && downloadUrl ? `<a href="${safeUrl(app.homepage)}" target="_blank" rel="noopener" class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-300 hover:text-blue-600 text-slate-600 text-xs font-medium transition-all">
                        <i class="fa-solid fa-globe"></i> ${L('홈페이지', 'Website')}</a>` : ''}
                </div>
                ${otherAssets}
            </article>`;
    }

    // 저장된 목록(data/apps.json)은 몇 시간 늦을 수 있어, 화면을 연 뒤 각 앱의 최신 릴리스를 GitHub 에서 바로 확인해 덮어쓴다.
    // 비로그인 호출은 시간당 60회 제한이라 10분간 브라우저에 저장해 두고, 실패하면 저장된 목록을 그대로 쓴다.
    const PREFERRED_EXT = ['.apk', '.aab', '.exe', '.msi', '.dmg', '.pkg', '.appimage', '.deb', '.zip'];
    const isArm = (name) => /arm64|aarch64|[-_.]arm[-_.]/i.test(name);
    function pickPrimaryAsset(assets) {
        for (const ext of PREFERRED_EXT) {
            const hits = assets.filter((a) => a.name.toLowerCase().endsWith(ext));
            const hit = hits.find((a) => !isArm(a.name)) || hits[0];
            if (hit) return hit.name;
        }
        return assets[0]?.name ?? null;
    }
    async function liveRelease(repo) {
        const key = `hdlee_rel_${repo}`;
        try {
            const c = JSON.parse(sessionStorage.getItem(key) || 'null');
            if (c && Date.now() - c.t < 10 * 60 * 1000) return c.rel;
        } catch {}
        const res = await fetch(`https://api.github.com/repos/${GITHUB_OWNER}/${encodeURIComponent(repo)}/releases/latest`, {
            headers: { Accept: 'application/vnd.github+json' },
        });
        if (res.status === 404) return null;
        if (!res.ok) throw new Error(`release ${repo} ${res.status}`);
        const r = await res.json();
        const assets = (r.assets || []).map((a) => ({ name: a.name, size: a.size, downloads: a.download_count, url: a.browser_download_url }));
        const rel = {
            tag: r.tag_name, name: r.name || r.tag_name, publishedAt: r.published_at, url: r.html_url,
            notes: (r.body || '').slice(0, 600), assets, primaryAsset: pickPrimaryAsset(assets), zipball: r.zipball_url,
        };
        try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), rel })); } catch {}
        return rel;
    }
    async function refreshLive(apps, list) {
        let changed = false;
        await Promise.all(apps.map(async (app) => {
            try {
                const rel = await liveRelease(app.repo);
                if (rel && rel.tag !== app.release?.tag) { app.release = rel; changed = true; }
            } catch (e) { console.warn(e); }
        }));
        if (changed) list.innerHTML = apps.map(appCard).join('');
    }

    let appsData = null;   // 언어를 바꿀 때 다시 그리려고 불러온 목록을 둔다
    let appsFailed = false;

    function drawApps() {
        const list = document.getElementById('appList');
        const meta = document.getElementById('appMeta');
        const apps = appsData?.apps || [];
        if (!apps.length) {
            list.innerHTML = `<p class="col-span-full text-xs text-slate-400 text-center py-6">${L('공개된 앱이 아직 없습니다.', 'No public apps yet.')}</p>`;
            meta.textContent = '';
            return;
        }
        list.innerHTML = apps.map(appCard).join('');
        meta.textContent = appsData.updatedAt
            ? L(`${apps.length}개 · ${fmtDate(appsData.updatedAt)} 기준`, `${apps.length} apps · as of ${fmtDate(appsData.updatedAt)}`)
            : L(`${apps.length}개`, `${apps.length} apps`);
    }

    function appsError() {
        document.getElementById('appList').innerHTML = `<p class="col-span-full text-xs text-slate-400 text-center py-6">
                ${L('앱 정보를 불러오지 못했습니다.', 'Could not load the app list.')} <a class="text-blue-600 hover:underline" href="https://github.com/${GITHUB_OWNER}?tab=repositories" target="_blank" rel="noopener">${L('GitHub에서 보기', 'View on GitHub')}</a></p>`;
    }

    async function renderApps() {
        const list = document.getElementById('appList');
        if (!list || !document.getElementById('appMeta')) return;
        try {
            appsData = await fetchJson('data/apps.json');
            drawApps();
            if (appsData.apps?.length) refreshLive(appsData.apps, list);
        } catch (e) {
            console.warn(e);
            appsData = null;
            appsFailed = true;
            appsError();
        }
    }

    // ---------- 자료 링크 저장소 ----------

    // 분류는 네 가지로 고정(참고자료 → 유튜브 링크 → 블로그 링크 → 기타자료). 링크에 저장된 group 을 쓰고,
    // 없는 옛 링크는 종류로 정한다(드라이브·'자료' → 참고자료, 유튜브, 블로그, 그 밖(기사·웹) → 기타자료).
    // 세부분류(sub)와 분류별 정렬 방식은 관리자가 data/link-categories.json 에 저장한다.
    const GROUP_NAMES = ['참고자료', '유튜브 링크', '블로그 링크', '기타자료'];
    const groupOf = (l) => {
        if (GROUP_NAMES.includes(l.group)) return l.group;
        if (l.type === 'gdrive' || l.category === '자료') return '참고자료';
        if (l.type === 'youtube') return '유튜브 링크';
        if (l.type === 'blog') return '블로그 링크';
        return '기타자료';
    };
    const catOf = groupOf;
    // 분류 이름은 데이터에서 한국어로 쓰고, 화면에만 영어로 보여준다. 세부분류는 관리자가 지은 이름이라 알려진 것만 바꾼다.
    const GROUP_EN = { '전체': 'All', '참고자료': 'References', '유튜브 링크': 'YouTube', '블로그 링크': 'Blogs', '기타자료': 'Others' };
    const SUB_EN = { '업무참고': 'Work references', '바이브코딩': 'Vibe coding', '영어': 'English', '경제': 'Economy' };
    const groupLabel = (g) => L(g, GROUP_EN[g] || g);
    const subLabel = (x) => L(x, SUB_EN[x] || GROUP_EN[x] || x);
    const linkState = { all: [], categories: { groups: [] }, category: '전체', sub: '전체', query: '', shown: LINKS_PAGE_SIZE };
    const groupConfig = (name) => linkState.categories.groups?.find((g) => g.name === name) || { name, sort: 'newest', subs: [] };

    // 구글 드라이브: 구글 화면(게시자·수정자 표시 등)을 임베드하지 않고, 설명과 첨부파일 이름만 카드로 보여준다.
    // 파일 이름은 워크플로(scripts/drive-list.mjs)가 data/links.json 의 files 에 저장한다. '링크가 있는 모든 사용자' 공유가 필요하다.
    const DRIVE = {
        folder: { icon: 'fa-solid fa-folder-open', open: (id) => `https://drive.google.com/drive/folders/${id}` },
        file: { icon: 'fa-solid fa-file', open: (id) => `https://drive.google.com/file/d/${id}/view`, download: (id) => `https://drive.google.com/uc?export=download&id=${id}` },
        document: { icon: 'fa-solid fa-file-word', open: (id) => `https://docs.google.com/document/d/${id}/edit`, download: (id) => `https://docs.google.com/document/d/${id}/export?format=pdf` },
        spreadsheets: { icon: 'fa-solid fa-table', open: (id) => `https://docs.google.com/spreadsheets/d/${id}/edit`, download: (id) => `https://docs.google.com/spreadsheets/d/${id}/export?format=xlsx` },
        presentation: { icon: 'fa-solid fa-display', open: (id) => `https://docs.google.com/presentation/d/${id}/edit`, download: (id) => `https://docs.google.com/presentation/d/${id}/export/pdf` },
    };

    const DRIVE_FILES_SHOWN = 8;

    function fileIcon(name, folder) {
        if (folder) return 'fa-solid fa-folder text-slate-400';
        const ext = (String(name).match(/\.([\w]+)$/) || [])[1]?.toLowerCase() || '';
        if (ext === 'pdf') return 'fa-solid fa-file-pdf text-red-400';
        if (['doc', 'docx', 'hwp', 'hwpx', 'txt'].includes(ext)) return 'fa-solid fa-file-word text-blue-400';
        if (['xls', 'xlsx', 'csv'].includes(ext)) return 'fa-solid fa-file-excel text-emerald-500';
        if (['ppt', 'pptx'].includes(ext)) return 'fa-solid fa-file-powerpoint text-orange-400';
        if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext)) return 'fa-solid fa-file-image text-violet-400';
        if (['mp4', 'mov', 'avi', 'mkv', 'mp3', 'wav'].includes(ext)) return 'fa-solid fa-file-video text-pink-400';
        if (['zip', '7z', 'rar'].includes(ext)) return 'fa-solid fa-file-zipper text-slate-400';
        return 'fa-solid fa-file text-slate-400';
    }

    // 드라이브 폴더는 '구글 드라이브'라는 표시 없이, 폴더 이름(예: 참고자료)을 분류·제목으로 하는 첨부파일 목록으로 보여준다.
    function driveCard(link) {
        const d = DRIVE[link.driveApp] || DRIVE.file;
        let files = (Array.isArray(link.files) ? link.files : []).filter((f) => /^[\w-]{10,}$/.test(f?.id || ''));
        if (!files.length && link.title) files = [{ id: link.driveId, name: link.title, folder: link.driveApp === 'folder' }];
        // 파일 한 줄: 이름을 누르면 미리보기(새 탭), 오른쪽 아이콘으로 바로 다운로드.
        const row = (f) => {
            const href = f.folder ? `https://drive.google.com/drive/folders/${f.id}` : link.driveApp === 'folder' ? `https://drive.google.com/file/d/${f.id}/view` : d.open(f.id);
            // 폴더 안의 구글 문서(확장자 없음)는 uc 다운로드가 안 되므로 확장자가 있는 파일에만 버튼을 단다.
            const dl = f.folder ? '' : link.driveApp === 'folder' ? (/\.\w{1,5}$/.test(f.name || '') ? DRIVE.file.download(f.id) : '') : (d.download ? d.download(f.id) : '');
            return `<li class="flex items-start gap-2">
                        <a href="${href}" target="_blank" rel="noopener" class="flex-1 min-w-0 flex items-start gap-2.5 py-2.5 text-sm text-slate-700 hover:text-blue-600">
                            <i class="${fileIcon(f.name, f.folder)} w-4 text-center flex-shrink-0 mt-0.5"></i><span class="min-w-0 break-words">${esc(f.name)}</span></a>
                        ${dl ? `<a href="${dl}" target="_blank" rel="noopener" title="${L('다운로드', 'Download')}" aria-label="${esc(L(`${f.name} 다운로드`, `Download ${f.name}`))}" class="flex-shrink-0 w-8 h-8 mt-1 grid place-items-center rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-50"><i class="fa-solid fa-download text-xs"></i></a>` : ''}
                    </li>`;
        };
        const rows = files.slice(0, DRIVE_FILES_SHOWN).map(row).join('');
        const rest = files.slice(DRIVE_FILES_SHOWN);
        // 나머지 파일은 <details>로 접어 두고 '외 N개 더 보기'를 누르면 펼친다(목록을 다시 그려도 별도 이벤트 연결이 필요 없다).
        const more = rest.length ? `
                    <details class="drive-more border-t border-slate-50">
                        <summary class="list-none cursor-pointer select-none py-2.5 text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1.5">
                            <i class="fa-solid fa-chevron-down text-[10px] drive-more-icon"></i>
                            <span class="drive-more-closed">${L(`외 ${rest.length}개 더 보기`, `Show ${rest.length} more`)}</span><span class="drive-more-open">${L('접기', 'Show less')}</span>
                        </summary>
                        <ul class="divide-y divide-slate-50 border-t border-slate-50">${rest.map(row).join('')}</ul>
                    </details>` : '';
        return `
            <article class="col-span-full rounded-2xl bg-slate-50 border border-slate-100 p-4 space-y-2">
                ${link.title && link.title !== catOf(link) ? `<h4 class="font-bold text-slate-800 text-sm">${esc(link.title)}</h4>` : ''}
                ${link.summary ? `<p class="text-slate-600 text-xs leading-relaxed">${esc(link.summary)}</p>` : ''}
                <div class="rounded-xl bg-white border border-slate-100 px-4">
                    <div class="text-[11px] font-semibold text-slate-400 pt-3">${L(`첨부파일 ${files.length}개`, `${files.length} attachment${files.length === 1 ? '' : 's'}`)}</div>
                    <ul class="divide-y divide-slate-50">${rows}</ul>
                    ${more || '<div class="pb-1"></div>'}
                </div>
            </article>`;
    }

    function linkCard(link) {
        const tags = (link.tags || []).map((t) =>
            `<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px]">#${esc(t)}</span>`).join('');
        const footer = `
            <div class="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                <span class="min-w-0 break-words">${esc(link.site || '')}</span>
                <span class="flex-shrink-0">${fmtDate(link.addedAt)}</span>
            </div>`;

        if (link.type === 'gdrive' && /^[\w-]{10,}$/.test(link.driveId || '')) return driveCard(link);

        if (link.type === 'youtube' && /^[\w-]{6,}$/.test(link.videoId || '')) {
            return `
                <article class="rounded-2xl bg-slate-50 border border-slate-100 overflow-hidden flex flex-col">
                    <div class="relative w-full aspect-video bg-black">
                        <iframe class="absolute inset-0 w-full h-full" loading="lazy"
                                src="https://www.youtube-nocookie.com/embed/${link.videoId}"
                                title="${esc(link.title)}" frameborder="0"
                                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
                    </div>
                    <div class="p-4 space-y-2 flex-1 flex flex-col">
                        <span class="self-start text-[10px] font-semibold bg-red-100 text-red-600 px-2 py-0.5 rounded-full"><i class="fa-brands fa-youtube mr-1"></i>${esc(groupLabel(catOf(link)))}</span>
                        <a href="${safeUrl(link.url)}" target="_blank" rel="noopener" class="font-bold text-slate-800 text-sm leading-snug hover:text-blue-600 line-clamp-2">${esc(link.title)}</a>
                        ${link.summary ? `<p class="text-slate-600 text-xs leading-relaxed line-clamp-3">${esc(link.summary)}</p>` : ''}
                        ${tags ? `<div class="flex flex-wrap gap-1">${tags}</div>` : ''}
                        <div class="mt-auto pt-1">${footer}</div>
                    </div>
                </article>`;
        }

        const badge = link.type === 'blog'
            ? `<span class="text-[10px] font-semibold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full"><i class="fa-solid fa-pen-nib mr-1"></i>${esc(groupLabel(catOf(link)))}</span>`
            : `<span class="text-[10px] font-semibold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full"><i class="fa-solid fa-link mr-1"></i>${esc(groupLabel(catOf(link)))}</span>`;
        return `
            <article class="rounded-2xl bg-slate-50 border border-slate-100 hover:border-blue-200 overflow-hidden flex flex-col transition-all">
                ${link.image ? `
                    <a href="${safeUrl(link.url)}" target="_blank" rel="noopener" class="block w-full aspect-video bg-slate-100 overflow-hidden">
                        <img src="${safeUrl(link.image)}" alt="" loading="lazy" referrerpolicy="no-referrer"
                             onerror="this.parentElement.remove()" class="w-full h-full object-cover hover:scale-105 transition-transform duration-300">
                    </a>` : ''}
                <div class="p-4 space-y-2 flex-1 flex flex-col">
                    <span class="self-start">${badge}</span>
                    <a href="${safeUrl(link.url)}" target="_blank" rel="noopener" class="font-bold text-slate-800 text-sm leading-snug hover:text-blue-600 line-clamp-2">${esc(link.title)}</a>
                    ${link.summary ? `<p class="text-slate-600 text-xs leading-relaxed line-clamp-4">${esc(link.summary)}</p>` : ''}
                    ${tags ? `<div class="flex flex-wrap gap-1">${tags}</div>` : ''}
                    <div class="mt-auto pt-1 space-y-2">
                        ${footer}
                        <a href="${safeUrl(link.url)}" target="_blank" rel="noopener" class="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700">
                            ${L('원문 보기', 'View original')} <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i></a>
                    </div>
                </div>
            </article>`;
    }

    function filteredLinks() {
        const q = linkState.query.trim().toLowerCase();
        return linkState.all.filter((l) =>
            (linkState.category === '전체' || catOf(l) === linkState.category) &&
            (linkState.sub === '전체' || (l.sub || '') === linkState.sub) &&
            (!q || [l.title, l.summary, l.site, l.sub, ...(l.tags || [])].join(' ').toLowerCase().includes(q)));
    }

    const tabClass = (active) => `px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${active ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700'}`;

    // 분류 안의 세부분류 순서: 관리자가 정한 순서 → 링크에만 있는 이름
    function subsOf(group, links) {
        const configured = groupConfig(group).subs || [];
        const extra = [...new Set(links.map((l) => l.sub || '').filter((x) => x && !configured.includes(x)))];
        return [...configured, ...extra];
    }

    function renderLinkFilters() {
        const box = document.getElementById('linkFilters');
        const groups = GROUP_NAMES.filter((g) => linkState.all.some((l) => catOf(l) === g));
        box.innerHTML = ['전체', ...groups].map((c) => {
            const count = c === '전체' ? linkState.all.length : linkState.all.filter((l) => catOf(l) === c).length;
            const active = c === linkState.category;
            return `<button type="button" data-cat="${esc(c)}" class="${tabClass(active)}">
                        ${esc(groupLabel(c))} <span class="${active ? 'text-blue-100' : 'text-slate-400'}">${count}</span></button>`;
        }).join('');

        const subBox = document.getElementById('linkSubFilters');
        const inGroup = linkState.category === '전체' ? [] : linkState.all.filter((l) => catOf(l) === linkState.category);
        const subs = subsOf(linkState.category, inGroup).filter((x) => inGroup.some((l) => (l.sub || '') === x));
        subBox.classList.toggle('hidden', !subs.length);
        subBox.innerHTML = subs.length
            ? ['전체', ...subs].map((x) => {
                const active = x === linkState.sub;
                const count = x === '전체' ? inGroup.length : inGroup.filter((l) => (l.sub || '') === x).length;
                return `<button type="button" data-sub="${esc(x)}" class="${tabClass(active)} !py-1">
                            ${esc(subLabel(x))} <span class="${active ? 'text-blue-100' : 'text-slate-400'}">${count}</span></button>`;
            }).join('')
            : '';
    }

    function sortItems(entries, mode) {
        const by = {
            newest: (a, b) => String(b.l.addedAt || '').localeCompare(String(a.l.addedAt || '')),
            oldest: (a, b) => String(a.l.addedAt || '').localeCompare(String(b.l.addedAt || '')),
            title: (a, b) => String(a.l.title || '').localeCompare(String(b.l.title || ''), 'ko'),
            manual: () => 0,
        }[mode] || (() => 0);
        return entries.slice().sort((a, b) => by(a, b) || a.i - b.i);
    }

    function renderLinks() {
        const list = document.getElementById('linkList');
        const more = document.getElementById('linkMore');
        const items = filteredLinks();
        renderLinkFilters();
        if (!items.length) {
            list.innerHTML = `<p class="col-span-full text-xs text-slate-400 text-center py-8">${linkState.all.length ? L('조건에 맞는 링크가 없습니다.', 'No links match your filters.') : L('아직 저장된 링크가 없습니다.', 'No links saved yet.')}</p>`;
            more.classList.add('hidden');
            return;
        }
        // 분류 순서 → (세부분류 없음, 관리자가 정한 세부분류 순서) → 분류별로 정한 정렬 방식
        const entries = items.map((l, i) => ({ l, i }));
        const ordered = [];
        for (const g of GROUP_NAMES) {
            const inGroup = entries.filter((x) => catOf(x.l) === g);
            if (!inGroup.length) continue;
            const mode = groupConfig(g).sort;
            for (const sub of ['', ...subsOf(g, inGroup.map((x) => x.l))]) {
                sortItems(inGroup.filter((x) => (x.l.sub || '') === sub), mode).forEach((x) => ordered.push({ l: x.l, g, sub }));
            }
        }
        let html = '';
        let lastGroup = null;
        let lastSub = null;
        for (const { l, g, sub } of ordered.slice(0, linkState.shown)) {
            if (g !== lastGroup) {
                html += `<div class="col-span-full flex items-center gap-2 ${lastGroup === null ? '' : 'mt-3'}">
                    <h3 class="text-sm font-bold text-slate-700">${esc(groupLabel(g))}</h3>
                    <span class="text-[11px] text-slate-400">${items.filter((x) => catOf(x) === g).length}</span>
                    <span class="flex-1 h-px bg-slate-100"></span></div>`;
                lastGroup = g;
                lastSub = '';
            }
            if (sub !== lastSub && sub) {
                html += `<div class="col-span-full flex items-center gap-2 pl-1">
                    <h4 class="text-xs font-semibold text-slate-500"><i class="fa-solid fa-angle-right mr-1 text-slate-300"></i>${esc(subLabel(sub))}</h4>
                    <span class="text-[11px] text-slate-400">${items.filter((x) => catOf(x) === g && (x.sub || '') === sub).length}</span></div>`;
            }
            lastSub = sub;
            html += linkCard(l);
        }
        list.innerHTML = html;
        more.classList.toggle('hidden', ordered.length <= linkState.shown);
    }

    let linksLoaded = false;

    async function initLinks() {
        const list = document.getElementById('linkList');
        if (!list) return;
        document.getElementById('linkFilters').addEventListener('click', (e) => {
            const btn = e.target.closest('button[data-cat]');
            if (!btn) return;
            linkState.category = btn.dataset.cat;
            linkState.sub = '전체';
            linkState.shown = LINKS_PAGE_SIZE;
            renderLinks();
        });
        document.getElementById('linkSubFilters').addEventListener('click', (e) => {
            const btn = e.target.closest('button[data-sub]');
            if (!btn) return;
            linkState.sub = btn.dataset.sub;
            linkState.shown = LINKS_PAGE_SIZE;
            renderLinks();
        });
        document.getElementById('linkSearch').addEventListener('input', (e) => {
            linkState.query = e.target.value;
            linkState.shown = LINKS_PAGE_SIZE;
            renderLinks();
        });
        document.getElementById('linkMore').addEventListener('click', () => {
            linkState.shown += LINKS_PAGE_SIZE;
            renderLinks();
        });
        try {
            linkState.categories = await fetchJson('data/link-categories.json');
        } catch {}
        try {
            linkState.all = await fetchJson('data/links.json');
        } catch (e) {
            console.warn(e);
        }
        linksLoaded = true;
        renderLinks();
    }

    // ---------- 버전 · 업데이트 내역 · 자동 업데이트 안내 ----------

    let versionInfo = null;

    function renderChangelog() {
        const box = document.getElementById('changelogList');
        if (!versionInfo) return;
        box.innerHTML = (versionInfo.changelog || []).map((entry) => `
            <div class="space-y-1.5">
                <div class="flex items-center gap-2">
                    <span class="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">v${esc(entry.version)}</span>
                    <span class="text-[11px] text-slate-400">${esc(entry.date)}</span>
                </div>
                <ul class="list-disc pl-5 text-xs text-slate-600 space-y-1">
                    ${(entry.items || []).map((i) => `<li>${esc(i)}</li>`).join('')}
                </ul>
            </div>`).join('');
    }

    async function checkVersion() {
        try {
            versionInfo = await fetchJson(`version.json?t=${Date.now()}`);
            renderChangelog();
            // 배포된 버전이 지금 보고 있는 페이지보다 새로우면 새로고침을 안내한다.
            if (versionInfo.version && versionInfo.version !== SITE_VERSION) {
                document.getElementById('updateBannerVersion').textContent = `v${versionInfo.version}`;
                document.getElementById('updateBanner').classList.remove('hidden');
            }
        } catch (e) {
            console.warn(e);
        }
    }

    function initVersion() {
        document.querySelectorAll('[data-site-version]').forEach((el) => { el.textContent = `v${SITE_VERSION}`; });
        const modal = document.getElementById('changelogModal');
        document.getElementById('changelogBtn').addEventListener('click', () => modal.classList.remove('opacity-0', 'pointer-events-none'));
        modal.addEventListener('click', (e) => {
            if (e.target === modal || e.target.closest('[data-close]')) modal.classList.add('opacity-0', 'pointer-events-none');
        });
        document.getElementById('updateReloadBtn').addEventListener('click', () => location.reload());
        checkVersion();
        setInterval(checkVersion, 10 * 60 * 1000);
        document.addEventListener('visibilitychange', () => { if (!document.hidden) checkVersion(); });
    }

    // ---------- 페이지 구분 (주소 #profile · #apps · #links, 뒤로가기는 직전 페이지) ----------

    // ---------- 게시판: 공지(data/notices.json) + 방문자 글(구글 설문지 → 응답 시트) ----------

    const BOARD_PAGE_SIZE = 10;
    let boardConfig = null;
    let boardPosts = [];
    let boardShown = BOARD_PAGE_SIZE;
    let boardLoaded = false;   // 글 목록을 한 번이라도 제대로 읽었는지 (언어 전환 때 다시 읽을지 결정)

    let noticesCache = null;

    async function renderNotices() {
        if (!document.getElementById('noticeList')) return;
        let notices = [];
        try {
            notices = await fetchJson('data/notices.json');
        } catch {}
        noticesCache = Array.isArray(notices) ? notices : [];
        drawNotices();
    }

    // 영문 화면에서는 공지의 titleEn·bodyEn 을 쓰고, 없으면 한국어 원문을 보여준다.
    function drawNotices() {
        const box = document.getElementById('noticeList');
        if (!box || !noticesCache) return;
        const notices = noticesCache.slice();
        notices.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || String(b.createdAt).localeCompare(String(a.createdAt)));
        box.innerHTML = notices.length
            ? notices.map((n) => `
                <li>
                    <details class="group py-3">
                        <summary class="flex items-center gap-2 cursor-pointer list-none">
                            ${n.pinned ? `<span class="text-[10px] px-1.5 py-0.5 rounded bg-violet-100 text-violet-700 font-semibold flex-shrink-0">${L('고정', 'Pinned')}</span>` : ''}
                            <span class="flex-1 min-w-0 text-sm font-semibold text-slate-800 break-words">${esc(L(n.title, n.titleEn || n.title))}</span>
                            <span class="text-[11px] text-slate-400 flex-shrink-0">${fmtDate(n.createdAt)}</span>
                            <i class="fa-solid fa-chevron-down text-[10px] text-slate-400 transition-transform group-open:rotate-180"></i>
                        </summary>
                        ${n.body ? `<p class="mt-2 text-sm text-slate-600 leading-relaxed whitespace-pre-line break-words">${esc(L(n.body, n.bodyEn || n.body))}</p>` : ''}
                    </details>
                </li>`).join('')
            : `<li class="text-xs text-slate-400 text-center py-6">${L('아직 공지가 없습니다.', 'No notices yet.')}</li>`;
    }

    const sheetId = (url) => (String(url || '').match(/\/spreadsheets\/d\/([\w-]{20,})/) || [])[1] || null;

    function formEmbedUrl(url) {
        try {
            const u = new URL(url);
            if (u.hostname !== 'docs.google.com' || !u.pathname.startsWith('/forms/d/')) return null;
            u.pathname = u.pathname.replace(/\/(viewform|edit|formResponse)?\/?$/, '/viewform');
            u.search = '?embedded=true';
            u.hash = '';
            return u.toString();
        } catch {
            return null;
        }
    }

    // 공개된 시트는 Google Visualization 응답(JSONP)으로 읽는다. CORS·API 키가 필요 없다.
    let sheetSeq = 0;
    function loadSheet(id) {
        return new Promise((resolve, reject) => {
            const cb = `__boardSheet${Date.now()}_${++sheetSeq}`;
            const script = document.createElement('script');
            const done = () => { delete window[cb]; script.remove(); clearTimeout(timer); };
            const timer = setTimeout(() => { done(); reject(new Error('timeout')); }, 15000);
            window[cb] = (res) => {
                done();
                if (res?.status === 'error') reject(new Error('sheet'));
                else resolve(res.table);
            };
            script.onerror = () => { done(); reject(new Error('network')); };
            script.src = `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?headers=1&tqx=responseHandler:${cb}&_=${Date.now()}`;
            document.head.appendChild(script);
        });
    }

    const cellText = (c) => (c == null ? '' : String(c.f ?? c.v ?? '').trim());

    function cellTime(c) {
        const m = String(c?.v ?? '').match(/^Date\((\d+),(\d+),(\d+)(?:,(\d+),(\d+)(?:,(\d+))?)?\)$/);
        return m ? new Date(m[1], m[2], m[3], m[4] || 0, m[5] || 0, m[6] || 0) : null;
    }

    // 시트 행의 타임스탬프로 글·댓글 ID를 만든다(같은 초에 둘이면 뒤에 번호를 붙인다).
    const dateKey = (c) => {
        const m = String(c?.v ?? '').match(/^Date\((\d+),(\d+),(\d+)(?:,(\d+),(\d+)(?:,(\d+))?)?\)$/);
        return m ? m.slice(1, 7).map((x) => x || '0').join('-') : '';
    };
    const withIds = (rows) => {
        const seen = {};
        rows.forEach((r) => { seen[r.id] = (seen[r.id] || 0) + 1; if (seen[r.id] > 1) r.id += `~${seen[r.id]}`; });
        return rows;
    };
    const FMT_TIME = (t) => `${fmtDate(t)} ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;

    function tableToPosts(table, moderation) {
        const labels = table.cols.map((c) => String(c.label || '').trim().toLowerCase());
        const find = (words, fallback) => {
            const i = labels.findIndex((l) => words.some((w) => l.includes(w)));
            return i >= 0 ? i : fallback;
        };
        const iTime = find(['타임스탬프', 'timestamp'], 0);
        const iName = find(['이름', '닉네임', 'name'], 1);
        const iBody = find(['내용', '글', 'message', 'content'], 2);
        const iShow = find(['공개', 'approve'], -1);
        const iHide = find(['숨김', 'hide'], -1);
        return withIds(table.rows
            .map((r) => r.c || [])
            .filter((c) => cellText(c[iBody]))
            .filter((c) => !(iHide >= 0 && cellText(c[iHide])))
            .filter((c) => !moderation || (iShow >= 0 && /^(o|y|yes|공개|ㅇ|v|✔|true)$/i.test(cellText(c[iShow]))))
            .map((c) => ({ id: dateKey(c[iTime]), time: cellTime(c[iTime]), timeText: cellText(c[iTime]), name: cellText(c[iName]) || '방문자', body: cellText(c[iBody]).slice(0, 3000) })))
            .sort((a, b) => (b.time || 0) - (a.time || 0));
    }

    // ---------- 좋아요·싫어요·댓글 (반응용 구글 설문지 + 응답 시트) ----------
    // 한 행 = 종류(좋아요/싫어요/취소좋아요/취소싫어요/댓글), 글ID, 상위ID(대댓글일 때 댓글 ID), 이름, 내용.
    let actRows = [];
    let actPending = [];
    let actPendingBase = 0;
    let actPendingAt = 0;
    let lastSendAt = 0;
    const openThreads = new Set();
    const replyDraft = {};   // 루트 댓글 ID -> 답글 칸에 미리 넣을 말
    const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
    const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
    const hiddenIds = () => new Set(boardConfig?.hidden || []);
    const actEnabled = () => !!(boardConfig?.activity?.formUrl && boardConfig.activity.entries && sheetId(boardConfig.activity.sheetUrl));

    function tableToActivity(table) {
        const labels = table.cols.map((c) => String(c.label || '').trim().toLowerCase());
        const find = (words, fallback) => {
            const i = labels.findIndex((l) => words.some((w) => l.includes(w)));
            return i >= 0 ? i : fallback;
        };
        const iTime = find(['타임스탬프', 'timestamp'], 0);
        const iType = find(['종류', 'type'], 1);
        const iPost = find(['글id', '글 id', 'post'], 2);
        const iParent = find(['상위', 'parent'], 3);
        const iName = find(['이름', 'name'], 4);
        const iBody = find(['내용', 'content', 'body'], 5);
        const iHide = find(['숨김', 'hide'], -1);
        return withIds(table.rows.map((r) => r.c || [])
            .filter((c) => cellText(c[iType]) && !(iHide >= 0 && cellText(c[iHide])))
            .map((c) => ({
                id: dateKey(c[iTime]), time: cellTime(c[iTime]), timeText: cellText(c[iTime]),
                type: cellText(c[iType]), post: cellText(c[iPost]), parent: cellText(c[iParent]),
                name: cellText(c[iName]) || '방문자', body: cellText(c[iBody]).slice(0, 500),
            })));
    }

    // 글 하나의 반응 수와 댓글 트리를 계산한다.
    function activityOf(postId) {
        const hidden = hiddenIds();
        const rows = actRows.concat(actPending).filter((r) => r.post === postId);
        let like = 0;
        let dislike = 0;
        const comments = [];
        rows.forEach((r) => {
            if (r.type === '좋아요') like++;
            else if (r.type === '취소좋아요') like--;
            else if (r.type === '싫어요') dislike++;
            else if (r.type === '취소싫어요') dislike--;
            else if (r.type === '댓글' && r.body && !hidden.has(r.id)) comments.push(r);
        });
        const top = comments.filter((c) => !c.parent).sort((a, b) => (a.time || 0) - (b.time || 0));
        const replies = {};
        comments.filter((c) => c.parent).forEach((c) => { (replies[c.parent] = replies[c.parent] || []).push(c); });
        const total = top.length + top.reduce((n, c) => n + (replies[c.id] || []).length, 0);
        return { like: Math.max(like, 0), dislike: Math.max(dislike, 0), top, replies, total };
    }

    const timeLabel = (r) => (r.time ? FMT_TIME(r.time) : r.pending ? L('방금', 'just now') : esc(r.timeText));
    // 이름을 비운 글·댓글은 '방문자'로 저장되므로 화면에서만 영어로 바꾼다.
    const who = (name) => (name === '방문자' ? L('방문자', 'Visitor') : name);

    function composeHtml(postId, parentId, prefill) {
        const name = lsGet('hdlee_board_name', '');
        return `
            <form data-compose data-post="${esc(postId)}" data-parent="${esc(parentId || '')}" class="mt-2 space-y-1.5">
                <input name="name" type="text" maxlength="30" value="${esc(name)}" placeholder="${L('이름 (비워 두면 방문자)', 'Name (optional)')}" class="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-400">
                <textarea name="body" rows="2" maxlength="500" required placeholder="${parentId ? L('답글을 입력하세요', 'Write a reply') : L('댓글을 입력하세요', 'Write a comment')}" class="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-400 resize-y">${esc(prefill || '')}</textarea>
                <div class="flex justify-end gap-1.5">
                    ${parentId ? `<button type="button" data-reply-cancel="${esc(parentId)}" class="text-[11px] px-3 py-1.5 rounded-lg bg-slate-100 text-slate-500">${L('취소', 'Cancel')}</button>` : ''}
                    <button type="submit" class="text-[11px] px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-medium">${L('등록', 'Post')}</button>
                </div>
            </form>`;
    }

    function commentHtml(c, postId, replies, isReply, rootId) {
        const canReply = !c.pending;
        const rid = isReply ? rootId : c.id;
        return `
            <li class="py-2">
                <div class="flex items-center gap-2 text-[11px]">
                    <span class="font-semibold text-slate-700 break-words min-w-0">${esc(who(c.name).slice(0, 30))}</span>
                    <span class="text-slate-400 flex-shrink-0">${timeLabel(c)}</span>
                </div>
                <p class="text-xs text-slate-600 leading-relaxed whitespace-pre-line break-words">${esc(c.body)}</p>
                ${canReply ? `<button type="button" data-reply="${esc(rid)}" data-reply-to="${esc(isReply ? c.name : '')}" class="text-[11px] text-violet-600 hover:underline mt-0.5">${L('답글', 'Reply')}</button>` : ''}
                ${!isReply && c.id in replyDraft ? composeHtml(postId, c.id, replyDraft[c.id]) : ''}
                ${!isReply && (replies[c.id] || []).length ? `<ul class="mt-1 ml-3 pl-3 border-l border-slate-200">${replies[c.id].sort((a, b) => (a.time || 0) - (b.time || 0)).map((r) => commentHtml(r, postId, replies, true, c.id)).join('')}</ul>` : ''}
            </li>`;
    }

    function actionBarHtml(p) {
        if (!actEnabled()) return '';
        const a = activityOf(p.id);
        const mine = lsGet('hdlee_board_react', {})[p.id];
        const open = openThreads.has(p.id);
        const btn = (kind, icon, n, on) => `<button type="button" data-react="${kind}" class="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full border ${on ? 'bg-violet-600 border-violet-600 text-white' : 'bg-white border-slate-200 text-slate-500 hover:border-violet-300'}"><i class="fa-regular ${icon}"></i> ${n}</button>`;
        return `
            <div class="pl-9 mt-2 flex items-center gap-2">
                ${btn('좋아요', 'fa-thumbs-up', a.like, mine === '좋아요')}
                ${btn('싫어요', 'fa-thumbs-down', a.dislike, mine === '싫어요')}
                <button type="button" data-thread-toggle class="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full border ${open ? 'border-violet-300 text-violet-700 bg-violet-50' : 'bg-white border-slate-200 text-slate-500 hover:border-violet-300'}"><i class="fa-regular fa-comment"></i> ${L('댓글', 'Comments')} ${a.total}</button>
            </div>
            ${open ? `<div class="pl-9 mt-2">
                ${a.top.length ? `<ul class="divide-y divide-slate-100">${a.top.map((c) => commentHtml(c, p.id, a.replies, false)).join('')}</ul>` : `<p class="text-[11px] text-slate-400">${L('첫 댓글을 남겨 보세요.', 'Be the first to comment.')}</p>`}
                ${composeHtml(p.id, '', '')}
            </div>` : ''}`;
    }

    const safeBar = (p) => { try { return actionBarHtml(p); } catch (e) { console.error('board bar', e); return ''; } };

    function postHtml(p) {
        return `
            <li class="py-4" data-post-id="${esc(p.id)}">
                <div class="flex items-center gap-2 mb-1.5">
                    <span class="w-7 h-7 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center text-[11px] font-bold flex-shrink-0">${esc(who(p.name).slice(0, 1))}</span>
                    <span class="min-w-0 text-sm font-semibold text-slate-800 break-words">${esc(who(p.name).slice(0, 30))}</span>
                    <span class="text-[11px] text-slate-400 ml-auto flex-shrink-0">${p.time ? FMT_TIME(p.time) : esc(p.timeText)}</span>
                </div>
                <p class="text-sm text-slate-600 leading-relaxed whitespace-pre-line break-words pl-9">${esc(p.body)}</p>
                ${safeBar(p)}
            </li>`;
    }

    function refreshPost(id) {
        const post = boardPosts.find((p) => p.id === id);
        const li = [...document.querySelectorAll('#boardPostList [data-post-id]')].find((e) => e.dataset.postId === id);
        if (post && li) li.outerHTML = postHtml(post);
    }

    async function loadActivity() {
        if (!actEnabled()) return;
        const status = document.getElementById('boardActStatus');
        const say = (t) => { if (status) status.textContent = t; };
        try {
            const table = await loadSheet(sheetId(boardConfig.activity.sheetUrl));
            actRows = tableToActivity(table);
            say(L(`반응 기록 ${actRows.length}건 읽음 (열: ${table.cols.map((c) => c.label || '(빈칸)').join(', ')})`,
                `Loaded ${actRows.length} reaction records (columns: ${table.cols.map((c) => c.label || '(blank)').join(', ')})`));
            if (actPending.length && (actRows.length >= actPendingBase + actPending.length || Date.now() - actPendingAt > 40000)) actPending = [];
            const busy = document.activeElement?.closest?.('[data-compose]');
            document.querySelectorAll('#boardPostList [data-post-id]').forEach((li) => {
                if (busy && li.contains(busy)) return;
                refreshPost(li.dataset.postId);
            });
        } catch (e) {
            console.error('board activity', e);
            say(L(`반응 시트 읽기 실패: ${e.message} — 시트 공유가 '링크가 있는 모든 사용자(뷰어)'인지 확인하세요.`,
                `Could not read reactions: ${e.message}`));
        }
    }

    // 설문지에 몰래 제출한다(응답 내용은 읽을 수 없어 성공 여부는 알 수 없다). 화면에는 바로 반영해 둔다.
    async function sendActivity(row) {
        const a = boardConfig.activity;
        const fields = { type: row.type, post: row.post, parent: row.parent || '', name: row.name || '', body: row.body || '' };
        if (!actPending.length) { actPendingBase = actRows.length; actPendingAt = Date.now(); }
        actPending.push({ ...row, id: `p${Date.now()}${Math.random().toString(36).slice(2, 5)}`, name: row.name || '방문자', time: null, pending: true });
        // 브라우저의 일반 폼 전송을 숨은 프레임으로 보낸다(설문지 화면에서 '제출'을 누르는 것과 같은 방식).
        // 연속 전송(취소+새 반응)이 서로를 끊지 않도록 전송마다 프레임을 따로 만든다.
        const frameName = `boardActFrame${Date.now()}${Math.random().toString(36).slice(2, 5)}`;
        const frame = document.createElement('iframe');
        frame.name = frameName;
        frame.title = '';
        frame.hidden = true;
        document.body.appendChild(frame);
        setTimeout(() => frame.remove(), 20000);
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = a.formUrl;
        form.target = frameName;
        form.acceptCharset = 'utf-8';
        form.hidden = true;
        Object.entries(fields).forEach(([k, v]) => {
            if (!v || !a.entries[k]) return;
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = a.entries[k];
            input.value = v;
            form.appendChild(input);
        });
        document.body.appendChild(form);
        form.submit();
        setTimeout(() => form.remove(), 3000);
        [4000, 10000, 20000].forEach((ms) => setTimeout(loadActivity, ms));
    }

    function throttled() {
        if (Date.now() - lastSendAt < 3000) {
            if (window.showToast) window.showToast(L('잠시 후 다시 눌러 주세요.', 'Please wait a moment and try again.'));
            return true;
        }
        lastSendAt = Date.now();
        return false;
    }

    async function onReact(postId, kind) {
        if (throttled()) return;
        const store = lsGet('hdlee_board_react', {});
        const cur = store[postId];
        if (cur === kind) {
            delete store[postId];
            lsSet('hdlee_board_react', store);
            await sendActivity({ type: `취소${kind}`, post: postId });
        } else {
            if (cur) await sendActivity({ type: `취소${cur}`, post: postId });
            store[postId] = kind;
            lsSet('hdlee_board_react', store);
            await sendActivity({ type: kind, post: postId });
        }
        refreshPost(postId);
    }

    async function onCompose(form) {
        const body = form.elements.body.value.trim();
        const name = form.elements.name.value.trim().slice(0, 30);
        if (!body || throttled()) return;
        lsSet('hdlee_board_name', name);
        const parent = form.dataset.parent;
        delete replyDraft[parent];
        const postId = form.dataset.post;
        openThreads.add(postId);
        await sendActivity({ type: '댓글', post: postId, parent, name, body });
        refreshPost(postId);
    }

    const visiblePosts = () => { const h = hiddenIds(); return boardPosts.filter((p) => !h.has(p.id)); };

    function renderBoardPosts() {
        const box = document.getElementById('boardPostList');
        const all = visiblePosts();
        const list = all.slice(0, boardShown);
        box.innerHTML = all.length
            ? list.map(postHtml).join('') + (all.length > boardShown
                ? `<li class="pt-4 text-center"><button type="button" data-board-more class="text-xs px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium">${L('더 보기', 'Show more')}</button></li>`
                : '')
            : `<li class="text-xs text-slate-400 text-center py-6">${boardConfig?.moderation ? L('아직 공개된 글이 없습니다. 첫 글을 남겨 주세요!', 'No posts are public yet. Be the first to write one!') : L('아직 글이 없습니다. 첫 글을 남겨 주세요!', 'No posts yet. Be the first to write one!')}</li>`;
    }

    async function loadBoardPosts() {
        const box = document.getElementById('boardPostList');
        const id = sheetId(boardConfig?.sheetUrl);
        if (!id) {
            box.innerHTML = `<li class="text-xs text-slate-400 text-center py-6">${L('방문자 게시판을 준비하고 있습니다.', 'The guestbook is being prepared.')}</li>`;
            return;
        }
        box.innerHTML = `<li class="text-xs text-slate-400 text-center py-6"><i class="fa-solid fa-spinner fa-spin mr-1"></i> ${L('불러오는 중...', 'Loading...')}</li>`;
        let table;
        try {
            table = await loadSheet(id);
        } catch (e) {
            console.error('board sheet', e);
            box.innerHTML = `<li class="text-xs text-slate-400 text-center py-6">${L('글 목록을 불러오지 못했습니다. 잠시 후 새로고침해 주세요.', 'Could not load posts. Please refresh in a moment.')}<br><span class="text-[10px]">(${L('시트 읽기 실패', 'sheet error')}: ${esc(e.message)})</span></li>`;
            return;
        }
        try {
            boardPosts = tableToPosts(table, !!boardConfig.moderation);
            boardLoaded = true;
            renderBoardPosts();
        } catch (e) {
            console.error('board render', e);
            box.innerHTML = `<li class="text-xs text-slate-400 text-center py-6">${L('글 목록을 표시하지 못했습니다.', 'Could not display posts.')}<br><span class="text-[10px]">(${L('표시 오류', 'display error')}: ${esc(e.message)})</span></li>`;
            return;
        }
        loadActivity();   // 반응 시트가 늦거나 실패해도 글 목록은 먼저 보여 준다
    }

    async function initBoard() {
        if (!document.getElementById('board')) return;
        renderNotices();
        try {
            boardConfig = await fetchJson('data/board-config.json');
        } catch {
            boardConfig = {};
        }
        const embed = formEmbedUrl(boardConfig.formUrl);
        const writeBtn = document.getElementById('boardWriteBtn');
        writeBtn.classList.toggle('hidden', !embed);
        const box = document.getElementById('boardWriteBox');
        const frame = document.getElementById('boardFormFrame');
        let frameLoads = 0;
        const closeWrite = () => {
            box.classList.add('hidden');
            frame.removeAttribute('src');
        };
        writeBtn.addEventListener('click', () => {
            if (!box.classList.contains('hidden')) return closeWrite();
            frameLoads = 0;
            frame.src = embed;
            box.classList.remove('hidden');
            box.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        // 설문지 화면이 두 번째로 불러와지면(첫 번째는 양식, 두 번째는 '응답이 기록되었습니다') 제출된 것으로 보고 목록으로 돌아온다.
        // 시트에 글이 들어가는 데 몇 초 걸려서 목록을 두 번 읽는다.
        frame.addEventListener('load', () => {
            if (!frame.getAttribute('src') || ++frameLoads < 2) return;
            closeWrite();
            if (window.showToast) window.showToast(L('✅ 글이 등록되었습니다.', '✅ Your post has been submitted.'));
            document.getElementById('boardPostList').scrollIntoView({ behavior: 'smooth', block: 'start' });
            setTimeout(loadBoardPosts, 2000);
            setTimeout(loadBoardPosts, 7000);
        });
        document.getElementById('boardRefreshBtn').addEventListener('click', () => { renderNotices(); loadBoardPosts(); });
        const postList = document.getElementById('boardPostList');
        postList.addEventListener('click', (e) => {
            if (e.target.closest('[data-board-more]')) {
                boardShown += BOARD_PAGE_SIZE;
                return renderBoardPosts();
            }
            const li = e.target.closest('[data-post-id]');
            if (!li) return;
            const id = li.dataset.postId;
            const react = e.target.closest('[data-react]');
            if (react) return onReact(id, react.dataset.react);
            if (e.target.closest('[data-thread-toggle]')) {
                if (openThreads.has(id)) openThreads.delete(id); else openThreads.add(id);
                return refreshPost(id);
            }
            const reply = e.target.closest('[data-reply]');
            if (reply) {
                replyDraft[reply.dataset.reply] = reply.dataset.replyTo ? `@${reply.dataset.replyTo} ` : '';
                return refreshPost(id);
            }
            const cancel = e.target.closest('[data-reply-cancel]');
            if (cancel) {
                delete replyDraft[cancel.dataset.replyCancel];
                refreshPost(id);
            }
        });
        postList.addEventListener('submit', (e) => {
            const form = e.target.closest('[data-compose]');
            if (!form) return;
            e.preventDefault();
            onCompose(form);
        });
        // 관리자 화면(admin.js)이 글·댓글 숨김 목록을 만들 때 쓴다.
        window.hdleeBoard = {
            snapshot: () => ({
                hidden: [...hiddenIds()],
                posts: boardPosts.map((p) => ({ id: p.id, who: p.name, text: p.body, time: p.time ? FMT_TIME(p.time) : p.timeText })),
                comments: actRows.filter((r) => r.type === '댓글' && r.body).map((r) => ({ id: r.id, post: r.post, who: r.name, text: r.body, time: r.time ? FMT_TIME(r.time) : r.timeText })),
            }),
        };
        loadBoardPosts();
    }

    // ---------- 방문자 수 (구글 애널리틱스: data/analytics.json 의 측정 ID로 켠다) ----------

    async function initAnalytics() {
        let id = '';
        try {
            id = ((await fetchJson('data/analytics.json')).ga || '').trim().toUpperCase();
        } catch {}
        if (!/^G-[A-Z0-9]{4,20}$/.test(id) || ['localhost', '127.0.0.1'].includes(location.hostname)) return;
        const script = document.createElement('script');
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
        document.head.appendChild(script);
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
        window.gtag('config', id);
    }

    const PAGES = { profile: 'Experience', apps: 'My Apps', links: 'Resources', board: 'Board' };
    const BASE_TITLE = document.title;
    const baseTitle = () => window.hdleeI18n?.t('site.title', BASE_TITLE) ?? BASE_TITLE;

    function route(keepScroll) {
        const hash = decodeURIComponent(location.hash.slice(1));
        const page = PAGES[hash] ? hash : 'home'; // 주소 뒤에 아무것도 없으면 프로필 카드와 메뉴만 있는 첫 화면
        document.querySelectorAll('[data-page]').forEach((el) => el.classList.toggle('hidden', el.dataset.page !== page));
        document.getElementById('homeLink')?.classList.toggle('hidden', page === 'home');
        document.querySelectorAll('[data-nav]').forEach((el) => {
            const active = el.dataset.nav === page;
            el.classList.toggle('ring-2', active);
            el.classList.toggle('ring-blue-500', active);
            el.classList.toggle('bg-blue-50', active);
            el.classList.toggle('bg-white', !active);
            if (active) el.setAttribute('aria-current', 'page');
            else el.removeAttribute('aria-current');
        });
        document.title = page === 'home' ? baseTitle() : `${PAGES[page]} - ${baseTitle()}`;
        if (keepScroll !== true) window.scrollTo(0, 0);
    }

    // 관리자가 올린 프로필 사진·이력서는 수정 시각을 주소 뒤에 붙여 캐시를 피한다. 없으면 기본 파일(Study2.png, resume.pdf, resume-en.pdf)을 쓴다.
    async function initProfile() {
        try {
            const info = await fetchJson('data/profile.json');
            const img = document.getElementById('profilePhoto');
            if (info.photo && /^assets\/[\w.-]+$/.test(info.photo) && img) img.src = `${info.photo}?v=${encodeURIComponent(info.photoUpdatedAt || '')}`;
            const link = document.getElementById('resumeLink');
            if (info.resumeUpdatedAt && link) link.href = `resume.pdf?v=${encodeURIComponent(info.resumeUpdatedAt)}`;
            const linkEn = document.getElementById('resumeEnLink');
            if (info.resumeEnUpdatedAt && linkEn) linkEn.href = `resume-en.pdf?v=${encodeURIComponent(info.resumeEnUpdatedAt)}`;
        } catch {}
    }

    window.addEventListener('hashchange', () => route());

    // 언어를 바꾸면 이미 불러온 목록을 새 언어로 다시 그린다(다시 내려받지 않음).
    document.addEventListener('hdlee:lang', () => {
        route(true);
        if (appsData) drawApps(); else if (appsFailed) appsError();
        if (linksLoaded) renderLinks();
        drawNotices();
        if (boardLoaded) renderBoardPosts();
        else if (boardConfig) loadBoardPosts();
    });

    document.addEventListener('DOMContentLoaded', () => {
        route();
        renderApps();
        initLinks();
        initProfile();
        initBoard();
        initAnalytics();
        initVersion();
    });
})();
