(function (w) {
  'use strict';

  var PROD_CONFIG_BASE = 'https://ads.bagihepi.com';
  var UMAMI_DIRECT_BASE = 'https://umami.bagihepi.com';
  var CONFIG_PATH = '/landing/config';

  function hasEdgeProxy() {
    var h = w.location.hostname;
    if (h === 'localhost' || h === '127.0.0.1' || h === '0.0.0.0' || h === '') return false;
    if (/\.pages\.dev$/.test(h) || /\.workers\.dev$/.test(h)) return false;
    return true;
  }

  function track(event, data) {
    try {
      if (w.umami && w.umami.track) w.umami.track(event, data);
    } catch (_) {}
  }

  function umamiHost() {
    return hasEdgeProxy() ? '/u' : UMAMI_DIRECT_BASE;
  }

  function loadUmami(websiteId, onReady) {
    if (!websiteId) return;
    var host = umamiHost();
    var s = w.document.createElement('script');
    s.defer = true;
    s.src = host + '/script.js';
    s.setAttribute('data-website-id', websiteId);
    s.setAttribute('data-host-url', host);
    if (typeof onReady === 'function') s.onload = onReady;
    w.document.head.appendChild(s);
  }

  function fetchConfig(domain) {
    var base = hasEdgeProxy() ? '' : PROD_CONFIG_BASE;
    var d = domain || w.location.hostname;
    return fetch(base + CONFIG_PATH + '?domain=' + encodeURIComponent(d))
      .then(function (r) { return r.json(); })
      .then(function (res) { return (res && res.data) || null; })
      .catch(function (e) {
        track('prefetch_failed', { error: String((e && e.message) || e) });
        return null;
      });
  }

  function start(domain, onExposure) {
    var p = fetchConfig(domain);
    p.then(function (cfg) {
      if (cfg) loadUmami(cfg.umamiWebsiteId, onExposure);
    });
    return p;
  }

  function initFacebookPixel(pixelId) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
      n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
      (window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', pixelId);
    window.fbq('track', 'PageView');
  }

  function initTiktokPixel(pixelId) {
    !function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];
      ttq.methods=["page","track","identify","instances","debug","on","off","once",
        "ready","alias","group","enableCookie","disableCookie","holdConsent",
        "revokeConsent","grantConsent"];
      ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};
      for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);
      ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)
        ttq.setAndDefer(e,ttq.methods[n]);return e};
      ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",
        o=n&&n.partner;ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=r;
        ttq._t=ttq._t||{};ttq._t[e]=+new Date;ttq._o=ttq._o||{};ttq._o[e]=n||{};
        n=document.createElement("script");n.type="text/javascript";n.async=!0;
        n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];
        e.parentNode.insertBefore(n,e)};
      ttq.load(pixelId, { disableAutoClickEvent: true });
      ttq.page();
    }(window,document,'ttq');
  }

  function initPixels(params) {
    var fbpixid = (params.get('fbpixid') || '').trim();
    var fbclid = (params.get('fbclid') || '').trim();
    var ttpixid = (params.get('ttpixid') || '').trim();
    var ttclid = (params.get('ttclid') || '').trim();

    var adSource = '';
    if (fbclid || fbpixid) adSource = 'facebook';
    else if (ttclid || ttpixid) adSource = 'tiktok';

    if (adSource === 'facebook' && fbpixid) initFacebookPixel(fbpixid);
    else if (adSource === 'tiktok' && ttpixid) initTiktokPixel(ttpixid);

    return {
      adSource: adSource,
      fbpixid: fbpixid,
      fbclid: fbclid,
      ttpixid: ttpixid,
      ttclid: ttclid
    };
  }

  w.LandingTrack = {
    hasEdgeProxy: hasEdgeProxy,
    track: track,
    loadUmami: loadUmami,
    fetchConfig: fetchConfig,
    start: start,
    initPixels: initPixels
  };
})(window);
