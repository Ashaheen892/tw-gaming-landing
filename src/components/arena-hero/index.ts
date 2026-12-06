import { html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString } from "../../utils/config.js";
import { schemeOf, renderCta } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { rows, img, numOf, priceText } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.gm-ah { position: relative; overflow: hidden; padding-bottom: 0; background: radial-gradient(circle at 80% 20%, color-mix(in srgb, var(--accent-2) 22%, transparent), transparent 45%), radial-gradient(circle at 10% 80%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 40%), var(--gm-section-bg, var(--page)); }
.gm-ah-grid { display: grid; gap: clamp(26px, 5vw, 56px); align-items: center; padding-bottom: 60px; }
@container (min-width: 940px) { .gm-ah-grid { grid-template-columns: 1fr 1fr; } }
.gm-ah-tag { display: inline-flex; gap: 8px; align-items: center; padding: 6px 14px; background: var(--ink); color: var(--accent); font-size: .78rem; font-weight: 800; letter-spacing: .1em; clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%); }
.gm-ah-title { position: relative; margin: 18px 0 14px; font-family: var(--display); font-weight: 400; font-size: clamp(3rem, 8vw, 6.2rem); line-height: 1.05; }
.gm-ah-title span { position: relative; display: inline-block; }
.gm-ah-title span::before, .gm-ah-title span::after { content: attr(data-t); position: absolute; inset: 0; pointer-events: none; }
.gm-ah-title span::before { color: var(--accent-2); transform: translate(3px, -2px); mix-blend-mode: multiply; opacity: .7; clip-path: inset(0 0 55% 0); animation: gm-glitch 3.2s steps(2) infinite; }
.gm-ah-title span::after { color: var(--accent); transform: translate(-3px, 2px); opacity: .7; clip-path: inset(55% 0 0 0); animation: gm-glitch 2.6s steps(2) infinite reverse; }
@keyframes gm-glitch { 0%, 92% { transform: translate(0); } 94% { transform: translate(4px, -2px); } 96% { transform: translate(-4px, 2px); } }
.gm-ah-buy { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; margin-top: 22px; }
.gm-ah-buy strong { font-size: 1.8rem; font-family: var(--display); font-weight: 400; color: var(--accent); }
.gm-ah-art { position: relative; aspect-ratio: 5 / 4; clip-path: polygon(10% 0, 100% 0, 100% 88%, 90% 100%, 0 100%, 0 12%); background: var(--soft); }
.gm-ah-art img { width: 100%; height: 100%; object-fit: cover; }
.gm-ah-art::after { content: ""; position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgba(0,0,0,.12) 0 2px, transparent 2px 4px); pointer-events: none; }
.gm-ah-ticker { overflow: hidden; background: var(--accent); color: #07080f; white-space: nowrap; }
.gm-ah-ticker div { display: inline-flex; gap: 46px; padding: 12px 0; font-weight: 800; letter-spacing: .06em; animation: gm-run 26s linear infinite; }
.gm-ah-ticker span::before { content: "■"; margin-inline-end: 12px; color: var(--accent-2); }
@keyframes gm-run { to { transform: translateX(-50%); } }
html[dir="rtl"] .gm-ah-ticker div { animation-name: gm-run-r; }
@keyframes gm-run-r { to { transform: translateX(50%); } }`;

export default class ArenaHero extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "gm-arena-hero", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const title = localizedString(cfg.title);
    const price = numOf(cfg.price);
    const ticks = rows<Record<string, any>>(cfg, "ticker").map((row) => localizedString(row.text)).filter(Boolean);
    return html`<section class=${`gm-root gm-sec gm-ah ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="gm-wrap gm-ah-grid">
        <div class="gm-rev">
          ${localizedString(cfg.tag) ? html`<span class="gm-ah-tag">${localizedString(cfg.tag)}</span>` : nothing}
          <h1 class="gm-ah-title"><span data-t=${title}>${title}</span></h1>
          ${localizedString(cfg.text) ? html`<p class="gm-lead">${localizedString(cfg.text)}</p>` : nothing}
          <div class="gm-ah-buy">${price ? html`<strong>${priceText(price)}</strong>` : nothing}${renderCta(cfg.button, String(cfg.url || ""))}</div>
        </div>
        <figure class="gm-ah-art gm-rev" style="--i:1">${img(cfg.image, title)}</figure>
      </div>
      ${ticks.length ? html`<div class="gm-ah-ticker" aria-label=${ticks.join(" · ")}><div aria-hidden="true">${[...ticks, ...ticks, ...ticks, ...ticks].map((tick) => html`<span>${tick}</span>`)}</div></div>` : nothing}
    </section>`;
  }
}
