/**
 * The landing intro plays once per browser session. This script runs in <head>
 * before first paint and marks <html class="intro-seen"> for visitors who have
 * already seen it, so the server-rendered overlay is hidden by CSS immediately.
 */
export const INTRO_STORAGE_KEY = 'hireme-intro-seen';

export const introBootScript = `(function(){try{if(sessionStorage.getItem('${INTRO_STORAGE_KEY}'))document.documentElement.classList.add('intro-seen');}catch(e){document.documentElement.classList.add('intro-seen');}})();`;

/**
 * Marks <html class="lite"> on low-end devices or when the user asked to save
 * data, so costly effects (the glass blur) are switched off before first paint.
 */
export const liteBootScript = `(function(){try{var n=navigator,c=n.connection||{};var lite=(n.hardwareConcurrency&&n.hardwareConcurrency<=4)||(n.deviceMemory&&n.deviceMemory<=4)||c.saveData||/(^|-)2g$/.test(c.effectiveType||'');if(lite)document.documentElement.classList.add('lite');}catch(e){}})();`;
