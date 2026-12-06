import { html, LitElement } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf, renderCta } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, numOf, localDigits, priceText, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

const css = `.gm-sb { display: grid; gap: 22px; }
@container (min-width: 960px) { .gm-sb { grid-template-columns: 1fr 320px; align-items: start; } }
.gm-sb-slots { display: grid; gap: 18px; }
.gm-sb-slot > b { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; font-size: .9rem; letter-spacing: .08em; color: var(--muted); }
.gm-sb-slot > b::before { content: ""; width: 10px; height: 10px; background: var(--accent); }
.gm-sb-opts { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 10px; }
.gm-sb-opts button { display: grid; gap: 4px; padding: 16px; border: 1px solid var(--line); background: var(--card); color: var(--ink); text-align: start; cursor: pointer; clip-path: polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px); transition: border-color .2s, background .2s; }
.gm-sb-opts button small { color: var(--muted); }
.gm-sb-opts button.is-on { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 12%, var(--card)); }
.gm-sb-opts button i { display: block; height: 4px; margin-top: 6px; background: linear-gradient(90deg, var(--accent) var(--p), var(--soft) var(--p)); }
.gm-sb-panel { position: sticky; top: 100px; display: grid; gap: 16px; padding: 24px; background: #07080f; color: #e8ecff; clip-path: polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px); }
.gm-sb-panel small { color: #8a90b0; letter-spacing: .1em; font-size: .74rem; }
.gm-sb-lv { font-family: var(--display); font-size: 4rem; line-height: 1; color: var(--accent); }
.gm-sb-bar { display: grid; grid-template-columns: repeat(10, 1fr); gap: 3px; }
.gm-sb-bar i { height: 14px; background: #1c2033; }
.gm-sb-bar i.is-on { background: var(--accent); box-shadow: 0 0 10px var(--accent); }
.gm-sb-panel strong { font-size: 1.6rem; }`;

export default class SetupBuilder extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};
  @state() private pick: Record<string, number> = {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "gm-setup-builder", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const parts = rows<Record<string, any>>(cfg, "parts")
      .map((row) => ({ slot: localizedString(row.slot), name: localizedString(row.name), price: numOf(row.price), power: Math.min(100, Math.max(0, numOf(row.power, 50))) }))
      .filter((row) => row.slot && row.name);
    const slots = [...new Set(parts.map((row) => row.slot))];
    const chosen = slots.map((slot) => {
      const list = parts.filter((row) => row.slot === slot);
      return list[Math.min(this.pick[slot] ?? 0, list.length - 1)];
    });
    const total = chosen.reduce((sum, row) => sum + row.price, 0);
    const power = chosen.length ? Math.round(chosen.reduce((sum, row) => sum + row.power, 0) / chosen.length) : 0;
    const level = Math.max(1, Math.round(power / 10));
    return html`<section id="setup" class=${`gm-root gm-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="gm-wrap">
        ${heading(cfg)}
        ${slots.length ? html`<div class="gm-sb">
          <div class="gm-sb-slots">${slots.map((slot, si) => html`<div class="gm-sb-slot gm-rev" style=${`--i:${si}`}>
            <b>${slot}</b>
            <div class="gm-sb-opts" role="radiogroup" aria-label=${slot}>${parts.filter((row) => row.slot === slot).map((row, i) => html`<button type="button" role="radio" aria-checked=${row === chosen[si] ? "true" : "false"} class=${row === chosen[si] ? "is-on" : ""} @click=${() => { this.pick = { ...this.pick, [slot]: i }; }}>
              <b>${row.name}</b><small>${priceText(row.price)}</small><i style=${`--p:${row.power}%`} aria-hidden="true"></i>
            </button>`)}</div>
          </div>`)}</div>
          <aside class="gm-sb-panel gm-rev" aria-live="polite">
            <small>${t({ ar: "مستوى عدّتك", en: "Setup level" })}</small>
            <span class="gm-sb-lv">LV ${localDigits(level)}</span>
            <span class="gm-sb-bar" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => html`<i class=${i < level ? "is-on" : ""}></i>`)}</span>
            <small>${t({ ar: "المجموع", en: "Total" })}</small>
            <strong>${priceText(total)}</strong>
            ${renderCta(cfg.button, String(cfg.url || ""))}
          </aside>
        </div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
