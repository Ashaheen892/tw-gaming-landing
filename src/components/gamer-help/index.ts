import { html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { emptyCopy } from "../../utils/ui.js";
import { contactActions } from "../../utils/contact.js";
import { mount } from "../../utils/section.js";

const css = `.gm-gh { max-width: 900px; margin-inline: auto; background: #07080f; color: #e8ecff; border: 1px solid #262a40; }
.gm-gh-bar { display: flex; align-items: center; gap: 8px; padding: 10px 14px; background: #151829; font-size: .76rem; color: #8a90b0; }
.gm-gh-bar i { width: 11px; height: 11px; border-radius: 50%; background: #ff5f56; }
.gm-gh-bar i:nth-child(2) { background: #ffbd2e; }
.gm-gh-bar i:nth-child(3) { background: #27c93f; margin-inline-end: 8px; }
.gm-gh-body { display: grid; gap: 12px; padding: clamp(20px, 4vw, 36px); }
.gm-gh .gm-h2 { color: #fff; }
.gm-gh .gm-kicker { color: var(--accent); }
.gm-gh-text { color: #b4b9d6; }
.gm-gh-hours { color: var(--accent); font-size: .84rem; }
.gm-gh-hours::before { content: "// "; opacity: .6; }
.gm-gh-acts { display: grid; gap: 6px; margin-top: 8px; }
.gm-gh-acts a { display: flex; flex-wrap: wrap; gap: 10px; padding: 12px 14px; background: #10121e; border-inline-start: 3px solid var(--accent); transition: background .2s; }
.gm-gh-acts a:hover { background: #1c2033; }
.gm-gh-acts small { color: var(--accent-2); font-weight: 700; }
.gm-gh-acts small::before { content: "> "; color: var(--accent); }
.gm-gh-acts b { overflow-wrap: anywhere; font-weight: 500; }`;

export default class GamerHelp extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "gm-gamer-help", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const actions = contactActions(cfg);
    return html`<section id="contact" class=${`gm-root gm-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)} aria-label=${localizedString(cfg.title) || t({ ar: "تواصل", en: "Contact" })}>
      <div class="gm-wrap">
        <div class="gm-gh gm-rev">
          <div class="gm-gh-bar" aria-hidden="true"><i></i><i></i><i></i>support.exe</div>
          <div class="gm-gh-body">
            ${localizedString(cfg.kicker) ? html`<p class="gm-kicker">${localizedString(cfg.kicker)}</p>` : nothing}
            ${localizedString(cfg.title) ? html`<h2 class="gm-h2">${localizedString(cfg.title)}</h2>` : nothing}
            ${localizedString(cfg.text) ? html`<p class="gm-gh-text">${localizedString(cfg.text)}</p>` : nothing}
            ${localizedString(cfg.hours) ? html`<p class="gm-gh-hours">${localizedString(cfg.hours)}</p>` : nothing}
            ${actions.length ? html`<div class="gm-gh-acts">${actions.map((item) => html`<a href=${item.href} target=${item.kind === "wa" ? "_blank" : "_self"} rel="noopener"><small>${item.kicker}</small><b>${item.value}</b></a>`)}</div>` : emptyCopy()}
          </div>
        </div>
      </div>
    </section>`;
  }
}
