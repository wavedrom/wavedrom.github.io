'use strict';

// Site-specific styles layered on top of Zelenograd (Option B) design system.
// Compiled by bin/build.js via style-mod into assets/css/site.css.
// Rules: 0px radius, no shadow, no animation, 24px (--u) drafting alignment.

const {StyleModule} = require('style-mod');

const U = 'var(--u)';
const sq = n => (n === 1 ? U : 'calc(' + n + ' * ' + U + ')');
const out = 'calc(-1 * var(--sheet-pad))';
const pad = 'var(--sheet-pad)';

// Dark token overrides for scoped dark zones (Section Break variants A, B, C, E)
const darkZoneTokens = {
  '--color-surface-0': 'oklch(0.24 0 0)',
  '--color-surface-1': 'oklch(0.28 0 0)',
  '--color-surface-2': 'oklch(0.18 0 0)',
  '--color-surface-3': 'oklch(0.34 0 0)',
  '--color-surface-4': 'oklch(0.972 0.008 88)',
  '--color-text-primary': 'oklch(0.93 0.012 88)',
  '--color-text-secondary': 'oklch(0.8 0.012 88)',
  '--color-text-muted': 'oklch(0.69 0.012 88)',
  '--color-text-inverse': 'oklch(0.212 0.004 95)',
  '--color-border-subtle': 'oklch(0.44 0.01 80)',
  '--color-border-default': 'oklch(0.58 0.01 80)',
  '--color-border-strong': 'oklch(0.84 0.012 88)',
  '--color-status-ok': '#7acf7e',
  '--color-status-warn': '#f0ba59',
  '--color-status-error': '#fc7a73',
  '--color-status-info': '#7cbbf0',
  '--color-accent-fill': '#4fb8d9',
  '--color-accent-text': '#4fb8d9',
  '--color-diagram-paper': 'oklch(0.24 0 0)',
  '--color-grid': 'oklch(0.29 0.016 250)',
  '--skin': 'dark',
  backgroundColor: 'var(--color-surface-0)',
  color: 'var(--color-text-primary)'
};

const spec = {
  // Prevent browser scroll anchoring jumps when live editors/SVGs resize
  '.ds-page': {
    overflowAnchor: 'none'
  },

  // Active nav link indicator
  '.ds-nav a[aria-current="page"]': {
    color: 'var(--color-accent-text)',
    textDecoration: 'underline',
    textUnderlineOffset: '4px'
  },

  // Logo sizing for images/logo.svg
  '.ds-logo': {
    display: 'block',
    width: U,
    height: U,
    flexShrink: '0'
  },

  // Section-head kicker links (e.g. [ TUTORIAL · signal ])
  '.ds-section-head .ds-kicker a': {
    color: 'var(--color-accent-text)',
    textDecoration: 'none'
  },
  '.ds-section-head .ds-kicker a:hover': {
    textDecoration: 'underline',
    textUnderlineOffset: '3px'
  },

  // Remove box border & shadow from prose blocks
  '.ds-prose': {
    border: '0',
    boxShadow: 'none',
    backgroundColor: 'transparent',
    padding: '0 0 ' + sq(0.5) + ' 0'
  },

  // Full-width hero across all pages (no ds-meta column)
  '.ds-hero': {
    gridTemplateColumns: '1fr'
  },
  // Landing hero: full-width commanding layout without ds-meta
  '.ds-hero.wd-hero': {
    gridTemplateColumns: '1fr',
    gap: sq(1.5),
    padding: sq(2.5) + ' 0 ' + sq(2) + ' 0'
  },
  '.wd-hero-top': {
    maxWidth: 'none'
  },
  '.wd-hero-top h1': {
    fontSize: 'clamp(24px, 3.1vw, 40px)',
    lineHeight: '1.08',
    letterSpacing: '0.02em',
    marginBottom: sq(0.75)
  },
  '.wd-hero-lead': {
    fontSize: 'var(--font-size-md)',
    lineHeight: '1.55',
    color: 'var(--color-text-secondary)',
    maxWidth: sq(40),
    margin: '0'
  },
  '.wd-hero-lead strong': {
    color: 'var(--color-text-primary)'
  },

  // Rich 2-column specification overview above each landing live editor
  '.wd-mode-intro': {
    marginBottom: U
  },
  '.wd-mode-intro .ds-prose': {
    maxWidth: 'none',
    padding: '0'
  },
  '.wd-mode-intro .ds-prose p:last-child': {
    marginBottom: '0'
  },
  '.wd-spec-list': {
    margin: '0',
    padding: sq(0.5) + ' ' + sq(0.75),
    listStyle: 'none',
    backgroundColor: 'var(--color-surface-1)',
    borderTop: '1px solid var(--color-border-default)',
    borderLeft: '1px solid var(--color-border-default)',
    boxShadow: '1px 0 0 0 var(--color-border-default), 0 1px 0 0 var(--color-border-default), 1px 1px 0 0 var(--color-border-default)',
    display: 'flex',
    flexDirection: 'column',
    gap: sq(0.35),
    fontSize: 'var(--font-size-sm)',
    color: 'var(--color-text-secondary)'
  },
  '.wd-spec-list li': {
    margin: '0',
    lineHeight: '1.45'
  },
  '.wd-spec-list strong': {
    color: 'var(--color-text-primary)'
  },

  // Split live editor: flex column code pane with bottom-left status + bottom-right Open in Editor
  '.ds-panel.ds-editor-src': {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between'
  },
  '.ds-panel.ds-editor-out': {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'var(--color-diagram-paper)'
  },
  '.ds-panel.ds-editor-out.ds-diagram-reg, .ds-diagram-reg .ds-diagram-body, .ds-panel.ds-editor-out.ds-diagram-assign, .ds-diagram-assign .ds-diagram-body': {
    backgroundColor: 'var(--color-diagram-paper)'
  },
  '.ds-panel.ds-editor-out .ds-diagram-body': {
    width: '100%'
  },
  '.wd-ed-foot': {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: sq(0.5),
    minHeight: U,
    padding: '2px ' + sq(0.5),
    backgroundColor: 'var(--color-surface-1)'
  },
  '.wd-ed-foot .wd-status': {
    border: '0',
    padding: '0',
    backgroundColor: 'transparent',
    fontFamily: 'var(--font-family-mono)',
    fontSize: '11px',
    color: 'var(--color-text-muted)'
  },
  '.wd-ed-foot .wd-status .ds-readout-v': {
    color: 'inherit',
    fontWeight: '400'
  },
  '.wd-ed-foot .wd-status.is-error': {
    color: 'var(--color-status-error)'
  },
  '.wd-open-link': {
    fontFamily: 'var(--font-family-mono)',
    fontSize: 'var(--font-size-xs)',
    textTransform: 'uppercase',
    letterSpacing: 'var(--font-tracking-caps)',
    color: 'var(--color-accent-text)',
    textDecoration: 'none',
    whiteSpace: 'nowrap'
  },
  '.wd-open-link:hover': {
    textDecoration: 'underline'
  },
  '.wd-lazy-cm': {
    position: 'relative',
    flex: '1 1 auto',
    cursor: 'text',
    minHeight: '3em'
  },
  '.ds-cm .CodeMirror': {
    minHeight: '3em'
  },
  '.wd-code-preview': {
    margin: '0',
    padding: sq(0.5),
    fontFamily: 'var(--font-family-mono)',
    fontSize: 'var(--font-size-sm)',
    lineHeight: '1.5',
    color: 'var(--color-text-primary)',
    backgroundColor: 'var(--color-surface-1)',
    overflowX: 'auto',
    whiteSpace: 'pre'
  },

  // Stacked vertical rhythm between multiple editors in a section
  '.wd-stack': {
    display: 'flex',
    flexDirection: 'column',
    gap: U
  },
  '.wd-mode-sub': {
    margin: '0 0 ' + sq(0.5) + ' 0',
    fontFamily: 'var(--font-family-display)',
    fontSize: 'var(--font-size-lg)',
    textTransform: 'uppercase'
  },

  // Section Break Specification -> Live Design Views (Option B: 4 stepped bands -> dark zone)
  '.wd-break-steps': {
    display: 'block',
    margin: '0 ' + out,
    borderTop: '1px solid var(--color-border-strong)'
  },
  '.wd-break-step': {
    height: sq(0.5)
  },
  '.wd-break-step-1': {backgroundColor: 'oklch(0.84 0.01 88)'},
  '.wd-break-step-2': {backgroundColor: 'oklch(0.62 0.008 88)'},
  '.wd-break-step-3': {backgroundColor: 'oklch(0.40 0.004 88)'},
  '.wd-break-step-4': {backgroundColor: 'oklch(0.28 0 0)'},
  '.wd-live-views': {
    ...darkZoneTokens,
    backgroundImage: [
      'linear-gradient(to right, oklch(0.29 0.016 250) 1px, transparent 1px)',
      'linear-gradient(to bottom, oklch(0.29 0.016 250) 1px, transparent 1px)'
    ].join(', '),
    backgroundSize: U + ' ' + U
  },

  // Live Design Views 2-column grid (integer 24px squares: VCDrom | RTL Viz)
  '.wd-live-views .ds-prose': {
    maxWidth: sq(38),
    marginBottom: sq(0.5)
  },
  '.ds-cards.wd-verify-grid': {
    gridTemplateColumns: '1fr'
  },
  '@media (min-width: 768px)': {
    '.ds-cards.wd-verify-grid': {
      gridTemplateColumns: sq(13) + ' 1fr'
    }
  },
  '@media (min-width: 1024px)': {
    '.ds-cards.wd-verify-grid': {
      gridTemplateColumns: sq(18) + ' 1fr'
    }
  },
  '@media (min-width: 1280px)': {
    '.ds-cards.wd-verify-grid': {
      gridTemplateColumns: sq(24) + ' 1fr'
    }
  },
  '.wd-live-views .ds-card': {
    display: 'flex',
    flexDirection: 'column'
  },
  '.wd-live-views .ds-card-body': {
    display: 'flex',
    flexDirection: 'column',
    flex: '1 1 auto'
  },
  '.ds-shot .wd-shot-img': {
    display: 'block',
    width: '100%',
    height: sq(13),
    objectFit: 'cover',
    objectPosition: 'left top'
  },
  '.wd-tool-head': {
    display: 'flex',
    alignItems: 'center',
    gap: sq(0.5),
    marginBottom: sq(0.25)
  },
  '.wd-tool-logo': {
    display: 'block',
    width: sq(2),
    height: sq(2),
    flexShrink: '0',
    border: '1px solid var(--color-border-default)',
    imageRendering: 'crisp-edges'
  },
  '.wd-tool-title': {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    minWidth: '0'
  },
  '.wd-tool-title h3': {
    margin: '0'
  },
  '.wd-card-code': {
    margin: sq(0.25) + ' 0',
    padding: sq(0.35) + ' ' + sq(0.5),
    backgroundColor: 'var(--color-surface-2)',
    border: '1px solid var(--color-border-subtle)',
    fontFamily: 'var(--font-family-mono)',
    fontSize: 'var(--font-size-xs)',
    lineHeight: '1.5',
    color: 'var(--color-text-primary)',
    overflowX: 'auto',
    whiteSpace: 'pre'
  },
  '.wd-card-links': {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: sq(0.5),
    marginTop: 'auto',
    paddingTop: sq(0.5)
  },

  // Ecosystem filter controls
  '.wd-eco-controls': {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: sq(0.5),
    marginBottom: U
  },
  '.wd-eco-search': {
    minWidth: '220px',
    flex: '1 1 220px'
  },
  '.wd-eco-count': {
    fontFamily: 'var(--font-family-mono)',
    fontSize: 'var(--font-size-xs)',
    textTransform: 'uppercase',
    letterSpacing: 'var(--font-tracking-caps)',
    color: 'var(--color-text-muted)',
    marginLeft: 'auto'
  },
  '.wd-eco-row[hidden]': {
    display: 'none'
  },

  // Consent banner
  '.wd-consent': {
    position: 'sticky',
    bottom: '0',
    zIndex: '40',
    margin: '0 ' + out,
    padding: sq(0.5) + ' ' + pad,
    backgroundColor: 'var(--color-surface-1)',
    borderTop: '1px solid var(--color-border-strong)',
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: sq(0.5)
  },
  '.wd-consent[hidden]': {
    display: 'none'
  },
  '.wd-consent-text': {
    margin: '0',
    fontSize: 'var(--font-size-sm)',
    color: 'var(--color-text-secondary)'
  },
  '.wd-consent-actions': {
    display: 'inline-flex',
    gap: sq(0.5)
  },
  'body.wd-editor-body .wd-consent': {
    position: 'fixed',
    left: '0',
    right: '64px',
    bottom: '0',
    margin: '0',
    zIndex: '80'
  },

  // Standalone full-viewport Editor (editor.html) — minimal layout, no header/footer
  'body.wd-editor-body': {
    padding: '0',
    margin: '0',
    width: '100vw',
    height: '100vh',
    overflow: 'hidden',
    backgroundColor: 'var(--color-surface-0)',
    color: 'var(--color-text-primary)'
  },
  '#content.wd-ed-workspace': {
    position: 'relative',
    display: 'flex',
    width: '100%',
    height: '100%',
    overflow: 'hidden'
  },
  '#content.wd-ed-workspace[data-rot="0"]': {flexDirection: 'column'},
  '#content.wd-ed-workspace[data-rot="1"]': {flexDirection: 'row-reverse'},
  '#content.wd-ed-workspace[data-rot="2"]': {flexDirection: 'column-reverse'},
  '#content.wd-ed-workspace[data-rot="3"]': {flexDirection: 'row'},
  '#SVG.wd-ed-svg': {
    boxSizing: 'border-box',
    minWidth: '0',
    minHeight: '0',
    backgroundColor: 'var(--color-diagram-paper)',
    overflow: 'hidden'
  },
  '#SVGScroll': {
    width: '100%',
    height: '100%',
    overflow: 'auto',
    padding: '12px',
    boxSizing: 'border-box'
  },
  '#WaveDrom_Display_0 [id^="waves_"] > rect:first-of-type': {
    fill: 'var(--color-diagram-paper) !important'
  },
  '#WaveDrom_Display_0 [id^="waves_"] path[style*="stroke:#000"], #WaveDrom_Display_0 [id^="wavegaps_"] line[style*="stroke:#000"], #WaveDrom_Display_0 [id^="wavegaps_"] path[style*="stroke:#000"]': {
    stroke: 'var(--color-signal) !important'
  },
  '#WaveDrom_Display_0 [id^="wavegaps_"] rect[style*="fill:#ffffffcc"]': {
    fill: 'var(--color-diagram-paper) !important',
    fillOpacity: '0.85'
  },
  '#TXT.wd-ed-txt': {
    boxSizing: 'border-box',
    minWidth: '0',
    minHeight: '0',
    backgroundColor: 'var(--color-surface-1)',
    overflow: 'hidden'
  },
  '#TXT.wd-ed-txt .CodeMirror': {
    height: '100%',
    fontFamily: 'var(--font-family-mono)',
    fontSize: '14px',
    lineHeight: '1.5',
    backgroundColor: 'var(--color-surface-1)',
    color: 'var(--color-text-primary)'
  },
  '#TXT.wd-ed-txt .CodeMirror-gutters': {
    backgroundColor: 'var(--color-surface-1)',
    borderRightColor: 'var(--color-border-subtle)'
  },
  // Draggable & touch-movable split divider
  '.wd-ed-divider': {
    position: 'relative',
    boxSizing: 'border-box',
    flex: '0 0 8px',
    minWidth: '0',
    minHeight: '0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'var(--color-surface-2)',
    touchAction: 'none',
    userSelect: 'none',
    zIndex: '20'
  },
  '#content[data-rot="0"] .wd-ed-divider, #content[data-rot="2"] .wd-ed-divider': {
    cursor: 'ns-resize',
    borderTop: '1px solid var(--color-border-subtle)',
    borderBottom: '1px solid var(--color-border-subtle)'
  },
  '#content[data-rot="1"] .wd-ed-divider, #content[data-rot="3"] .wd-ed-divider': {
    cursor: 'ew-resize',
    borderLeft: '1px solid var(--color-border-subtle)',
    borderRight: '1px solid var(--color-border-subtle)'
  },
  '.wd-ed-divider:hover, .wd-ed-divider.is-dragging': {
    backgroundColor: 'var(--color-accent-text)'
  },
  '.wd-ed-rot-grip': {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '26px',
    height: '26px',
    padding: '0',
    borderRadius: '50%',
    border: '1px solid var(--color-border-default)',
    backgroundColor: 'var(--color-surface-0)',
    cursor: 'pointer',
    zIndex: '21'
  },
  '.wd-ed-rot-grip:hover': {
    borderColor: 'var(--color-accent-text)'
  },
  '.wd-ed-yinyang': {
    display: 'block',
    width: '24px',
    height: '24px',
    pointerEvents: 'none'
  },
  '#content[data-rot="1"] .wd-ed-yinyang': {transform: 'rotate(90deg)'},
  '#content[data-rot="2"] .wd-ed-yinyang': {transform: 'rotate(180deg)'},
  '#content[data-rot="3"] .wd-ed-yinyang': {transform: 'rotate(270deg)'},
  // Bottom-right floating hamburger button & popup menu
  '.wd-ed-menu-btn': {
    position: 'fixed',
    right: '16px',
    bottom: '16px',
    zIndex: '90',
    width: '36px',
    height: '36px',
    padding: '0',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid var(--color-border-strong)',
    backgroundColor: 'var(--color-surface-1)',
    color: 'var(--color-text-primary)',
    fontFamily: 'var(--font-family-mono)',
    fontSize: '20px',
    lineHeight: '1',
    cursor: 'pointer'
  },
  '.wd-ed-menu-btn:hover': {
    borderColor: 'var(--color-accent-text)',
    color: 'var(--color-accent-text)'
  },
  '.wd-ed-menu': {
    position: 'fixed',
    right: '16px',
    bottom: '56px',
    zIndex: '95',
    minWidth: '200px',
    border: '1px solid var(--color-border-strong)',
    backgroundColor: 'var(--color-surface-1)',
    color: 'var(--color-text-primary)'
  },
  '.wd-ed-menu[hidden]': {
    display: 'none'
  },
  // Sandbox errors (timeout / self-test failure) shown in the preview pane
  '.wd-ed-error': {
    margin: '0',
    padding: '8px 12px',
    fontFamily: 'var(--font-family-mono)',
    fontSize: '13px',
    color: 'var(--color-status-error)',
    whiteSpace: 'pre-wrap'
  },
  '.wd-ed-menu-ver': {
    padding: '6px 12px',
    textAlign: 'right',
    fontFamily: 'var(--font-family-mono)',
    fontSize: '11px',
    color: 'var(--color-text-muted)',
    borderBottom: '1px solid var(--color-border-subtle)'
  },
  '.wd-ed-menu-list': {
    listStyle: 'none',
    margin: '0',
    padding: '4px 0',
    borderBottom: '1px solid var(--color-border-subtle)'
  },
  '.wd-ed-menu-list:last-child': {
    borderBottom: '0'
  },
  '.wd-ed-menu-list button, .wd-ed-menu-list a': {
    display: 'block',
    width: '100%',
    boxSizing: 'border-box',
    textAlign: 'left',
    padding: '6px 12px',
    border: '0',
    backgroundColor: 'transparent',
    color: 'var(--color-text-primary)',
    fontFamily: 'var(--font-family-mono)',
    fontSize: '12px',
    textDecoration: 'none',
    cursor: 'pointer'
  },
  '.wd-ed-menu-list button:hover, .wd-ed-menu-list a:hover': {
    backgroundColor: 'var(--color-surface-2)',
    color: 'var(--color-accent-text)'
  },

  // --- Responsive fixes (narrow viewports) ---
  // Captions: zelenograd fixes height to 1u; long captions wrap and
  // overflow onto the diagram above / box below. Let them grow in 1/2u steps.
  '.ds-editor > figcaption, .ds-diagram figcaption': {
    height: 'auto',
    minHeight: U,
    paddingTop: sq(0.25),
    paddingBottom: sq(0.25),
    lineHeight: sq(0.5)
  },
  // Section titles: line-height locked to 1u overlaps when the title wraps.
  '.ds-section-head h2': {
    lineHeight: '1.1',
    minWidth: '0',
    overflowWrap: 'anywhere'
  },
  // CodeMirror must shrink inside grid/flex cells instead of widening them.
  '.ds-panel.ds-editor-src, .ds-panel.ds-editor-src .ds-cm, .ds-cm .CodeMirror': {
    minWidth: '0',
    maxWidth: '100%'
  },
  '@media (max-width: 527px)': {
    // zelenograd sets --sheet-pad: 0 below 528px -> text touches sheet border
    '.ds-page': {
      '--sheet-pad': sq(0.5)
    },
    '.ds-hero, .ds-hero.wd-hero': {
      paddingLeft: '0',
      paddingRight: '0'
    },
    '.ds-section-head h2': {
      fontSize: 'var(--font-size-lg)'
    },
    '.ds-section-head .ds-kicker': {
      flexBasis: '100%',
      marginLeft: '0'
    },
    // Header tools: drop 5u min-width so ghost buttons don't spread out
    '.ds-header-tools': {
      width: '100%',
      gap: sq(0.5)
    },
    '.ds-header-tools .ds-btn, .ds-actions .ds-btn-ghost': {
      minWidth: '0'
    },
    '.ds-header-tools .ds-btn:first-child': {
      paddingLeft: '0'
    },
    '.ds-actions': {
      gap: sq(0.5)
    },
    '.ds-cm .CodeMirror, .wd-code-preview': {
      fontSize: 'var(--font-size-xs)'
    },
    '.wd-consent': {
      paddingTop: sq(0.25),
      paddingBottom: sq(0.25)
    }
  },
  // Touch devices: position:sticky inside the sheet jitters during
  // kinetic (momentum) scroll + toolbar resize. Pin to viewport on its own
  // compositor layer instead.
  '@media (pointer: coarse)': {
    '.wd-consent': {
      position: 'fixed',
      left: '0',
      right: '0',
      bottom: '0',
      margin: '0',
      paddingBottom: 'max(' + sq(0.25) + ', env(safe-area-inset-bottom))',
      transform: 'translateZ(0)',
      willChange: 'transform',
      backfaceVisibility: 'hidden'
    }
  }
};

const css = () => new StyleModule(spec).getRules();

module.exports = {spec, css};
