/**
 * STG design tokens: "Ink & Paper".
 *
 * One token set feeds every learning surface: the workbench, the journey
 * shell, the teacher panel, dialogs, popovers and the session page. Four
 * static palettes and the host palette share the same names:
 *
 *   dsh (default)         the host's actual surface, label and action colors
 *   warm light            rice-paper sheets, ink actions, cinnabar tutor marks
 *   warm dark             warm charcoal surfaces, apricot tutor marks
 *   classic light         cool graphite, ink-blue tutor marks
 *   classic dark          blue-black slate
 *
 * Colour says who is speaking, the way a marked-up exercise book does:
 *
 *   --stg-act             ink. What the learner does: save, step, choose.
 *   --stg-accent          cinnabar. The tutor, and the one next step on a page.
 *   --stg-accent-draw     the same voice for thin lines and diagrams, where the
 *                         button tone would sink into a dark sheet.
 *   --stg-ok              pine green. Saved or mastered, never decoration.
 *
 * STG Desk uses the same values (src/theme-studio.css); change both together.
 *
 * Body and muted text clear WCAG 4.5:1 on every surface in all four palettes.
 * Faint text clears it on s0, s1 and s2. White labels clear it on every state
 * of the filled accent, so no label needs a text shadow to stay readable.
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
  --stg-s0:#efece8;--stg-s1:#fbfaf7;--stg-s2:#f6f4f0;--stg-s3:#eae7e1;--stg-s-elev:#ffffff;
  --stg-track:#e6e3dd;--stg-tab-active:#ffffff;
  /* Ink */
  --stg-ink-heading:#1f1b18;--stg-ink:#38332f;--stg-ink-muted:#5f5953;--stg-ink-faint:#6f6963;
  /* Hairlines */
  --stg-hair:#e3dfda;--stg-hair-strong:#d0cbc4;--stg-hair-subtle:rgba(46,41,37,.075);
  /* The learner's own actions: ink on paper */
  --stg-act:#2e2925;--stg-act-hover:#45403b;--stg-act-press:#1f1b18;--stg-act-on:#fbfaf7;
  /* The tutor and the next step: cinnabar, with a deeper tone for text */
  --stg-accent:#ba4d2e;--stg-accent-hover:#a74024;--stg-accent-press:#94381f;
  --stg-accent-soft:rgba(186,77,46,.1);--stg-accent-softer:rgba(186,77,46,.05);--stg-accent-border:rgba(186,77,46,.3);
  --stg-accent-text:#993f24;--stg-accent-on:#ffffff;--stg-focus:#ba4d2e;
  --stg-accent-draw:#ba4d2e;--stg-accent-draw-on:#ffffff;
  /* Status */
  --stg-ok:#296e50;--stg-ok-soft:rgba(41,110,80,.1);
  --stg-warn:#8d5912;--stg-warn-bg:#faf3e6;--stg-warn-soft:rgba(141,89,18,.1);
  --stg-danger:#b12537;--stg-danger-soft:rgba(177,37,55,.07);
  /* Highlighter: text selection and marks */
  --stg-marker:#f5dcd0;--stg-marker-ink:#4a2417;
  /* Reading furniture */
  --stg-quote-bg:#f6f4f0;--stg-quote-border:#d0cbc4;
  --stg-code-bg:#f5f3ee;--stg-code-bar:#f0ede7;--stg-code-line:#e3dfda;--stg-code-ink:#2e2925;
  --stg-inline-code-bg:#efece6;--stg-inline-code-ink:#45403b;
  --stg-syn-keyword:#8b3f79;--stg-syn-string:#296e50;--stg-syn-number:#935413;--stg-syn-title:#2b5b92;
  --stg-syn-name:#a33d35;--stg-syn-comment:#6f6963;
  /* Inverted chrome (selection toolbar, tooltips) */
  --stg-invert-bg:#26211e;--stg-invert-ink:#f6f3ef;--stg-invert-muted:#b9b3ab;--stg-invert-hover:rgba(255,255,255,.1);
  --stg-invert-accent:#f0a98d;
  /* Scrim */
  --stg-scrim:rgba(31,27,24,.36);
  /* Elevation */
  --stg-card-shadow:0 0 0 1px rgba(46,41,37,.07),0 1px 2px rgba(46,41,37,.03);
  --stg-sheet-shadow:0 0 0 1px rgba(46,41,37,.055),0 1px 2px rgba(46,41,37,.03),0 14px 34px -22px rgba(46,41,37,.2);
  --stg-raise-shadow:0 0 0 1px rgba(46,41,37,.07),0 2px 4px rgba(46,41,37,.04),0 14px 30px -14px rgba(46,41,37,.18);
  --stg-tab-shadow:0 0 0 .5px rgba(46,41,37,.08),0 1px 2px rgba(46,41,37,.1);
  --stg-popover-shadow:0 0 0 1px rgba(46,41,37,.08),0 4px 10px -2px rgba(46,41,37,.06),0 20px 44px -10px rgba(46,41,37,.2);
  --stg-dialog-shadow:0 0 0 1px rgba(46,41,37,.06),0 10px 24px -6px rgba(46,41,37,.12),0 40px 80px -20px rgba(46,41,37,.3);
  --stg-composer-ring:0 0 0 1px rgba(46,41,37,.13),0 1px 2px rgba(46,41,37,.03);
  --stg-composer-ring-hover:0 0 0 1px rgba(46,41,37,.22),0 2px 6px rgba(46,41,37,.05);
  --stg-composer-ring-focus:0 0 0 1px var(--stg-focus),0 0 0 4px rgba(186,77,46,.12),0 2px 10px rgba(46,41,37,.05);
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
  --stg-s0:#191714;--stg-s1:#221f1d;--stg-s2:#1d1b19;--stg-s3:#3a3631;--stg-s-elev:#2d2926;
  --stg-track:#12100e;--stg-tab-active:#3a3631;
  --stg-ink-heading:#f6f3ef;--stg-ink:#dcd9d3;--stg-ink-muted:#ada8a1;--stg-ink-faint:#96918a;
  --stg-hair:#3c3834;--stg-hair-strong:#59544f;--stg-hair-subtle:rgba(246,243,239,.075);
  --stg-act:#e6e2dc;--stg-act-hover:#f7f5f1;--stg-act-press:#cfcac2;--stg-act-on:#191714;
  --stg-accent:#bf5133;--stg-accent-hover:#ad472c;--stg-accent-press:#9b3e25;
  --stg-accent-soft:rgba(223,130,97,.15);--stg-accent-softer:rgba(223,130,97,.075);--stg-accent-border:rgba(223,130,97,.36);
  --stg-accent-text:#efa487;--stg-accent-on:#ffffff;--stg-focus:#df8261;
  --stg-accent-draw:#df8261;--stg-accent-draw-on:#191714;
  --stg-ok:#82c4a0;--stg-ok-soft:rgba(130,196,160,.14);
  --stg-warn:#e0b16f;--stg-warn-bg:#2b2317;--stg-warn-soft:rgba(224,177,111,.13);
  --stg-danger:#ef8987;--stg-danger-soft:rgba(239,137,135,.12);
  --stg-marker:rgba(223,130,97,.32);--stg-marker-ink:#fff4ee;
  --stg-quote-bg:#1d1b19;--stg-quote-border:#59544f;
  --stg-code-bg:#1a1816;--stg-code-bar:#262320;--stg-code-line:#3c3834;--stg-code-ink:#e6e2dc;
  --stg-inline-code-bg:#35312d;--stg-inline-code-ink:#f0ece6;
  --stg-syn-keyword:#d7a6cf;--stg-syn-string:#97cdab;--stg-syn-number:#e6be86;--stg-syn-title:#92bfe8;
  --stg-syn-name:#ee9f95;--stg-syn-comment:#a09b93;
  --stg-invert-bg:#3a3631;--stg-invert-ink:#f6f3ef;--stg-invert-muted:#b9b3ab;--stg-invert-hover:rgba(255,255,255,.09);
  --stg-invert-accent:#f0a98d;
  --stg-scrim:rgba(8,7,6,.6);
  --stg-card-shadow:inset 0 0 0 1px rgba(246,243,239,.07);
  --stg-sheet-shadow:inset 0 0 0 1px rgba(246,243,239,.05),0 16px 36px -20px rgba(0,0,0,.55);
  --stg-raise-shadow:inset 0 0 0 1px rgba(246,243,239,.09),0 14px 30px -14px rgba(0,0,0,.6);
  --stg-tab-shadow:inset 0 0 0 1px rgba(246,243,239,.05),0 1px 2px rgba(0,0,0,.35);
  --stg-popover-shadow:inset 0 0 0 1px rgba(246,243,239,.09),0 20px 46px -10px rgba(0,0,0,.66);
  --stg-dialog-shadow:inset 0 0 0 1px rgba(246,243,239,.09),0 40px 80px -20px rgba(0,0,0,.72);
  --stg-composer-ring:inset 0 0 0 1px rgba(246,243,239,.13),0 1px 2px rgba(0,0,0,.25);
  --stg-composer-ring-hover:inset 0 0 0 1px rgba(246,243,239,.2),0 2px 8px rgba(0,0,0,.3);
  --stg-composer-ring-focus:inset 0 0 0 1px var(--stg-focus),0 0 0 3px rgba(223,130,97,.2),0 4px 14px rgba(0,0,0,.3);
  /* Legacy dark blocks (experience-style) redeclare --stgw-* at this same
     specificity; restate the aliases so the system palette still wins. */
${aliases}
  color-scheme:dark;
  -webkit-font-smoothing:antialiased;
}

${CLASSIC} ${scope}{
  --stg-s0:#eef0f3;--stg-s1:#ffffff;--stg-s2:#f5f6f8;--stg-s3:#e6e9ed;--stg-s-elev:#ffffff;
  --stg-track:#e2e5ea;--stg-tab-active:#ffffff;
  --stg-ink-heading:#181c22;--stg-ink:#2f343c;--stg-ink-muted:#545b65;--stg-ink-faint:#656c76;
  --stg-hair:#e0e3e8;--stg-hair-strong:#c9ced5;--stg-hair-subtle:rgba(39,45,54,.075);
  --stg-act:#272d36;--stg-act-hover:#3d444f;--stg-act-press:#1a1e25;--stg-act-on:#ffffff;
  --stg-accent:#335e9f;--stg-accent-hover:#26508e;--stg-accent-press:#20447a;
  --stg-accent-soft:rgba(51,94,159,.09);--stg-accent-softer:rgba(51,94,159,.045);--stg-accent-border:rgba(51,94,159,.28);
  --stg-accent-text:#295697;--stg-accent-on:#ffffff;--stg-focus:#3868b0;
  --stg-accent-draw:#335e9f;--stg-accent-draw-on:#ffffff;
  --stg-marker:#d8e4f5;--stg-marker-ink:#15233a;
  --stg-quote-bg:#f5f6f8;--stg-quote-border:#c9ced5;
  --stg-code-bg:#f5f6f8;--stg-code-bar:#eef0f3;--stg-code-line:#e0e3e8;--stg-code-ink:#262b32;
  --stg-inline-code-bg:#eef0f3;--stg-inline-code-ink:#2f3844;
  --stg-syn-keyword:#8a3f86;--stg-syn-string:#296e50;--stg-syn-number:#935413;--stg-syn-title:#295697;
  --stg-syn-name:#a33d35;--stg-syn-comment:#656c76;
  --stg-invert-bg:#1f242c;--stg-invert-ink:#f1f4f8;--stg-invert-muted:#b4bac3;--stg-invert-accent:#a4c3f2;
  --stg-scrim:rgba(24,28,34,.36);
  --stg-card-shadow:0 0 0 1px rgba(39,45,54,.07),0 1px 2px rgba(39,45,54,.03);
  --stg-sheet-shadow:0 0 0 1px rgba(39,45,54,.055),0 1px 2px rgba(39,45,54,.03),0 14px 34px -22px rgba(39,45,54,.2);
  --stg-composer-ring:0 0 0 1px rgba(39,45,54,.13),0 1px 2px rgba(39,45,54,.03);
  --stg-composer-ring-hover:0 0 0 1px rgba(39,45,54,.22),0 2px 6px rgba(39,45,54,.05);
  --stg-composer-ring-focus:0 0 0 1px var(--stg-focus),0 0 0 4px rgba(56,104,176,.13),0 2px 10px rgba(39,45,54,.05);
}

${CLASSIC_DARK_HOST} ${scope},
${CLASSIC} body[data-ds-dark-theme] ${scope}{
  --stg-s0:#111418;--stg-s1:#191c20;--stg-s2:#15181c;--stg-s3:#2f343c;--stg-s-elev:#22262c;
  --stg-track:#0b0d10;--stg-tab-active:#2f343c;
  --stg-ink-heading:#eef0f4;--stg-ink:#d2d6dd;--stg-ink-muted:#a2a8b2;--stg-ink-faint:#8a919c;
  --stg-hair:#31363d;--stg-hair-strong:#4b525b;--stg-hair-subtle:rgba(230,236,245,.075);
  --stg-act:#dce0e6;--stg-act-hover:#f1f4f8;--stg-act-press:#c2c8d1;--stg-act-on:#111418;
  --stg-accent:#3f70b8;--stg-accent-hover:#3463a6;--stg-accent-press:#2c5691;
  --stg-accent-soft:rgba(126,163,218,.15);--stg-accent-softer:rgba(126,163,218,.075);--stg-accent-border:rgba(126,163,218,.36);
  --stg-accent-text:#97bbf0;--stg-accent-on:#ffffff;--stg-focus:#6b99df;
  --stg-accent-draw:#6b99df;--stg-accent-draw-on:#111418;
  --stg-marker:rgba(107,153,223,.34);--stg-marker-ink:#f2f6fc;
  --stg-quote-bg:#15181c;--stg-quote-border:#4b525b;
  --stg-code-bg:#13161a;--stg-code-bar:#1f2328;--stg-code-line:#31363d;--stg-code-ink:#dfe3ea;
  --stg-inline-code-bg:#282d34;--stg-inline-code-ink:#e3e8ef;
  --stg-syn-keyword:#d3a8d8;--stg-syn-string:#97cdab;--stg-syn-number:#e4bf8b;--stg-syn-title:#9ec3ee;
  --stg-syn-name:#f0a39b;--stg-syn-comment:#949ba6;
  --stg-invert-bg:#2f343c;--stg-invert-ink:#eef0f4;--stg-invert-muted:#aab2bd;--stg-invert-accent:#a4c3f2;
  --stg-scrim:rgba(6,8,10,.6);
  --stg-card-shadow:inset 0 0 0 1px rgba(230,236,245,.07);
  --stg-sheet-shadow:inset 0 0 0 1px rgba(230,236,245,.05),0 16px 36px -20px rgba(0,0,0,.55);
  --stg-composer-ring:inset 0 0 0 1px rgba(230,236,245,.13),0 1px 2px rgba(0,0,0,.25);
  --stg-composer-ring-hover:inset 0 0 0 1px rgba(230,236,245,.2),0 2px 8px rgba(0,0,0,.3);
  --stg-composer-ring-focus:inset 0 0 0 1px var(--stg-focus),0 0 0 3px rgba(107,153,223,.2),0 4px 14px rgba(0,0,0,.3);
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
  /* The host's secondary grey is tuned for its white page; the workbench also
     sets it on tinted tracks, so it is pulled a little towards the text colour. */
  --stg-ink-muted:color-mix(in srgb,var(--dsw-alias-label-secondary,light-dark(#565e69,#b6beca)) 80%,var(--stg-ink-heading));
  --stg-ink-faint:color-mix(in srgb,var(--stg-ink-heading) 65%,var(--stg-s0));
  --stg-hair:var(--dsw-alias-border-l2,light-dark(#e5e7eb,#35393f));
  --stg-hair-strong:var(--dsw-alias-border-l3,light-dark(#cdd2db,#4d535c));
  --stg-accent:var(--dsw-alias-button-primary-fill,var(--stg-ink-heading));
  --stg-accent-hover:var(--dsw-alias-button-primary-hover,color-mix(in srgb,var(--stg-accent) 85%,var(--stg-s0)));
  --stg-accent-press:color-mix(in srgb,var(--stg-accent) 76%,var(--stg-s0));
  --stg-accent-on:var(--dsw-alias-label-primary-inverted,var(--stg-s0));
  --stg-act:var(--stg-accent);--stg-act-hover:var(--stg-accent-hover);--stg-act-press:var(--stg-accent-press);--stg-act-on:var(--stg-accent-on);
  --stg-accent-text:light-dark(#2c58ad,#9bbcff);
  --stg-accent-draw:var(--stg-accent-text);--stg-accent-draw-on:var(--stg-s0);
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
@keyframes stg-climb{from{clip-path:inset(100% 0 0 0)}to{clip-path:inset(-24px 0 0 0)}}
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
