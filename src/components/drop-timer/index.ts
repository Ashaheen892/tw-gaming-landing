import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf, renderCta } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { img, numOf, localDigits } from "../../utils/ui.js";
import { endOf, partsOf } from "../../utils/clock.js";
import { mount } from "../../utils/section.js";

const css = `.gm-dt { position: relative; display: grid; gap: 26px; align-items: center; padding: clamp(24px, 5vw, 50px); overflow: hidden; background: #07080f; color: #e8ecff; clip-path: polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px); }
@container (min-width: 900px) { .gm-dt { grid-template-columns: 1fr 1fr; } }
.gm-dt figure { aspect-ratio: 4 / 3; background: #151829; clip-path: polygon(0 0, 100% 0, 100% 85%, 85% 100%, 0 100%); }
.gm-dt figure img { width: 100%; height: 100%; object-fit: cover; }
.gm-dt .gm-h2 { color: #fff; }
.gm-dt-clock { display: flex; gap: 8px; margin: 18px 0; direction: ltr; }
html[dir="rtl"] .gm-dt-clock { justify-content: flex-end; }
.gm-dt-clock div { display: grid; justify-items: center; min-width: 74px; padding: 10px 6px; background: #151829; border-bottom: 3px solid var(--accent); }
.gm-dt-clock b { font-family: var(--display); font-size: 2.6rem; line-height: 1; color: var(--accent); }
.gm-dt-clock small { font-size: .7rem; color: #8a90b0; }
.gm-dt-stock { display: grid; gap: 6px; margin-bottom: 18px; font-size: .84rem; }
.gm-dt-stock span { height: 10px; background: #1c2033; }
.gm-dt-stock i { display: block; height: 100%; width: var(--s); background: linear-gradient(90deg, var(--accent-2), var(--accent)); }`;

export default class DropTimer extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};
  @state() private tick = 0;
  private beat = 0;
  protected firstUpdated() {
    this.beat = window.setInterval(() => {
      if (!this.isConnected) { window.clearInterval(this.beat); return; }
      this.tick++;
    }, 1000);
  }

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "gm-drop-timer", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    void this.tick;
    const end = endOf(cfg.ends, "gm-drop-end", numOf(cfg.hours, 72));
    const p = partsOf(end);
    const left = Math.min(100, Math.max(0, numOf(cfg.stock_left, 30)));
    const cell = (v: number, label: string) => html`<div><b>${localDigits(String(v).padStart(2, "0"))}</b><small>${label}</small></div>`;
    return html`<section id="drop" class=${`gm-root gm-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="gm-wrap">
        <div class="gm-dt gm-rev">
          <figure>${img(cfg.image, localizedString(cfg.title))}</figure>
          <div>
            ${localizedString(cfg.kicker) ? html`<p class="gm-kicker">${localizedString(cfg.kicker)}</p>` : nothing}
            ${localizedString(cfg.title) ? html`<h2 class="gm-h2">${localizedString(cfg.title)}</h2>` : nothing}
            ${p.over ? html`<p class="gm-dt-stock">${localizedString(cfg.over_text) || t({ ar: "انتهى الإصدار", en: "The drop is over" })}</p>` : html`<div class="gm-dt-clock" role="timer">
              ${cell(p.d, t({ ar: "يوم", en: "days" }))}${cell(p.h, t({ ar: "ساعة", en: "hrs" }))}${cell(p.m, t({ ar: "دقيقة", en: "min" }))}${cell(p.s, t({ ar: "ثانية", en: "sec" }))}
            </div>`}
            <div class="gm-dt-stock"><b>${t({ ar: `بقي ${localDigits(left)}٪ من الكمية`, en: `${left}% of stock left` })}</b><span aria-hidden="true"><i style=${`--s:${left}%`}></i></span></div>
            ${renderCta(cfg.button, String(cfg.url || ""))}
          </div>
        </div>
      </div>
    </section>`;
  }
}
