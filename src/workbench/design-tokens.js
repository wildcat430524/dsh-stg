/**
 * STG design tokens: "Ink & Paper".
 *
 * One token set feeds every learning surface: the workbench, the journey
 * shell, the teacher panel, dialogs, popovers and the session page. Four
 * static palettes and the host palette share the same names:
 *
 *   dsh (default)         the host's actual surface, label and action colors
 *   warm light            ivory sheets, terracotta controls, apricot selection
 *   warm dark             warm charcoal surfaces, apricot links
 *   classic light         neutral graphite, ink-blue links
 *   classic dark          blue-black slate
 *
 * Body text clears WCAG 4.5:1 on every surface in all four palettes; muted
 * text clears 4.5:1 on s0..s2 and faint text clears 4.5:1 on s1.
 *
 * Motion is a small, named vocabulary. Durations stay short (90-480ms),
 * entrances use an expo-out curve, popovers a gently damped spring, and every
 * animation is removed under prefers-reduced-motion (see motionCSS).
 */

/** Every root that owns tokens. Popovers and dialogs inherit from their parent. */
export const TOKEN_SCOPE = '.stgw-root,.stgj-root,.stgt-frame,.stgw-onboarding,.stgm-dialog,.stgr-dialog,.stgmm-zoom,.stgv-lightbox,.stgt-diagram,.stgl-page';

const DARK_HOST = ':is(html[data-theme=dark],html[data-app-theme=dark],body[data-ds-dark-theme],html[data-ds-dark-theme])';
const DARK_SELF = ':where(.stgw-dark,[data-theme=dark],[data-ds-dark-theme])';
const CLASSIC = 'html:is([data-stg-palette=classic],[data-stg-palette=dsh])';
const CLASSIC_DARK_HOST = `${CLASSIC}:is([data-theme=dark],[data-app-theme=dark],[data-ds-dark-theme])`;

const scope = `:is(${TOKEN_SCOPE})`;

/** Aliases keep the older --stgw-* / --teacher-* names pointing at the system. */
const aliases = `
  --stgw-canvas:var(--stg-s0);--stgw-paper:var(--stg-s1);--stgw-bg:var(--stg-s1);--stgw-surface:var(--stg-s1);
  --stgw-soft:var(--stg-s2);--stgw-line:var(--stg-hair);--stgw-ink:var(--stg-ink);--stgw-heading:var(--stg-ink-heading);
  --stgw-muted:var(--stg-ink-muted);--stgw-faint:var(--stg-ink-faint);--stgw-accent:var(--stg-accent);
  --stgw-active:var(--stg-accent-soft);--stgw-warn:var(--stg-warn);--stgw-danger:var(--stg-danger);
  --stgw-selection-bg:var(--stg-marker);--stgw-selection-ink:var(--stg-marker-ink);
  --stgw-reader-canvas:var(--stg-s0);--stgw-reader-paper:var(--stg-s1);--stgw-reader-ink:var(--stg-ink);
  --stgw-reader-heading:var(--stg-ink-heading);--stgw-reader-accent:var(--stg-accent-text);--stgw-reader-line:var(--stg-hair);
  --stgw-code-bg:var(--stg-code-bg);--stgw-code-toolbar:var(--stg-code-bar);--stgw-code-line:var(--stg-code-line);
  --stgw-sample-bg:var(--stg-code-bg);--stgw-sample-bar:var(--stg-code-bar);--stgw-sample-line:var(--stg-code-line);
  --stgw-sample-ink:var(--stg-code-ink);--stgw-sample-muted:var(--stg-syn-comment);--stgw-sample-focus:var(--stg-focus);
  --stgw-sample-keyword:var(--stg-syn-keyword);--stgw-sample-string:var(--stg-syn-string);--stgw-sample-number:var(--stg-syn-number);
  --stgw-sample-title:var(--stg-syn-title);--stgw-sample-name:var(--stg-syn-name);--stgw-sample-scroll:var(--stg-hair-strong);
  --stgw-font:var(--stg-font-ui);--stgw-mono:var(--stg-font-mono);
  --teacher-ink:var(--stg-ink);--teacher-muted:var(--stg-ink-muted);--teacher-paper:var(--stg-s1);
  --teacher-line:var(--stg-hair);--teacher-accent:var(--stg-accent);--teacher-wash:var(--stg-s2);`;

export const tokensCSS = `
${scope}{
  /* Surfaces: canvas, sheet, recessed, pressed, raised */
  --stg-s0:#f0eee6;--stg-s1:#faf9f5;--stg-s2:#f5f4ef;--stg-s3:#ebe9e1;--stg-s-elev:#fffefa;
  --stg-track:#eceae2;--stg-tab-active:#ffffff;
  /* Ink */
  --stg-ink-heading:#1f1e1d;--stg-ink:#353531;--stg-ink-muted:#66655f;--stg-ink-faint:#716f68;
  /* Hairlines */
  --stg-hair:#e3e1d8;--stg-hair-strong:#d3d1c8;--stg-hair-subtle:rgba(26,25,22,.065);
  /* Accent: terracotta controls, deeper text on pale tints */
  --stg-accent:#d97757;--stg-accent-hover:#c66547;--stg-accent-press:#b6573b;
  --stg-accent-soft:rgba(217,119,87,.11);--stg-accent-softer:rgba(217,119,87,.05);--stg-accent-border:rgba(217,119,87,.28);
  --stg-accent-text:#984b33;--stg-accent-on:#ffffff;--stg-focus:#bd5f42;--stg-action-shadow:0 1px 2px rgba(92,34,15,.36);
  /* Status */
  --stg-ok:#3a7a42;--stg-ok-soft:rgba(58,122,66,.1);
  --stg-warn:#9a5b13;--stg-warn-bg:#faf3e7;--stg-warn-soft:rgba(154,91,19,.1);
  --stg-danger:#b53a33;--stg-danger-soft:rgba(181,58,51,.08);
  /* Highlighter: text selection and marks */
  --stg-marker:#f4dbcf;--stg-marker-ink:#512d21;
  /* Reading furniture */
  --stg-quote-bg:#f2f1ea;--stg-quote-border:#d6d2c5;
  --stg-code-bg:#f3f2ec;--stg-code-bar:#eeece4;--stg-code-line:#e1dfd6;--stg-code-ink:#2f2d29;
  --stg-inline-code-bg:#efede5;--stg-inline-code-ink:#48463f;
  --stg-syn-keyword:#8b3f79;--stg-syn-string:#2f6f4e;--stg-syn-number:#9a5a14;--stg-syn-title:#2f5c8f;
  --stg-syn-name:#a8443a;--stg-syn-comment:#736f66;
  /* Inverted chrome (selection toolbar, tooltips) */
  --stg-invert-bg:#1f1e1b;--stg-invert-ink:#f0eee6;--stg-invert-muted:#b9b6ad;--stg-invert-hover:rgba(255,255,255,.09);
  --stg-invert-accent:#f2aa91;
  /* Scrim */
  --stg-scrim:rgba(26,25,22,.32);
  /* Elevation */
  --stg-card-shadow:0 0 0 1px rgba(26,25,22,.055),0 1px 2px rgba(26,25,22,.035);
  --stg-sheet-shadow:0 0 0 1px rgba(26,25,22,.05),0 1px 2px rgba(26,25,22,.04),0 10px 30px -18px rgba(26,25,22,.16);
  --stg-raise-shadow:0 0 0 1px rgba(26,25,22,.06),0 2px 4px rgba(26,25,22,.04),0 12px 28px -12px rgba(26,25,22,.16);
  --stg-tab-shadow:0 0 0 .5px rgba(26,25,22,.07),0 1px 2px rgba(26,25,22,.08);
  --stg-popover-shadow:0 0 0 1px rgba(26,25,22,.07),0 4px 10px -2px rgba(26,25,22,.06),0 18px 40px -8px rgba(26,25,22,.16);
  --stg-dialog-shadow:0 0 0 1px rgba(26,25,22,.06),0 10px 24px -6px rgba(26,25,22,.12),0 40px 80px -20px rgba(26,25,22,.28);
  --stg-composer-ring:0 0 0 1px rgba(26,25,22,.1),0 1px 2px rgba(26,25,22,.04);
  --stg-composer-ring-hover:0 0 0 1px rgba(26,25,22,.17),0 2px 6px rgba(26,25,22,.05);
  --stg-composer-ring-focus:0 0 0 1px var(--stg-focus),0 0 0 4px rgba(217,119,87,.13),0 2px 10px rgba(26,25,22,.05);
  /* Shape */
  --stg-r-xs:6px;--stg-r-ctl:8px;--stg-r-inner:10px;--stg-r-card:12px;--stg-r-panel:14px;--stg-r-xl:18px;
  /* Type */
  --stg-font-ui:"Segoe UI Variable Text","Segoe UI",-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei UI","Microsoft YaHei","Noto Sans SC","Hiragino Sans GB",system-ui,sans-serif;
  --stg-font-display:"Segoe UI Variable Display","Segoe UI",-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei UI","Microsoft YaHei","Noto Sans SC","Hiragino Sans GB",system-ui,sans-serif;
  --stg-font-mono:"Cascadia Code","JetBrains Mono","SF Mono","SFMono-Regular",Menlo,Consolas,"Microsoft YaHei UI","PingFang SC",ui-monospace,monospace;
  /* Motion */
  --stg-ease-out:cubic-bezier(.16,1,.3,1);
  --stg-ease-standard:cubic-bezier(.2,0,0,1);
  --stg-ease-in:cubic-bezier(.4,0,1,1);
  --stg-ease-spring:linear(0,.08,.255,.457,.644,.796,.907,.98,1.022,1.041,1.046,1.042,1.033,1.024,1.016,1.009,1.004,1.001,.999,.998,1);
  --stg-dur-1:90ms;--stg-dur-2:150ms;--stg-dur-3:220ms;--stg-dur-4:320ms;--stg-dur-5:480ms;
  --stgw-ease:var(--stg-ease-out);--stgw-motion-fast:150ms;--stgw-motion-normal:220ms;
${aliases}
  color-scheme:light;
}

${DARK_HOST} ${scope},
${scope}${DARK_SELF}{
  --stg-s0:#242422;--stg-s1:#2b2b29;--stg-s2:#272725;--stg-s3:#393936;--stg-s-elev:#323230;
  --stg-track:#21211f;--stg-tab-active:#41413e;
  --stg-ink-heading:#faf9f5;--stg-ink:#e7e6df;--stg-ink-muted:#b6b5ac;--stg-ink-faint:#a3a299;
  --stg-hair:#41413d;--stg-hair-strong:#585852;--stg-hair-subtle:rgba(255,250,240,.06);
  --stg-accent:#d97757;--stg-accent-hover:#c66547;--stg-accent-press:#b6573b;
  --stg-accent-soft:rgba(217,119,87,.16);--stg-accent-softer:rgba(217,119,87,.08);--stg-accent-border:rgba(217,119,87,.36);
  --stg-accent-text:#eea48b;--stg-accent-on:#ffffff;--stg-focus:#e58c6e;
  --stg-ok:#86c08b;--stg-ok-soft:rgba(134,192,139,.14);
  --stg-warn:#ddb06e;--stg-warn-bg:#2a2216;--stg-warn-soft:rgba(221,176,110,.13);
  --stg-danger:#ee8a80;--stg-danger-soft:rgba(238,138,128,.12);
  --stg-marker:rgba(217,119,87,.28);--stg-marker-ink:#fff4ee;
  --stg-quote-bg:#242422;--stg-quote-border:#585852;
  --stg-code-bg:#242422;--stg-code-bar:#30302d;--stg-code-line:#41413d;--stg-code-ink:#e7e6df;
  --stg-inline-code-bg:#393936;--stg-inline-code-ink:#f2eee7;
  --stg-syn-keyword:#d7a6cf;--stg-syn-string:#9ccfa8;--stg-syn-number:#e6be86;--stg-syn-title:#92bfe8;
  --stg-syn-name:#ee9f95;--stg-syn-comment:#aaa79d;
  --stg-invert-bg:#3e3d3a;--stg-invert-ink:#f1eee7;--stg-invert-muted:#b4b0a6;--stg-invert-hover:rgba(255,255,255,.08);
  --stg-invert-accent:#f2aa91;
  --stg-scrim:rgba(6,6,5,.56);
  --stg-card-shadow:inset 0 0 0 1px rgba(255,250,240,.05);
  --stg-sheet-shadow:inset 0 0 0 1px rgba(255,250,240,.045),0 1px 0 rgba(255,250,240,.02),0 12px 32px -16px rgba(0,0,0,.5);
  --stg-raise-shadow:inset 0 0 0 1px rgba(255,250,240,.07),0 12px 28px -12px rgba(0,0,0,.55);
  --stg-tab-shadow:inset 0 0 0 1px rgba(255,250,240,.06),inset 0 1px 0 rgba(255,250,240,.05),0 1px 2px rgba(0,0,0,.3);
  --stg-popover-shadow:inset 0 0 0 1px rgba(255,250,240,.08),0 18px 44px -8px rgba(0,0,0,.62);
  --stg-dialog-shadow:inset 0 0 0 1px rgba(255,250,240,.08),0 40px 80px -20px rgba(0,0,0,.7);
  --stg-composer-ring:inset 0 0 0 1px rgba(255,250,240,.09),0 1px 2px rgba(0,0,0,.25);
  --stg-composer-ring-hover:inset 0 0 0 1px rgba(255,250,240,.15),0 2px 8px rgba(0,0,0,.3);
  --stg-composer-ring-focus:inset 0 0 0 1px var(--stg-focus),0 0 0 3px rgba(217,119,87,.2),0 4px 14px rgba(0,0,0,.3);
  /* Legacy dark blocks (experience-style) redeclare --stgw-* at this same
     specificity; restate the aliases so the system palette still wins. */
${aliases}
  color-scheme:dark;
  -webkit-font-smoothing:antialiased;
}

${CLASSIC} ${scope}{
  --stg-s0:#f1f2f4;--stg-s1:#ffffff;--stg-s2:#f6f7f8;--stg-s3:#eceef1;--stg-s-elev:#ffffff;
  --stg-track:#e9ebef;--stg-tab-active:#ffffff;
  --stg-ink-heading:#191c21;--stg-ink:#2e333a;--stg-ink-muted:#545b66;--stg-ink-faint:#666d78;
  --stg-hair:#e3e6ea;--stg-hair-strong:#ccd1d8;--stg-hair-subtle:rgba(25,28,33,.065);
  --stg-accent:#2a3039;--stg-accent-hover:#1b2027;--stg-accent-press:#12161b;
  --stg-accent-soft:rgba(42,48,57,.075);--stg-accent-softer:rgba(42,48,57,.045);--stg-accent-border:rgba(42,48,57,.24);
  --stg-accent-text:#2c5a97;--stg-accent-on:#ffffff;--stg-focus:#3d6db5;--stg-action-shadow:none;
  --stg-marker:#d6e3f5;--stg-marker-ink:#15233a;
  --stg-quote-bg:#f6f7f8;--stg-quote-border:#c9d0d9;
  --stg-code-bg:#f6f7f8;--stg-code-bar:#eef0f3;--stg-code-line:#e1e5ea;--stg-code-ink:#262b32;
  --stg-inline-code-bg:#eff1f4;--stg-inline-code-ink:#2f3844;
  --stg-syn-keyword:#8a3f86;--stg-syn-string:#2c6e4f;--stg-syn-number:#975a16;--stg-syn-title:#2c5a97;
  --stg-syn-name:#a7433d;--stg-syn-comment:#6c737e;
  --stg-invert-bg:#1c2026;--stg-invert-ink:#f1f3f5;--stg-invert-muted:#b4bac3;--stg-invert-accent:#9ebbe6;
  --stg-composer-ring-focus:0 0 0 1px #3d6db5,0 0 0 4px rgba(61,109,181,.14),0 2px 10px rgba(25,28,33,.05);
}

${CLASSIC_DARK_HOST} ${scope},
${CLASSIC} body[data-ds-dark-theme] ${scope}{
  --stg-s0:#111316;--stg-s1:#16191d;--stg-s2:#1c2025;--stg-s3:#252a30;--stg-s-elev:#1e2227;
  --stg-track:#14171a;--stg-tab-active:#2a3037;
  --stg-ink-heading:#eceff3;--stg-ink:#cbd1d9;--stg-ink-muted:#99a1ac;--stg-ink-faint:#858d98;
  --stg-hair:#282d34;--stg-hair-strong:#394049;--stg-hair-subtle:rgba(230,236,245,.06);
  --stg-accent:#dce1e8;--stg-accent-hover:#eef1f5;--stg-accent-press:#c7ced8;
  --stg-accent-soft:rgba(220,225,232,.1);--stg-accent-softer:rgba(220,225,232,.06);--stg-accent-border:rgba(220,225,232,.28);
  --stg-accent-text:#9ebbe6;--stg-accent-on:#111316;--stg-focus:#7ea3da;
  --stg-marker:rgba(126,163,218,.3);--stg-marker-ink:#f2f6fc;
  --stg-quote-bg:#1b1f24;--stg-quote-border:#3e4651;
  --stg-code-bg:#1b1f24;--stg-code-bar:#21262c;--stg-code-line:#2c323a;--stg-code-ink:#e1e6ed;
  --stg-inline-code-bg:#232830;--stg-inline-code-ink:#dfe5ed;
  --stg-syn-keyword:#d3a8d8;--stg-syn-string:#9fd0ae;--stg-syn-number:#e4bf8b;--stg-syn-title:#9ec3ee;
  --stg-syn-name:#f0a39b;--stg-syn-comment:#8b939e;
  --stg-invert-bg:#2a3037;--stg-invert-ink:#eef1f5;--stg-invert-muted:#aab2bd;--stg-invert-accent:#9ebbe6;
  --stg-composer-ring-focus:inset 0 0 0 1px #7ea3da,0 0 0 3px rgba(126,163,218,.2),0 4px 14px rgba(0,0,0,.3);
}

/* DSH exposes semantic aliases on the app root. Keep neutral fallbacks for
   isolated previews and for older clients without those aliases. */
html:root[data-stg-palette=dsh] ${scope}{
  --stg-s0:var(--dsw-alias-bg-base,light-dark(#fff,#15171b));
  --stg-s1:var(--stg-s0);
  --stg-s2:color-mix(in srgb,var(--stg-ink-heading) 4%,var(--stg-s0));
  --stg-s3:color-mix(in srgb,var(--stg-ink-heading) 8%,var(--stg-s0));
  --stg-s-elev:var(--dsw-alias-bg-layer-1,light-dark(#fff,#22252b));
  --stg-track:var(--stg-s2);
  --stg-ink-heading:var(--dsw-alias-label-primary,light-dark(#101216,#f4f5f7));
  --stg-ink:color-mix(in srgb,var(--stg-ink-heading) 92%,var(--stg-s0));
  --stg-ink-muted:var(--dsw-alias-label-secondary,light-dark(#565e69,#b6beca));
  --stg-ink-faint:color-mix(in srgb,var(--stg-ink-heading) 65%,var(--stg-s0));
  --stg-hair:var(--dsw-alias-border-l2,light-dark(#e5e7eb,#35393f));
  --stg-hair-strong:var(--dsw-alias-border-l3,light-dark(#cdd2db,#4d535c));
  --stg-accent:var(--dsw-alias-button-primary-fill,var(--stg-ink-heading));
  --stg-accent-hover:var(--dsw-alias-button-primary-hover,color-mix(in srgb,var(--stg-accent) 85%,var(--stg-s0)));
  --stg-accent-press:color-mix(in srgb,var(--stg-accent) 76%,var(--stg-s0));
  --stg-accent-on:var(--dsw-alias-label-primary-inverted,var(--stg-s0));
  --stg-accent-text:light-dark(#2c58ad,#9bbcff);
  --stg-accent-border:color-mix(in srgb,var(--stg-accent-text) 27%,transparent);
  --stg-accent-soft:color-mix(in srgb,var(--stg-accent-text) 10%,transparent);
  --stg-accent-softer:color-mix(in srgb,var(--stg-accent-text) 5%,transparent);
  --stg-focus:var(--dsw-focus-ring-color,var(--stg-accent-text));
  --stg-sheet-shadow:none;
  --stg-card-shadow:inset 0 0 0 1px var(--stg-hair);
  --stg-code-bg:var(--stg-s2);--stg-code-bar:var(--stg-s2);--stg-code-line:var(--stg-hair);
  --stg-quote-bg:var(--stg-accent-softer);--stg-quote-border:var(--stg-accent-border);
  --stg-font-ui:var(--dsw-font-family-base,"Segoe UI Variable Text","Segoe UI","PingFang SC","Microsoft YaHei UI",system-ui,sans-serif);
  --stg-font-display:var(--stg-font-ui);
}
`;

/**
 * Shared keyframes. Only opacity, translate and clip-path move: geometry that
 * scripts measure (left/top/width/height, transform) is never animated here.
 */
export const motionCSS = `
@keyframes stg-fade{from{opacity:0}}
@keyframes stg-rise{from{opacity:0;translate:0 8px}}
@keyframes stg-rise-sm{from{opacity:0;translate:0 4px}}
@keyframes stg-drop{from{opacity:0;translate:0 -6px}}
@keyframes stg-slide-in{from{opacity:0;translate:10px 0}}
@keyframes stg-sheet{from{opacity:0;translate:0 10px;scale:.985}}
@keyframes stg-scrim{from{opacity:0}}
@keyframes stg-fill{from{clip-path:inset(0 100% 0 0 round 999px)}to{clip-path:inset(0 0 0 0 round 999px)}}
@keyframes stg-shimmer{from{background-position:150% 0}to{background-position:-50% 0}}
@keyframes stg-pulse{50%{opacity:.45}}
@keyframes stg-spin{to{rotate:360deg}}
/* Reduced motion: every plugin-owned surface stops moving. The DSH conversation
   hosted inside the teacher panel (.stgt-chat) keeps the host's own policy. */
@media(prefers-reduced-motion:reduce){
  :is(${TOKEN_SCOPE}),:is(${TOKEN_SCOPE}) :not(.stgt-chat *),:is(${TOKEN_SCOPE}) :not(.stgt-chat *)::before,:is(${TOKEN_SCOPE}) :not(.stgt-chat *)::after,
  :is(${TOKEN_SCOPE})::backdrop,:is(${TOKEN_SCOPE}) :not(.stgt-chat *)::backdrop{animation:none!important;transition:none!important;scroll-behavior:auto!important}
}
`;
