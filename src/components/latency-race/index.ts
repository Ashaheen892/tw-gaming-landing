import { html, LitElement } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, numOf, localDigits, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.gm-lr { max-width: 940px; margin-inline: auto; padding: clamp(20px, 4vw, 36px); background: #07080f; color: #e8ecff; clip-path: polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px); }
.gm-lr-lane { display: grid; grid-template-columns: 130px 1fr 70px; gap: 14px; align-items: center; padding: 12px 0; border-bottom: 1px dashed #262a40; }
.gm-lr-lane b { font-size: .9rem; }
.gm-lr-track { position: relative; height: 18px; background: repeating-linear-gradient(90deg, #151829 0 18px, #1c2033 18px 20px); }
.gm-lr-track i { position: absolute; inset-block: 0; inset-inline-start: 0; width: 0; background: var(--c); box-shadow: 0 0 14px var(--c); }
.gm-lr.is-run .gm-lr-track i { width: 100%; transition: width var(--d) linear; }
.gm-lr-lane span { font-family: var(--display); font-size: 1.3rem; text-align: end; color: var(--c); }
.gm-lr-foot { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-top: 18px; }
.gm-lr-foot p { color: #8a90b0; font-size: .84rem; }`;

export default class LatencyRace extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};
  @state() private run = 0;

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "gm-latency-race", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const lanes = rows<Record<string, any>>(cfg, "lanes").map((row) => ({ name: localizedString(row.name), ms: Math.max(1, numOf(row.ms, 10)), color: String(row.color || "#00e0a4") })).filter((row) => row.name);
    const slow = Math.max(1, ...lanes.map((row) => row.ms));
    const go = () => { this.run = 0; requestAnimationFrame(() => requestAnimationFrame(() => { this.run = Date.now(); })); };
    return html`<section id="latency" class=${`gm-root gm-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="gm-wrap">
        ${heading(cfg)}
        ${lanes.length ? html`<div class=${`gm-lr gm-rev ${this.run ? "is-run" : ""}`}>
          ${lanes.map((row) => html`<div class="gm-lr-lane" style=${`--c:${row.color};--d:${((row.ms / slow) * 2.4).toFixed(2)}s`}>
            <b>${row.name}</b><span class="gm-lr-track" aria-hidden="true"><i></i></span><span>${localDigits(row.ms)} ${t({ ar: "مث", en: "ms" })}</span>
          </div>`)}
          <div class="gm-lr-foot"><p>${localizedString(cfg.note)}</p><button type="button" class="gm-btn" @click=${go}>${localizedString(cfg.race_label) || t({ ar: "ابدأ السباق", en: "Start the race" })}</button></div>
        </div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
