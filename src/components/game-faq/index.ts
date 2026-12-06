import { html, LitElement } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.gm-gq { display: grid; gap: 8px; max-width: 920px; margin-inline: auto; }
.gm-gq details { background: var(--card); border: 1px solid var(--line); clip-path: polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px); }
.gm-gq details[open] { border-color: var(--accent); }
.gm-gq summary { list-style: none; display: flex; justify-content: space-between; align-items: center; gap: 14px; padding: 18px 20px; cursor: pointer; font-weight: 700; }
.gm-gq summary::-webkit-details-marker { display: none; }
.gm-gq summary i { position: relative; width: 16px; height: 16px; flex: none; }
.gm-gq summary i::before, .gm-gq summary i::after { content: ""; position: absolute; background: var(--accent); }
.gm-gq summary i::before { inset: 6px 0; }
.gm-gq summary i::after { inset: 0 6px; transition: transform .2s; }
.gm-gq details[open] summary i::after { transform: scaleY(0); }
.gm-gq p { padding: 0 20px 20px; color: var(--ink-soft); }`;

export default class GameFaq extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "gm-game-faq", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items")
      .map((row) => ({ q: localizedString(row.q), a: localizedString(row.a) }))
      .filter((row) => row.q);
    return html`<section id="faq" class=${`gm-root gm-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="gm-wrap">
        ${heading(cfg)}
        ${items.length ? html`<div class="gm-gq">${items.map((row, at) => html`<details class="gm-rev" style=${`--i:${at % 4}`} ?open=${at === 0}>
          <summary>${row.q}<i aria-hidden="true"></i></summary>
          <p>${row.a}</p>
        </details>`)}</div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
