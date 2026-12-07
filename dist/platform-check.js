var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: !0 });
import { nothing, html, LitElement } from "lit";
import { property, state } from "lit/decorators.js";
function getConfig(raw) {
  return raw ? raw.component && typeof raw.component == "object" ? raw.component : raw : {};
}
__name(getConfig, "getConfig");
function getLocale() {
  var _a, _b, _c;
  const lang = ((_c = (_b = (_a = window.Salla) == null ? void 0 : _a.lang) == null ? void 0 : _b.getLocale) == null ? void 0 : _c.call(_b)) || document.documentElement.lang || "ar";
  return String(lang).toLowerCase().startsWith("en") ? "en" : "ar";
}
__name(getLocale, "getLocale");
function localizedString(value) {
  if (value == null || value === "") return "";
  if (typeof value == "string") return value;
  if (typeof value == "object") {
    const obj = value, text = obj[getLocale()] || obj.ar || obj.en;
    return typeof text == "string" ? text : "";
  }
  return String(value);
}
__name(localizedString, "localizedString");
function t(strings) {
  return getLocale() === "ar" ? strings.ar : strings.en;
}
__name(t, "t");
function unwrapValue(value) {
  var _a;
  return Array.isArray(value) ? unwrapValue(((_a = value[0]) == null ? void 0 : _a.value) ?? value[0] ?? "") : value && typeof value == "object" && "value" in value ? value.value : value ?? "";
}
__name(unwrapValue, "unwrapValue");
function getCollectionItems(items, prefix) {
  return Array.isArray(items) ? items.map((item) => {
    if (!item || typeof item != "object") return {};
    const normalized = {};
    for (const [key, val] of Object.entries(item))
      normalized[key.startsWith(`${prefix}.`) ? key.slice(prefix.length + 1) : key] = val;
    return normalized;
  }) : [];
}
__name(getCollectionItems, "getCollectionItems");
function watchLocale(host) {
  const update = /* @__PURE__ */ __name(() => host.requestUpdate(), "update");
  return window.addEventListener("language-changed", update), () => window.removeEventListener("language-changed", update);
}
__name(watchLocale, "watchLocale");
function schemeOf(cfg) {
  const scheme = String(unwrapValue(cfg.color_scheme) || "auto");
  return scheme === "dark" ? "gm-dark" : scheme === "light" ? "gm-light" : "gm-auto";
}
__name(schemeOf, "schemeOf");
function markEditing() {
  var _a, _b;
  const root = document.documentElement, read = /* @__PURE__ */ __name(() => {
    var _a2, _b2;
    let on = !0;
    try {
      const salla = window.Salla;
      on = window.self !== window.top || ((_b2 = (_a2 = salla == null ? void 0 : salla.config) == null ? void 0 : _a2.get) == null ? void 0 : _b2.call(_a2, "page.is_landing_page")) !== !0;
    } catch {
      on = !0;
    }
    root.dataset.lpEditing = on ? "1" : "0";
  }, "read");
  if (!root.dataset.lpEditing) {
    read();
    try {
      (_b = (_a = window.Salla) == null ? void 0 : _a.onReady) == null || _b.call(_a, read);
    } catch {
    }
  }
}
__name(markEditing, "markEditing");
function injectStyles(id, css2) {
  markEditing();
  let style = document.getElementById(id);
  style || (style = document.createElement("style"), style.id = id, document.head.appendChild(style)), style.textContent !== css2 && (style.textContent = css2);
}
__name(injectStyles, "injectStyles");
const KIT_FONT = "https://fonts.googleapis.com/css2?family=Blaka&family=Kufam:wght@400;500;600;700;800&display=swap";
function setKitFont(on) {
  if (document.documentElement.classList.toggle("gm-kit-font", on), document.getElementById("gm-fonts")) return;
  const link = document.createElement("link");
  link.id = "gm-fonts", link.rel = "stylesheet", link.href = KIT_FONT, document.head.appendChild(link);
}
__name(setKitFont, "setKitFont");
function injectFonts() {
  document.documentElement.classList.contains("gm-kit-font") && setKitFont(!0);
}
__name(injectFonts, "injectFonts");
function sectionStyle(cfg) {
  return cfg.bg_color ? `--gm-section-bg:${cfg.bg_color}` : "";
}
__name(sectionStyle, "sectionStyle");
function watchReveal(host) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window))
    return host.querySelectorAll(".gm-rev").forEach((el) => el.classList.add("in")), () => {
    };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.isIntersecting && (entry.target.classList.add("in"), io.unobserve(entry.target));
    });
  }, { threshold: 0.12 }), scan = /* @__PURE__ */ __name(() => host.querySelectorAll(".gm-rev:not(.in)").forEach((el) => io.observe(el)), "scan"), mo = new MutationObserver(scan);
  return mo.observe(host, { childList: !0, subtree: !0 }), scan(), () => {
    io.disconnect(), mo.disconnect();
  };
}
__name(watchReveal, "watchReveal");
const LIGHT = "--ink:#10121c; --ink-soft:#2d3148; --muted:#71768f; --line:#d9dbe6; --page:#eef0f6; --card:#ffffff; --soft:#e2e5ef; --soft-2:#d0d4e2; --accent:#00b386; --accent-2:#e0136f;", DARK = "--ink:#e8ecff; --ink-soft:#c3c8e4; --muted:#8a90b0; --line:rgba(232,236,255,.12); --page:#07080f; --card:#10121e; --soft:#171a2a; --soft-2:#20243a; --accent:#00e0a4; --accent-2:#ff2e88;", baseCss = `
html[data-lp-editing="0"] .gm-empty, html[data-lp-editing="0"] .gm-hint { display: none !important; }
.gm-host { display: block; width: 100%; min-width: 0; container-type: inline-size; }
body:has(.gm-host) { background: #eef0f6; }
html.gm-mode-light { ${LIGHT} }
html.gm-mode-dark { ${DARK} }
html.gm-mode-dark body:has(.gm-host) { background: #07080f; }
.component-card:has(> .gm-host:not(:empty)) { min-height: 0; }
.gm-root {
  ${LIGHT}
  --max:1200px; --pad:clamp(18px,4vw,44px);
  --display:inherit; --sans:inherit;
  display: block; box-sizing: border-box; color: var(--ink); background: var(--gm-section-bg, var(--page)); font-family: var(--font-main, inherit); line-height: 1.75;
  -webkit-font-smoothing: antialiased;
}
html.gm-kit-font .gm-root { --display:'Blaka', system-ui, sans-serif; --sans:'Kufam', system-ui, sans-serif; font-family: var(--sans); }
.gm-root.gm-light { ${LIGHT} }
.gm-root.gm-dark, html.gm-mode-dark .gm-root.gm-auto { ${DARK} }
@media (prefers-color-scheme: dark) {
  html:not(.gm-mode-light) body:has(.gm-host) { background: #07080f; }
  html:not(.gm-mode-light) .gm-root.gm-auto { ${DARK} }
}
.gm-root *, .gm-root *::before, .gm-root *::after { box-sizing: border-box; }
.gm-root img { max-width: 100%; display: block; }
.gm-root :where(a) { color: inherit; text-decoration: none; }
.gm-root :where(h1, h2, h3, h4, p, ul, ol, figure, blockquote) { margin: 0; }
.gm-root :where(ul, ol) { padding: 0; list-style: none; }
.gm-root :where(button, a, input, select, textarea) { font: inherit; }
.gm-wrap { max-width: var(--max); margin-inline: auto; padding-inline: var(--pad); }
.gm-sec { padding-block: clamp(56px, 8vw, 112px); }
.gm-head { max-width: 680px; margin: 0 auto clamp(28px, 4vw, 52px); text-align: center; }
.gm-head.is-start { margin-inline: 0; text-align: start; }
.gm-lead { color: var(--muted); margin-top: 10px; }
.gm-btn { display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 3rem; padding: 12px 28px; font-weight: 600; cursor: pointer; text-decoration: none; transition: background .3s, color .3s, border-color .3s, transform .3s; border: 1px solid var(--color-primary, var(--accent)); background: var(--color-primary, var(--accent)); color: var(--color-primary-reverse, #fff); }
.gm-root a.gm-btn, .gm-root button.gm-btn { color: var(--color-primary-reverse, #fff); }
.gm-root a.gm-btn.ghost, .gm-root button.gm-btn.ghost { background: transparent; color: var(--ink); border-color: var(--line); }
.gm-root a.gm-btn.ghost:hover, .gm-root button.gm-btn.ghost:hover { border-color: var(--ink); }
.gm-root a.gm-btn.light, .gm-root button.gm-btn.light { background: #fff; border-color: #fff; color: #1a1a1a; }
.gm-btn:focus-visible, .gm-root a:focus-visible, .gm-root button:focus-visible, .gm-root input:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.gm-rev { opacity: 0; transform: translateY(22px); transition: opacity .8s cubic-bezier(.2,.7,.2,1), transform .8s cubic-bezier(.2,.7,.2,1); transition-delay: calc(var(--i, 0) * 90ms); }
.gm-rev.in { opacity: 1; transform: none; }
.gm-empty { padding: 1.2rem; border: 1px dashed var(--line); color: var(--muted); text-align: center; }
.gm-ph { display: block; width: 100%; height: 100%; min-height: 120px; background: linear-gradient(135deg, var(--soft), var(--soft-2)); }
.gm-hint { font-size: .72rem; color: var(--muted); }
.gm-kicker { display: inline-flex; align-items: center; gap: 8px; margin: 0 0 10px; color: var(--accent); font-size: .8rem; font-weight: 800; letter-spacing: .14em; }
.gm-kicker::before { content: ""; width: 8px; height: 8px; background: currentColor; box-shadow: 12px 0 0 currentColor; margin-inline-end: 12px; }
.gm-h2 { font-family: var(--display); font-weight: 400; font-size: clamp(2.4rem, 5.6vw, 4rem); line-height: 1.15; }
.gm-btn { border-radius: 0; padding-inline: 30px; font-weight: 800; letter-spacing: .04em; clip-path: polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px); }
.gm-btn:hover { filter: brightness(1.15); }
.gm-card { background: var(--card); }
@media (prefers-reduced-motion: reduce) {
  .gm-rev { opacity: 1; transform: none; transition: none; }
  .gm-root *, .gm-root *::before, .gm-root *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; }
}
`;
function localDigits(value) {
  const text = String(value);
  return getLocale() === "en" ? text : text.replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
}
__name(localDigits, "localDigits");
function emptyCopy() {
  return html`<p class="gm-empty">${t({ ar: "أضف عناصر هذا القسم من الإعدادات", en: "Add this section's items in the settings" })}</p>`;
}
__name(emptyCopy, "emptyCopy");
function rows(cfg, key) {
  return getCollectionItems(cfg[key], key);
}
__name(rows, "rows");
function heading(cfg, extra = "") {
  const kicker = localizedString(cfg.kicker), title = localizedString(cfg.title), text = localizedString(cfg.text);
  return !kicker && !title && !text ? nothing : html`<header class="gm-head ${extra}">
    ${kicker ? html`<p class="gm-kicker">${kicker}</p>` : nothing}
    ${title ? html`<h2 class="gm-h2">${title}</h2>` : nothing}
    ${text ? html`<p class="gm-lead">${text}</p>` : nothing}
  </header>`;
}
__name(heading, "heading");
function mount(host, id, css2) {
  host.classList.add("gm-host"), injectFonts(), injectStyles("gm-base", baseCss), injectStyles(id, css2);
  const stopLocale = watchLocale(host), stopReveal = watchReveal(host);
  return () => {
    stopLocale(), stopReveal();
  };
}
__name(mount, "mount");
var __defProp2 = Object.defineProperty, __decorateClass = /* @__PURE__ */ __name((decorators, target, key, kind) => {
  for (var result = void 0, i = decorators.length - 1, decorator; i >= 0; i--)
    (decorator = decorators[i]) && (result = decorator(target, key, result) || result);
  return result && __defProp2(target, key, result), result;
}, "__decorateClass");
const css = `.gm-pc { display: grid; gap: 22px; }
.gm-pc-tabs { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.gm-pc-tabs button { min-width: 120px; padding: 12px 20px; border: 2px solid var(--line); background: var(--card); color: var(--ink); font-weight: 800; letter-spacing: .04em; cursor: pointer; transform: skewX(-10deg); }
.gm-pc-tabs button span { display: inline-block; transform: skewX(10deg); }
.gm-pc-tabs button.is-on { background: var(--ink); border-color: var(--ink); color: var(--accent); }
.gm-pc-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 10px; }
.gm-pc-list li { display: flex; align-items: center; gap: 12px; padding: 14px 16px; background: var(--card); border-inline-start: 4px solid var(--accent); }
.gm-pc-list li.is-no { border-color: var(--accent-2); opacity: .55; }
.gm-pc-list li > span { display: grid; place-items: center; width: 26px; height: 26px; flex: none; background: var(--accent); color: #07080f; font-weight: 900; font-size: .8rem; }
.gm-pc-list li.is-no > span { background: var(--accent-2); color: #fff; }
.gm-pc-sum { text-align: center; font-weight: 700; }`, _PlatformCheck = class _PlatformCheck extends LitElement {
  constructor() {
    super(...arguments), this.stop = () => {
    }, this.at = 0;
  }
  createRenderRoot() {
    return this;
  }
  connectedCallback() {
    super.connectedCallback(), this.stop = mount(this, "gm-platform-check", css);
  }
  disconnectedCallback() {
    this.stop(), super.disconnectedCallback();
  }
  render() {
    const cfg = getConfig(this.config), plats = rows(cfg, "platforms").map((row) => ({ code: String(row.code || "").trim().toLowerCase(), name: localizedString(row.name) })).filter((row) => row.name), feats = rows(cfg, "features").map((row) => ({ name: localizedString(row.name), on: String(row.platforms || "").toLowerCase().split(/[,،\s]+/).filter(Boolean) })).filter((row) => row.name), at = Math.min(this.at, Math.max(0, plats.length - 1)), plat = plats[at], ok = /* @__PURE__ */ __name((row) => !row.on.length || plat && row.on.includes(plat.code), "ok"), yes = feats.filter(ok).length;
    return html`<section id="platforms" class=${`gm-root gm-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="gm-wrap">
        ${heading(cfg)}
        ${plat ? html`<div class="gm-pc">
          <div class="gm-pc-tabs gm-rev" role="tablist">${plats.map((row, i) => html`<button type="button" role="tab" aria-selected=${i === at ? "true" : "false"} class=${i === at ? "is-on" : ""} @click=${() => {
      this.at = i;
    }}><span>${row.name}</span></button>`)}</div>
          <p class="gm-pc-sum" aria-live="polite">${t({ ar: `${localDigits(yes)} من ${localDigits(feats.length)} ميزات تعمل على ${plat.name}`, en: `${yes} of ${feats.length} features work on ${plat.name}` })}</p>
          <ul class="gm-pc-list gm-rev" style="--i:1">${feats.map((row) => html`<li class=${ok(row) ? "" : "is-no"}><span aria-hidden="true">${ok(row) ? "✓" : "✕"}</span>${row.name}</li>`)}</ul>
        </div>` : emptyCopy()}
      </div>
    </section>`;
  }
};
__name(_PlatformCheck, "PlatformCheck");
let PlatformCheck = _PlatformCheck;
__decorateClass([
  property({ type: Object })
], PlatformCheck.prototype, "config");
__decorateClass([
  state()
], PlatformCheck.prototype, "at");
typeof PlatformCheck < "u" && PlatformCheck.registerSallaComponent("salla-platform-check");
export {
  PlatformCheck as default
};
