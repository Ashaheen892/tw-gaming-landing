import { html, LitElement } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, localDigits, emptyCopy } from "../../utils/ui.js";
import { mount } from "../../utils/section.js";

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
.gm-pc-sum { text-align: center; font-weight: 700; }`;

export default class PlatformCheck extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};
  @state() private at = 0;

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "gm-platform-check", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const plats = rows<Record<string, any>>(cfg, "platforms").map((row) => ({ code: String(row.code || "").trim().toLowerCase(), name: localizedString(row.name) })).filter((row) => row.name);
    const feats = rows<Record<string, any>>(cfg, "features").map((row) => ({ name: localizedString(row.name), on: String(row.platforms || "").toLowerCase().split(/[,،\s]+/).filter(Boolean) })).filter((row) => row.name);
    const at = Math.min(this.at, Math.max(0, plats.length - 1));
    const plat = plats[at];
    const ok = (row: (typeof feats)[number]) => !row.on.length || (plat && row.on.includes(plat.code));
    const yes = feats.filter(ok).length;
    return html`<section id="platforms" class=${`gm-root gm-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="gm-wrap">
        ${heading(cfg)}
        ${plat ? html`<div class="gm-pc">
          <div class="gm-pc-tabs gm-rev" role="tablist">${plats.map((row, i) => html`<button type="button" role="tab" aria-selected=${i === at ? "true" : "false"} class=${i === at ? "is-on" : ""} @click=${() => { this.at = i; }}><span>${row.name}</span></button>`)}</div>
          <p class="gm-pc-sum" aria-live="polite">${t({ ar: `${localDigits(yes)} من ${localDigits(feats.length)} ميزات تعمل على ${plat.name}`, en: `${yes} of ${feats.length} features work on ${plat.name}` })}</p>
          <ul class="gm-pc-list gm-rev" style="--i:1">${feats.map((row) => html`<li class=${ok(row) ? "" : "is-no"}><span aria-hidden="true">${ok(row) ? "✓" : "✕"}</span>${row.name}</li>`)}</ul>
        </div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
