import { html, LitElement } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString, flag } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, emptyCopy } from "../../utils/ui.js";
import { countUp } from "../../utils/count.js";
import { mount } from "../../utils/section.js";

const css = `.gm-gs { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; }
.gm-gs-tile { position: relative; display: grid; gap: 4px; padding: 26px 22px; background: var(--card); }
.gm-gs-tile::before, .gm-gs-tile::after { content: ""; position: absolute; width: 18px; height: 18px; border: 3px solid var(--accent); }
.gm-gs-tile::before { top: 0; inset-inline-start: 0; border-inline-end: 0; border-bottom: 0; }
.gm-gs-tile::after { bottom: 0; inset-inline-end: 0; border-inline-start: 0; border-top: 0; }
.gm-gs-tile b { font-family: var(--display); font-size: clamp(2.4rem, 5vw, 3.4rem); font-weight: 400; line-height: 1; }
.gm-gs-tile span { color: var(--muted); font-size: .84rem; letter-spacing: .04em; }
.gm-gs-tile:nth-child(even) b { color: var(--accent-2); }`;

export default class GameStats extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};
  private stopCount = () => {};
  protected updated() {
    const cfg = getConfig(this.config);
    if (cfg.count_up !== undefined && cfg.count_up !== "" && !flag(cfg.count_up)) return;
    this.stopCount();
    this.stopCount = countUp(this, ".gm-gs-tile b");
  }

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "gm-game-stats", css);
  }

  disconnectedCallback() {
    this.stop();
    this.stopCount();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items")
      .map((row) => ({ value: localizedString(row.value), label: localizedString(row.label) }))
      .filter((row) => row.value);
    return html`<section id="stats" class=${`gm-root gm-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="gm-wrap">
        ${heading(cfg)}
        ${items.length ? html`<div class="gm-gs">${items.map((row, at) => html`<div class="gm-gs-tile gm-rev" style=${`--i:${at}`}><b .textContent=${row.value}></b><span>${row.label}</span></div>`)}</div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
