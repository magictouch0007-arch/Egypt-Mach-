// ==UserScript==
// @name         TikTok Auto Scroll
// @namespace    egypt-mach
// @version      1.0.0
// @description  Automatically moves to the next TikTok video when the current one finishes (tiktok.com in the browser).
// @match        https://www.tiktok.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  const STORAGE_KEY = "tt-auto-scroll-enabled";
  const END_THRESHOLD = 0.35; // seconds before the end that count as "finished"
  const COOLDOWN_MS = 1500; // ignore further triggers right after advancing

  let enabled = readEnabled();
  let lastAdvance = 0;
  const lastTimes = new WeakMap();

  function readEnabled() {
    try {
      return localStorage.getItem(STORAGE_KEY) !== "0";
    } catch (_) {
      return true;
    }
  }

  function saveEnabled(value) {
    try {
      localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
    } catch (_) {
      /* storage unavailable: keep in memory only */
    }
  }

  // ---------- finding the video that is actually playing ----------

  function isVisible(el) {
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const visible = Math.min(r.bottom, vh) - Math.max(r.top, 0);
    return r.height > 0 && visible / r.height > 0.5;
  }

  function currentVideo() {
    const videos = Array.from(document.querySelectorAll("video"));
    return (
      videos.find((v) => !v.paused && isVisible(v)) ||
      videos.find((v) => isVisible(v)) ||
      null
    );
  }

  // ---------- moving to the next video ----------

  function clickNextButton() {
    const selectors = [
      'button[data-e2e="arrow-right"]',
      'button[aria-label*="next" i]',
      '[data-e2e="feed-video-next"]',
    ];
    for (const sel of selectors) {
      const btn = document.querySelector(sel);
      if (btn && !btn.disabled) {
        btn.click();
        return true;
      }
    }
    return false;
  }

  function scrollToNextItem(video) {
    // Walk up until we find an ancestor that has a following sibling (the next feed item).
    let node = video;
    while (node && node !== document.body) {
      const next = node.nextElementSibling;
      if (next && next.querySelector && next.getBoundingClientRect().height > 200) {
        next.scrollIntoView({ behavior: "smooth", block: "start" });
        return true;
      }
      node = node.parentElement;
    }
    return false;
  }

  function pressArrowDown() {
    const opts = { key: "ArrowDown", code: "ArrowDown", keyCode: 40, which: 40, bubbles: true };
    document.dispatchEvent(new KeyboardEvent("keydown", opts));
    document.dispatchEvent(new KeyboardEvent("keyup", opts));
  }

  function advance(video) {
    const now = Date.now();
    if (now - lastAdvance < COOLDOWN_MS) return;
    lastAdvance = now;

    if (clickNextButton()) return;
    if (scrollToNextItem(video)) return;
    pressArrowDown();
  }

  // ---------- detecting the end of a video ----------
  // TikTok videos loop, so "ended" usually never fires. We watch the playhead instead:
  // either it reaches the very end, or it jumps back to the start (a loop happened).

  function onTimeUpdate(e) {
    if (!enabled) return;
    const v = e.target;
    if (!(v instanceof HTMLVideoElement) || v !== currentVideo()) return;

    const prev = lastTimes.get(v) || 0;
    const t = v.currentTime;
    lastTimes.set(v, t);

    const d = v.duration;
    const nearEnd = isFinite(d) && d > 1 && t >= d - END_THRESHOLD;
    const looped = prev > 1 && t < prev - 1 && isFinite(d) && prev >= d - 1.5;

    if (nearEnd || looped) {
      lastTimes.set(v, 0);
      advance(v);
    }
  }

  function onEnded(e) {
    if (!enabled) return;
    if (e.target instanceof HTMLVideoElement && e.target === currentVideo()) advance(e.target);
  }

  // Media events don't bubble, so listen in the capture phase.
  document.addEventListener("timeupdate", onTimeUpdate, true);
  document.addEventListener("ended", onEnded, true);

  // ---------- on/off toggle ----------

  const btn = document.createElement("button");
  btn.type = "button";
  btn.title = "Auto scroll (Alt+A)";
  Object.assign(btn.style, {
    position: "fixed",
    right: "16px",
    bottom: "16px",
    zIndex: "2147483647",
    padding: "8px 14px",
    border: "none",
    borderRadius: "999px",
    font: "600 13px/1.2 system-ui, sans-serif",
    color: "#fff",
    cursor: "pointer",
    boxShadow: "0 2px 8px rgba(0,0,0,.35)",
  });

  function render() {
    btn.textContent = enabled ? "Auto scroll: ON" : "Auto scroll: OFF";
    btn.style.background = enabled ? "#fe2c55" : "#555";
  }

  function toggle() {
    enabled = !enabled;
    saveEnabled(enabled);
    render();
  }

  btn.addEventListener("click", toggle);
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.altKey && (e.key === "a" || e.key === "A" || e.code === "KeyA")) {
        e.preventDefault();
        toggle();
      }
    },
    true
  );

  render();
  (document.body || document.documentElement).appendChild(btn);
})();
