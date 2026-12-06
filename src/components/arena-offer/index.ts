import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString, flag, t } from "../../utils/config.js";
import { schemeOf, renderCta } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { img, numOf, localDigits } from "../../utils/ui.js";
import { partsOf, parseEnd } from "../../utils/clock.js";
import { mount } from "../../utils/section.js";

const css = `.gm-of-pop { position: fixed; inset: 0; z-index: 130; display: grid; place-items: center; padding: 20px; background: rgba(10,10,14,.6); animation: gm-ofin .35s ease; }
@keyframes gm-ofin { from { opacity: 0; } }
.gm-of-popin { position: relative; width: min(94vw, 760px); max-height: 92vh; overflow: auto; }
.gm-of-x { position: absolute; z-index: 6; top: 10px; inset-inline-end: 10px; width: 38px; height: 38px; border: 0; border-radius: 50%; background: #fff; color: #222; font-size: 1rem; cursor: pointer; box-shadow: 0 6px 14px -8px rgba(0,0,0,.5); }
.gm-of-code { display: flex; flex-wrap: wrap; align-items: stretch; gap: 0; width: fit-content; max-width: 100%; }
.gm-of-code code { padding: 10px 18px; font: 800 1.15rem/1.4 ui-monospace, monospace; letter-spacing: .14em; }
.gm-of-code button { padding: 10px 16px; border: 0; font: inherit; font-weight: 700; cursor: pointer; }
.gm-of-time b { font-variant-numeric: tabular-nums; }
.gm-of-note { display: block; opacity: .75; font-size: .76rem; }
.gm-of-pic img, .gm-of-pic .gm-ph { width: 100%; height: 100%; object-fit: cover; }

.gm-of-card { position: relative; display: grid; gap: 24px; align-items: center; max-width: 980px; margin-inline: auto; padding: clamp(28px, 5vw, 50px); background: #07080f; color: #e8ecff; clip-path: polygon(20px 0, 100% 0, 100% calc(100% - 20px), calc(100% - 20px) 100%, 0 100%, 0 20px); box-shadow: inset 0 0 0 2px var(--accent); }
@container (min-width: 760px) { .gm-of-card { grid-template-columns: auto 1fr 220px; } }
.gm-of-rare { position: absolute; top: 14px; inset-inline-end: 24px; padding: 3px 12px; background: linear-gradient(90deg, var(--accent-2), var(--accent)); color: #07080f; font-weight: 900; font-size: .72rem; letter-spacing: .2em; }
.gm-of-big { font-family: var(--display); font-size: clamp(4rem, 10vw, 6.4rem); line-height: 1; color: var(--accent); text-shadow: 0 0 24px var(--accent); }
.gm-of-body { display: grid; gap: 10px; justify-items: start; }
.gm-of-kick { color: var(--accent-2); font-weight: 800; letter-spacing: .14em; font-size: .8rem; }
.gm-of-title { font-family: var(--display); font-weight: 400; font-size: clamp(2rem, 4.6vw, 3rem); line-height: 1.15; }
.gm-of-text { color: #b4b9d6; }
.gm-of-code { border: 1px dashed var(--accent); }
.gm-of-code code { color: var(--accent); background: #10121e; }
.gm-of-code button { background: var(--accent); color: #07080f; }
.gm-of-time { color: var(--accent-2); font-weight: 800; }
.gm-of-pic { aspect-ratio: 1; clip-path: polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px); animation: gm-bob 3s ease-in-out infinite; }
@keyframes gm-bob { 50% { transform: translateY(-8px) rotate(-2deg); } }`;

export default class ArenaOffer extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};
  @state() private copied = false;
  @state() private pop = false;
  @state() private tick = 0;
  private timers: number[] = [];
  protected firstUpdated() {
    const cfg = getConfig(this.config);
    const key = "gm-offer-seen";
    if (parseEnd(cfg.ends)) this.timers.push(window.setInterval(() => { if (!this.isConnected) return this.clear(); this.tick++; }, 1000));
    let editing = document.documentElement.dataset.lpEditing === "1";
    try { if (window.self !== window.top) editing = true; } catch { editing = true; }
    let seen = false;
    try { seen = sessionStorage.getItem(key) === "1"; } catch { seen = false; }
    if (flag(cfg.popup) && !editing && !seen) {
      this.timers.push(window.setTimeout(() => {
        if (!this.isConnected) return;
        this.pop = true;
        try { sessionStorage.setItem(key, "1"); } catch { /* storage blocked */ }
      }, Math.max(1, numOf(cfg.delay, 8)) * 1000));
    }
  }
  private clear() {
    this.timers.forEach((id) => { window.clearInterval(id); window.clearTimeout(id); });
    this.timers = [];
  }
  private async copy(code: string) {
    try { await navigator.clipboard.writeText(code); } catch {
      const area = document.createElement("textarea");
      area.value = code; document.body.appendChild(area); area.select();
      try { document.execCommand("copy"); } catch { /* ignore */ }
      area.remove();
    }
    this.copied = true;
    window.setTimeout(() => { this.copied = false; }, 1800);
  }

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "gm-arena-offer", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    void this.tick;
    const code = String(cfg.code || "").trim();
    const end = parseEnd(cfg.ends);
    const p = end ? partsOf(end) : null;
    const card = (inPop: boolean) => html`<div class=${`gm-of-card ${inPop ? "is-pop" : "gm-rev"}`}>
      <span class="gm-of-rare" aria-hidden="true">RARE</span>
      ${localizedString(cfg.percent) ? html`<p class="gm-of-big">${localizedString(cfg.percent)}</p>` : nothing}
      <div class="gm-of-body">
        ${localizedString(cfg.kicker) ? html`<p class="gm-of-kick">${localizedString(cfg.kicker)}</p>` : nothing}
        ${localizedString(cfg.title) ? html`<h2 class="gm-of-title">${localizedString(cfg.title)}</h2>` : nothing}
        ${localizedString(cfg.text) ? html`<p class="gm-of-text">${localizedString(cfg.text)}</p>` : nothing}
        ${code ? html`<div class="gm-of-code"><code>${code}</code><button type="button" @click=${() => this.copy(code)}>${this.copied ? t({ ar: "تم النسخ ✓", en: "Copied ✓" }) : t({ ar: "انسخ الكود", en: "Copy code" })}</button></div>` : nothing}
        ${p && !p.over ? html`<p class="gm-of-time" role="timer">${t({ ar: "ينتهي خلال", en: "Ends in" })} <b>${localDigits(p.d)}</b>${t({ ar: "ي", en: "d" })} <b>${localDigits(String(p.h).padStart(2, "0"))}</b>:<b>${localDigits(String(p.m).padStart(2, "0"))}</b>:<b>${localDigits(String(p.s).padStart(2, "0"))}</b></p>` : nothing}
        ${renderCta(cfg.button, String(cfg.url || ""))}
        ${localizedString(cfg.note) ? html`<small class="gm-of-note">${localizedString(cfg.note)}</small>` : nothing}
      </div>
      ${cfg.image ? html`<figure class="gm-of-pic">${img(cfg.image, localizedString(cfg.title))}</figure>` : nothing}
    </div>`;
    return html`<section id="offer" class=${`gm-root gm-sec gm-of ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="gm-wrap">${card(false)}</div>
      ${this.pop ? html`<div class="gm-of-pop" role="dialog" aria-modal="true" aria-label=${localizedString(cfg.title)} @click=${(e: Event) => { if (e.target === e.currentTarget) this.pop = false; }}>
        <div class="gm-of-popin"><button type="button" class="gm-of-x" aria-label=${t({ ar: "إغلاق", en: "Close" })} @click=${() => { this.pop = false; }}>✕</button>${card(true)}</div>
      </div>` : nothing}
    </section>`;
  }
}
