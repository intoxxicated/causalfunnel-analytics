(function () {
  "use strict";

  var STORAGE_KEY = "cf_session_id";
  var ENDPOINT = (function () {
    try {
      var current = document.currentScript;
      if (current && current.src) {
        var u = new URL(current.src);
        return u.origin + "/api/events";
      }
    } catch (_) {}
    return "/api/events";
  })();

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      var r = (Math.random() * 16) | 0;
      var v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function sessionId() {
    try {
      var id = localStorage.getItem(STORAGE_KEY);
      if (!id) {
        id = uuid();
        localStorage.setItem(STORAGE_KEY, id);
      }
      return id;
    } catch (_) {
      // localStorage blocked — fall back to cookie
      var match = document.cookie.match(/(?:^|;\s*)cf_session_id=([^;]+)/);
      if (match) return decodeURIComponent(match[1]);
      var id2 = uuid();
      document.cookie = "cf_session_id=" + encodeURIComponent(id2) + "; path=/; max-age=" + 60 * 60 * 24 * 30;
      return id2;
    }
  }

  var sid = sessionId();

  function send(payload) {
    try {
      var body = JSON.stringify(payload);
      if (navigator.sendBeacon) {
        var blob = new Blob([body], { type: "application/json" });
        if (navigator.sendBeacon(ENDPOINT, blob)) return;
      }
      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body,
        keepalive: true,
        mode: "cors",
      }).catch(function () {});
    } catch (_) {}
  }

  function base() {
    return {
      session_id: sid,
      url: location.href,
      timestamp: new Date().toISOString(),
      viewport_w: window.innerWidth,
      viewport_h: window.innerHeight,
      referrer: document.referrer || undefined,
      user_agent: navigator.userAgent,
    };
  }

  function trackPageView() {
    var ev = base();
    ev.type = "page_view";
    send(ev);
  }

  function trackClick(e) {
    var ev = base();
    ev.type = "click";
    ev.x = Math.round(e.clientX);
    ev.y = Math.round(e.clientY);
    var t = e.target;
    if (t && t.tagName) {
      ev.target_tag = String(t.tagName).toLowerCase();
      var text = (t.innerText || t.textContent || "").trim();
      if (text) ev.target_text = text.slice(0, 120);
    }
    send(ev);
  }

  // Initial page view
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", trackPageView);
  } else {
    trackPageView();
  }

  // SPA navigation support
  var lastUrl = location.href;
  function checkUrl() {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      trackPageView();
    }
  }
  var _push = history.pushState;
  history.pushState = function () {
    var r = _push.apply(this, arguments);
    checkUrl();
    return r;
  };
  var _replace = history.replaceState;
  history.replaceState = function () {
    var r = _replace.apply(this, arguments);
    checkUrl();
    return r;
  };
  window.addEventListener("popstate", checkUrl);

  document.addEventListener("click", trackClick, { capture: true });

  window.__cfAnalytics = { sessionId: sid, endpoint: ENDPOINT };
})();
