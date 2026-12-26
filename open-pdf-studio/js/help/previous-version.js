// "Vorige versie installeren": opent de releasepagina van Folio in de browser.
// De regels hieronder kiezen een oudere release en haar download; ze doen zelf
// geen verzoek.

// "1.93.1" of "v1.93.1" → [1, 93, 1]; null bij alles wat geen kale
// major.minor.patch is (nightly's, pre-releases met suffix, enz.).
export function parseVersion(s) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(String(s || '').trim());
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

export function compareVersions(a, b) {
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
  }
  return 0;
}

// Kies uit de release-lijst (GitHub-API-vorm) de nieuwste versie < huidig.
// Concepten, pre-releases en niet-semver-tags (nightly) tellen niet mee.
export function findPreviousRelease(releases, currentVersion) {
  const huidig = parseVersion(currentVersion);
  if (!huidig || !Array.isArray(releases)) return null;
  let beste = null;
  let besteV = null;
  for (const r of releases) {
    if (r.draft || r.prerelease) continue;
    const v = parseVersion(r.tag_name);
    if (!v || compareVersions(v, huidig) >= 0) continue;
    if (!besteV || compareVersions(v, besteV) > 0) {
      beste = r;
      besteV = v;
    }
  }
  return beste;
}

// Platform-relevante downloads uit de assets van een release.
export function pickAssets(release) {
  const assets = release?.assets || [];
  const vind = (test) => assets.find((a) => test(a.name || ''))?.browser_download_url || null;
  return {
    winUser: vind((n) => /user-setup\.exe$/i.test(n)),
    winSystem: vind((n) => /x64-setup\.exe$/i.test(n) && !/user/i.test(n)),
    winPortable: vind((n) => /_x64_portable\.zip$/i.test(n)),
    dmg: vind((n) => /\.dmg$/i.test(n)),
    pageUrl: release?.html_url || null,
  };
}

// Kies per platform de beste download-URL. Windows krijgt de
// gebruikersinstaller (geen beheerdersrechten nodig; wie systeembreed wil,
// vindt alles op de release-pagina die als terugval dient). De draagbare
// versie (#881) krijgt de zip, of de release-pagina als die er niet is (een
// release van vóór de zip): nooit een installer.
export function pickDownloadUrl(assets, userAgent, { portable = false } = {}) {
  if (portable) return assets.winPortable || assets.pageUrl;
  const ua = String(userAgent || '').toLowerCase();
  if (ua.includes('mac')) return assets.dmg || assets.pageUrl;
  if (ua.includes('linux')) return assets.pageUrl;
  return assets.winUser || assets.winSystem || assets.pageUrl;
}

// Knopactie. Stippla: geen verzoek naar de GitHub-API; de releasepagina van
// Folio opent in de browser en de gebruiker kiest daar zelf de versie.
export async function installPreviousVersion() {
  const { openExtern } = await import('../core/extern-openen.js');
  const i18next = (await import('i18next')).default;
  // Beheerde modus (OPENAEC_BEHEERD=1): de omgeving regelt de versie.
  const { magMelden } = await import('../core/beheerd.js');
  if (!(await magMelden('vorige-versie'))) {
    window.__TAURI__?.dialog?.message?.(
      i18next.t('ribbon:help.updatesManaged'),
      { title: i18next.t('ribbon:help.previousVersion'), kind: 'info' });
    return;
  }
  const { RELEASES_PAGE } = await import('../stippla/baglantilar.js');
  await openExtern(RELEASES_PAGE);
}
