/**
 * The landing intro plays once per browser session. This script runs in <head>
 * before first paint and marks <html class="intro-seen"> for visitors who have
 * already seen it, so the server-rendered overlay is hidden by CSS immediately.
 */
export const INTRO_STORAGE_KEY = 'hireme-intro-seen';

export const introBootScript = `(function(){try{if(sessionStorage.getItem('${INTRO_STORAGE_KEY}'))document.documentElement.classList.add('intro-seen');}catch(e){document.documentElement.classList.add('intro-seen');}})();`;
