/** Shared by the server layout (inline script) and the client store. */
export const CONSENT_KEY = "pdh-consent";

/** a choice lasts six months, then we ask again */
export const CONSENT_MAX_AGE = 180 * 24 * 60 * 60 * 1000;

/** Google Tag Manager container, loaded on every page. Tags are managed in Google, not here. */
const GTM_ID = "GTM-P3L5TNLL";

/**
 * Inline, at the top of the head: sets up the tag and Google's consent mode.
 * Everything is off until the visitor says yes; a saved choice is applied here,
 * so returning visitors are counted from the first moment.
 *
 * It then starts Google's script itself. A separate <script async> would be moved
 * above this one by React, and could run before the choice is known.
 */
export const googleTagScript = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}(function(){var a=false,d=false;try{var c=JSON.parse(localStorage.getItem("${CONSENT_KEY}"));if(c&&Date.now()-c.at<${CONSENT_MAX_AGE}){a=c.analytics===true;d=c.ads===true}}catch(e){}a=a?"granted":"denied";d=d?"granted":"denied";gtag("consent","default",{analytics_storage:a,ad_storage:d,ad_user_data:d,ad_personalization:d})})();gtag("js",new Date());(function(){var s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtm.js?id=${GTM_ID}";document.head.appendChild(s)})();`;
