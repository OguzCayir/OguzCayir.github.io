// Visit counting with GoatCounter (no cookies). Nothing is loaded if the visitor has opted out.
(function () {
  const KEY = "skipgc"; // same key GoatCounter's own script checks
  const btn = document.getElementById("stats-toggle");
  const status = document.getElementById("stats-status");
  if (location.hostname !== "oguzcayir.github.io") { btn.parentElement.hidden = true; return; }

  let store = null;
  try { store = window.localStorage; store.getItem(KEY); } catch (e) { store = null; }
  const gpc = navigator.globalPrivacyControl === true;

  // if the choice can't be saved, or the browser sends Global Privacy Control, don't count at all
  const allowed = () => !!store && !gpc && store.getItem(KEY) !== "t";

  let loaded = false;
  function load() {
    if (loaded) return;
    loaded = true;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://gc.zgo.at/count.v5.js";
    s.crossOrigin = "anonymous";
    s.integrity = "sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ";
    s.dataset.goatcounter = "https://oguzcayir.goatcounter.com/count";
    document.body.appendChild(s);
  }

  function track(name) {
    if (!allowed() || !window.goatcounter || !window.goatcounter.count) return false;
    window.goatcounter.count({ path: name, title: name, event: true });
    return true;
  }
  window.trackEvent = track;

  function linkName(a) {
    const href = a.getAttribute("href") || "";
    if (href.endsWith(".pdf")) return "cv-download";
    if (href.startsWith("mailto:")) return "email";
    if (href.includes("linkedin.com")) return "linkedin";
    if (href.startsWith("https://github.com/OguzCayir")) {
      const repo = href.split("/")[4];
      return repo ? "project-" + repo.toLowerCase() : "github-profile";
    }
    return null;
  }
  function onClick(e) {
    if (e.type === "auxclick" && e.button !== 1) return;
    const a = e.target.closest("a[href]");
    const name = a && linkName(a);
    if (name) track(name);
  }
  document.addEventListener("click", onClick);
  document.addEventListener("auxclick", onClick);

  // live demo and command palette
  document.getElementById("reset").addEventListener("click", () => track("demo-new-instance"));
  const front = document.getElementById("front");
  front.addEventListener("click", () => track("demo-pick-point"));
  front.addEventListener("keydown", (e) => { if (e.key.startsWith("Arrow") && !e.repeat) track("demo-pick-point"); });

  // Which section is on screen, and for roughly how long. Sends only fixed steps, once per page load.
  const STEPS = [[2, "seen"], [15, "15s"], [60, "60s"]];
  const IDLE = 30000; // stop the clock if nobody has touched the page for a while
  const zones = [
    ["intro", document.querySelector(".hero")],
    ["research", document.querySelector("#research")],
    ["modules", document.querySelector(".modules")],
    ["route", document.querySelector("#route")],
    ["projects", document.querySelector("#work")],
    ["skills", document.querySelector("#skills")],
    ["outside-work", document.querySelector("#beyond")],
    ["contact", document.querySelector("footer")],
  ].filter((z) => z[1]);
  const secs = {}, sent = {};
  let lastActive = Date.now();
  ["scroll", "pointermove", "pointerdown", "keydown", "touchmove"].forEach((ev) =>
    addEventListener(ev, () => { lastActive = Date.now(); }, { passive: true }));

  function currentZone() {
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    if (atEnd) return "contact";
    const y = innerHeight / 2;
    let found = null; // the last match wins, so modules (inside research) beats research
    zones.forEach(([name, el]) => {
      const r = el.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) found = name;
    });
    return found;
  }
  setInterval(() => {
    if (!allowed() || document.visibilityState !== "visible" || Date.now() - lastActive > IDLE) return;
    const z = currentZone();
    if (!z) return;
    secs[z] = (secs[z] || 0) + 1;
    // one event per second at most; a step that could not be sent is tried again next time
    const step = STEPS.find(([n, label]) => secs[z] >= n && !sent[z + label]);
    if (step && track("section-" + z + "-" + step[1])) sent[z + step[1]] = true;
  }, 1000);

  function draw() {
    btn.hidden = !store || gpc;
    btn.textContent = allowed() ? "Turn off visit counting" : "Turn on visit counting";
    if (!store || gpc) status.textContent = "Visit counting is off in this browser.";
  }
  btn.addEventListener("click", () => {
    if (allowed()) {
      store.setItem(KEY, "t");
      status.textContent = "Visit counting is now off in this browser.";
    } else {
      store.removeItem(KEY);
      status.textContent = "Visit counting is now on in this browser.";
      load();
    }
    draw();
  });

  draw();
  if (allowed()) load();
})();
