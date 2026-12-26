/**
 * "What's new" in the ribbon and the app menu.
 *
 * Stippla: Folio asks nobody for release notes. Nothing runs at startup, and
 * the button opens the releases page of Folio in the browser.
 * `loadOlderReleases()` stays for WhatsNewDialog, which nothing opens now.
 */

import { fetchReleasePage } from './release-notes.js';
import { shownReleases, mergeReleases } from './release-notes-overzicht.js';
import {
  getReleases, setReleases,
  hasMoreToLoad, setMoreToLoad, isLoadingOlder, setLoadingOlder, setOlderUnavailable
} from '../solid/stores/whatsNewStore.js';
import { openExtern } from '../core/extern-openen.js';
import { RELEASES_PAGE } from '../stippla/baglantilar.js';

let loadedPage = 0;

export async function openWhatsNewManual() {
  await openExtern(RELEASES_PAGE);
}

/**
 * Add the next page of earlier releases to the open window. One request at
 * most per call; a page that cannot be had (no connection and not in the
 * cache) leaves the list as it is and says so.
 */
export async function loadOlderReleases() {
  if (!hasMoreToLoad() || isLoadingOlder()) return;
  setLoadingOlder(true);
  const page = await fetchReleasePage(loadedPage + 1);
  setLoadingOlder(false);
  if (page.offline && page.raw.length === 0) {
    setOlderUnavailable(true);
    return;
  }
  loadedPage += 1;
  setOlderUnavailable(false);
  setReleases(mergeReleases(getReleases(), shownReleases(page.raw, { currentIsPrerelease: false })));
  setMoreToLoad(page.more);
}
