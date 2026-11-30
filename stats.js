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
    if (allowed() && window.goatcounter && window.goatcounter.count) {
      window.goatcounter.count({ path: name, title: name, event: true });
    }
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
