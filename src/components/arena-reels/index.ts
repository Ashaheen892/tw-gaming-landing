import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString, t, isRtl } from "../../utils/config.js";
import { schemeOf, renderCta } from "../../utils/landing.js";
import { sectionStyle } from "../../utils/styles.js";
import { heading, rows, emptyCopy } from "../../utils/ui.js";
import { watchReels } from "../../utils/reels.js";
import { clipUrl, isFileClip, frameSrc } from "../../utils/video.js";
import { mount } from "../../utils/section.js";

const css = `.gm-rl-media { position: relative; overflow: hidden; background: #111; }
.gm-rl-media > video, .gm-rl-media > img, .gm-rl-media > iframe, .gm-rl-media > .gm-ph { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; border: 0; }
.gm-rl-tap { position: absolute; z-index: 2; inset: 0; border: 0; background: transparent; cursor: pointer; }
.gm-rl-snd { position: absolute; z-index: 3; top: 10px; inset-inline-end: 10px; padding: 3px 10px; border-radius: 999px; background: rgba(0,0,0,.55); color: #fff; font-size: .7rem; pointer-events: none; }

.gm-rl-st { position: relative; height: clamp(440px, 60vw, 560px); display: grid; place-items: center; overflow: hidden; }
.gm-rl-card { position: absolute; width: min(64vw, 280px); aspect-ratio: 9 / 16; transition: transform .5s, opacity .5s, filter .5s; clip-path: polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px); }
.gm-rl-card .gm-rl-media { position: absolute; inset: 0; }
.gm-rl-card.is-front { z-index: 3; box-shadow: 0 0 0 3px var(--accent); }
.gm-rl-card.is-side { z-index: 2; filter: brightness(.5); }
.gm-rl-card.is-back { z-index: 1; opacity: 0; }
.gm-rl-cap2 { position: absolute; z-index: 4; inset: auto 0 0; display: grid; gap: 6px; padding: 50px 14px 16px; background: linear-gradient(0deg, rgba(0,0,0,.85), transparent); color: #fff; pointer-events: none; }
.gm-rl-cap2 .gm-btn { pointer-events: auto; }
.gm-rl-arrows { display: flex; justify-content: center; gap: 10px; margin-top: 14px; }
.gm-rl-arrows button { min-width: 52px; height: 44px; border: 2px solid var(--ink); background: none; color: var(--ink); font-weight: 900; cursor: pointer; }`;

export default class ArenaReels extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};
  @state() private active = -1;
  @state() private opened: number[] = [];
  @state() private at = 0;
  private stopReels = () => {};
  protected updated() {
    this.stopReels();
    this.stopReels = watchReels(this);
  }
  private tap(index: number, video: string) {
    this.at = index;
    if (!video) return;
    if (!isFileClip(video)) {
      if (!this.opened.includes(index)) this.opened = [...this.opened, index];
      return;
    }
    this.active = this.active === index ? -1 : index;
    this.querySelectorAll<HTMLVideoElement>("video[data-reel]").forEach((el) => {
      const mine = Number(el.dataset.reel) === this.active;
      el.muted = !mine;
      if (mine) void el.play().catch(() => undefined);
    });
  }
  private media(clip: { video: string; poster: string; name: string }, index: number) {
    const file = clip.video && isFileClip(clip.video);
    const frame = clip.video && !file && this.opened.includes(index);
    return html`${file
      ? html`<video data-reel=${index} src=${clip.video} poster=${clip.poster || nothing} muted loop playsinline preload="metadata" aria-label=${clip.name}></video>`
      : frame
        ? html`<iframe src=${frameSrc(clip.video)} title=${clip.name} allow="autoplay; encrypted-media; picture-in-picture"></iframe>`
        : clip.poster ? html`<img src=${clip.poster} alt=${clip.name} loading="lazy" />` : html`<span class="gm-ph"></span>`}
      ${frame ? nothing : html`<button type="button" class="gm-rl-tap" aria-label=${file ? (this.active === index ? t({ ar: "كتم الصوت", en: "Mute" }) : t({ ar: "تشغيل بالصوت", en: "Play with sound" })) : t({ ar: "تشغيل الفيديو", en: "Play video" })} @click=${() => this.tap(index, clip.video)}></button>`}
      ${clip.video && !frame ? html`<span class="gm-rl-snd" aria-hidden="true">${file && this.active === index ? t({ ar: "بالصوت", en: "Sound on" }) : t({ ar: "▶ اضغط للصوت", en: "▶ Tap for sound" })}</span>` : nothing}`;
  }

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "gm-arena-reels", css);
  }

  disconnectedCallback() {
    this.stop();
    this.stopReels();
    super.disconnectedCallback();
  }

  render() {

    const cfg = getConfig(this.config);
    const clips = rows<Record<string, any>>(cfg, "items")
      .map((row) => ({ video: clipUrl(row.video), poster: String(row.poster || "").trim(), name: localizedString(row.name), detail: localizedString(row.detail), button: localizedString(row.button), url: String(row.url || "").trim() }))
      .filter((row) => row.video || row.poster);
    const at = Math.min(this.at, Math.max(0, clips.length - 1));
    void at;

    const n = clips.length;
    const go = (d: number) => { this.at = (at + d + n) % n; this.active = -1; };
    const place = (i: number) => {
      let off = i - at;
      if (off > n / 2) off -= n;
      if (off < -n / 2) off += n;
      const side = isRtl() ? -1 : 1;
      if (off === 0) return { cls: "is-front", style: "transform: none" };
      if (Math.abs(off) === 1) return { cls: "is-side", style: `transform: translateX(${off * side * 62}%) rotate(${off * side * 7}deg) scale(.86)` };
      return { cls: "is-back", style: "transform: scale(.7)" };
    };
    return html`<section id="reels" class=${`gm-root gm-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="gm-wrap">
        ${heading(cfg)}
        ${n ? html`<div class="gm-rl-st gm-rev">${clips.map((clip, i) => {
          const p = place(i);
          return html`<article class=${`gm-rl-card ${p.cls}`} style=${p.style} aria-hidden=${i === at ? "false" : "true"}>
            <div class="gm-rl-media">${i === at ? this.media(clip, i) : clip.poster ? html`<img src=${clip.poster} alt="" loading="lazy" />` : html`<span class="gm-ph"></span>`}</div>
            ${i === at ? html`<div class="gm-rl-cap2"><b>${clip.name}</b>${clip.detail ? html`<small>${clip.detail}</small>` : nothing}${clip.button ? renderCta(clip.button, clip.url) : nothing}</div>` : html`<button type="button" class="gm-rl-tap" tabindex="-1" @click=${() => { this.at = i; this.active = -1; }}></button>`}
          </article>`;
        })}</div>
        ${n > 1 ? html`<div class="gm-rl-arrows"><button type="button" aria-label=${t({ ar: "السابق", en: "Previous" })} @click=${() => go(-1)}>${isRtl() ? "›" : "‹"}</button><button type="button" aria-label=${t({ ar: "التالي", en: "Next" })} @click=${() => go(1)}>${isRtl() ? "‹" : "›"}</button></div>` : nothing}` : emptyCopy()}
      </div>
    </section>`;
  }
}
