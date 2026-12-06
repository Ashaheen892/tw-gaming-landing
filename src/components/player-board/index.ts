import { html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, localDigits, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.gm-pb { display: grid; gap: 8px; max-width: 980px; margin-inline: auto; }
.gm-pb-row { display: grid; grid-template-columns: 54px 1fr auto; gap: 16px; align-items: center; padding: 14px 18px; background: var(--card); border: 1px solid var(--line); clip-path: polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px); }
.gm-pb-row:first-child { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 10%, var(--card)); }
.gm-pb-rank { font-family: var(--display); font-size: 2.2rem; line-height: 1; color: var(--muted); text-align: center; }
.gm-pb-row:first-child .gm-pb-rank { color: var(--accent); }
.gm-pb-row p { margin-top: 4px; color: var(--ink-soft); font-size: .92rem; }
.gm-pb-tag { font-size: .78rem; color: var(--accent-2); font-weight: 700; margin-inline-start: 8px; }
.gm-pb-score { display: grid; justify-items: end; font-family: var(--display); font-size: 1.6rem; line-height: 1; }
.gm-pb-score small { font-family: var(--sans); font-size: .68rem; color: var(--muted); }`;

export default class PlayerBoard extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "gm-player-board", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items").map((row) => ({ name: localizedString(row.name), tag: localizedString(row.tag), text: localizedString(row.text), score: localizedString(row.score) })).filter((row) => row.text);
    return html`<section id="board" class=${`gm-root gm-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="gm-wrap">
        ${heading(cfg)}
        ${items.length ? html`<ol class="gm-pb">${items.map((row, i) => html`<li class="gm-pb-row gm-rev" style=${`--i:${i % 5}`}>
          <span class="gm-pb-rank">${localDigits(i + 1)}</span>
          <div><b>${row.name}</b>${row.tag ? html`<span class="gm-pb-tag">${row.tag}</span>` : nothing}<p>${row.text}</p></div>
          <span class="gm-pb-score">${row.score}<small>${t({ ar: "التقييم", en: "score" })}</small></span>
        </li>`)}</ol>` : emptyCopy()}
      </div>
    </section>`;
  }
}
