import { html, LitElement } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString, flag } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, img, numOf, localDigits, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.gm-sd { display: grid; gap: 18px; max-width: 1000px; margin-inline: auto; }
.gm-sd-heads { display: grid; grid-template-columns: 1fr auto 1fr; gap: 16px; align-items: center; }
.gm-sd-side { display: grid; justify-items: center; gap: 10px; text-align: center; }
.gm-sd-side figure { width: min(100%, 220px); aspect-ratio: 1; clip-path: polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px); background: var(--soft); }
.gm-sd-side img { width: 100%; height: 100%; object-fit: cover; }
.gm-sd-side b { font-family: var(--display); font-size: 1.6rem; font-weight: 400; }
.gm-sd-side.is-a b { color: var(--accent); }
.gm-sd-side.is-b b { color: var(--accent-2); }
.gm-sd-vs { display: grid; place-items: center; width: 64px; height: 64px; background: var(--ink); color: var(--page); font-family: var(--display); font-size: 1.6rem; transform: rotate(45deg); }
.gm-sd-vs span { transform: rotate(-45deg); }
.gm-sd-rows { display: grid; gap: 10px; }
.gm-sd-row { display: grid; grid-template-columns: 1fr 130px 1fr; gap: 12px; align-items: center; }
.gm-sd-row > span { text-align: center; font-size: .82rem; color: var(--muted); }
.gm-sd-bar { position: relative; height: 26px; background: var(--soft); }
.gm-sd-bar i { position: absolute; top: 0; bottom: 0; width: var(--w); }
.gm-sd-bar.is-a i { inset-inline-end: 0; background: var(--accent); }
.gm-sd-bar.is-b i { inset-inline-start: 0; background: var(--accent-2); }
.gm-sd-bar b { position: absolute; top: 50%; transform: translateY(-50%); font-size: .78rem; color: #07080f; padding-inline: 8px; }
.gm-sd-bar.is-a b { inset-inline-end: 0; }
.gm-sd-bar.is-b b { inset-inline-start: 0; color: #fff; }
.gm-sd-row.is-a-win .gm-sd-bar.is-a, .gm-sd-row.is-b-win .gm-sd-bar.is-b { box-shadow: 0 0 0 2px var(--ink); }
@container (max-width: 560px) { .gm-sd-row { grid-template-columns: 1fr 1fr; } .gm-sd-row > span { grid-column: 1 / -1; grid-row: 1; } .gm-sd-vs { width: 44px; height: 44px; font-size: 1.1rem; } }`;

export default class SpecDuel extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "gm-spec-duel", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items")
      .map((row) => ({ label: localizedString(row.label), a: numOf(row.a), b: numOf(row.b), unit: localizedString(row.unit), lower: flag(row.lower) }))
      .filter((row) => row.label);
    return html`<section id="duel" class=${`gm-root gm-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="gm-wrap">
        ${heading(cfg)}
        <div class="gm-sd">
          <div class="gm-sd-heads gm-rev">
            <div class="gm-sd-side is-a"><figure>${img(cfg.image_a, localizedString(cfg.name_a))}</figure><b>${localizedString(cfg.name_a)}</b></div>
            <span class="gm-sd-vs" aria-hidden="true"><span>VS</span></span>
            <div class="gm-sd-side is-b"><figure>${img(cfg.image_b, localizedString(cfg.name_b))}</figure><b>${localizedString(cfg.name_b)}</b></div>
          </div>
          ${items.length ? html`<div class="gm-sd-rows">${items.map((row, i) => {
            const top = Math.max(row.a, row.b, 1);
            const aWin = row.lower ? row.a < row.b : row.a > row.b;
            const bWin = row.lower ? row.b < row.a : row.b > row.a;
            return html`<div class=${`gm-sd-row gm-rev ${aWin ? "is-a-win" : ""} ${bWin ? "is-b-win" : ""}`} style=${`--i:${i % 5}`}>
              <span class="gm-sd-bar is-a"><i style=${`--w:${(row.a / top) * 100}%`}></i><b>${localDigits(row.a)} ${row.unit}</b></span>
              <span>${row.label}</span>
              <span class="gm-sd-bar is-b"><i style=${`--w:${(row.b / top) * 100}%`}></i><b>${localDigits(row.b)} ${row.unit}</b></span>
            </div>`;
          })}</div>` : emptyCopy()}
        </div>
      </div>
    </section>`;
  }
}
