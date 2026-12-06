import { html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString, linkHref } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { rows, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.gm-gp { display: grid; gap: 24px; }
@container (min-width: 880px) { .gm-gp { grid-template-columns: 1fr 1.4fr; align-items: center; } }
.gm-gp-copy p:last-child { margin-top: 10px; color: var(--ink-soft); }
.gm-gp-wall { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.gm-gp-tile { display: grid; place-content: center; justify-items: center; gap: 4px; min-height: 100px; padding: 14px; background: var(--card); color: var(--ink); text-align: center; transform: skewX(-8deg); border: 1px solid var(--line); }
.gm-gp-tile > * { transform: skewX(8deg); }
.gm-gp-tile:hover { border-color: var(--accent); }
.gm-gp-tile img { max-height: 36px; width: auto; }
.gm-gp-tile small { color: var(--accent); font-size: .76rem; font-weight: 700; }`;

export default class GamingPartners extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "gm-gaming-partners", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items")
      .map((row) => ({ name: localizedString(row.name), role: localizedString(row.role), logo: String(row.logo || "").trim(), url: linkHref(row.url) }))
      .filter((row) => row.name || row.logo);
    const inner = (row: (typeof items)[number]) => html`${row.logo ? html`<img src=${row.logo} alt=${row.name} loading="lazy" />` : html`<b>${row.name}</b>`}${row.role ? html`<small>${row.role}</small>` : nothing}`;
    return html`<section id="partners" class=${`gm-root gm-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="gm-wrap gm-gp">
        <div class="gm-gp-copy gm-rev">
          ${localizedString(cfg.kicker) ? html`<p class="gm-kicker">${localizedString(cfg.kicker)}</p>` : nothing}
          ${localizedString(cfg.title) ? html`<h2 class="gm-h2">${localizedString(cfg.title)}</h2>` : nothing}
          ${localizedString(cfg.text) ? html`<p>${localizedString(cfg.text)}</p>` : nothing}
        </div>
        ${items.length ? html`<div class="gm-gp-wall gm-rev" style="--i:1">${items.map((row) => row.url
          ? html`<a class="gm-gp-tile" href=${row.url}>${inner(row)}</a>`
          : html`<div class="gm-gp-tile">${inner(row)}</div>`)}</div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
