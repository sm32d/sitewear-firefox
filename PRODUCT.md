# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Existing codebase: Firefox Manifest V3 extension, TypeScript, Preact, plain CSS, esbuild. UI surfaces are an HTML popup, a Firefox sidebar and a library page. The popup and sidebar share one editor component (`src/ui/Editor.tsx`); all styles are in `public/styles.css`.

## Users
Everyday Firefox users who want to restyle websites they visit regularly (darker or warmer colors, more readable fonts, hiding clutter) without needing to know CSS. Power users who want a code editor are a secondary audience.

## Product Purpose
Sitewear lets people give any website their own look: per-site color, font, hidden elements, and custom CSS/JS that apply automatically on every visit. Success is a user restyling a site in under a minute and seeing the page change live.

## Positioning
A friendly, visual per-site restyling tool for Firefox that works without CSS knowledge and keeps everything local.

## Operating Context
The user is on a normal website with the editor open beside it (sidebar) or in the toolbar popup. Edits preview live on the page. The toolbar popup is the main surface; the sidebar is secondary. A separate library page manages, imports and exports looks.

## Capabilities and Constraints
- A "look" is a per-site customization, scoped by hostname (subdomains included); several per site, each toggleable.
- Color: hue/saturation wheel, brightness, contrast, smart invert. Font: named style tiles, text size 90-150%, text case. Hidden elements: click to remove page elements. CSS and JS code tabs. Shuffle (dice) re-rolls color, font, size and case, with undo.
- Import/export as JSON; imported looks with JavaScript arrive switched off.
- Popup space is small; the editor component is shared with the sidebar.
- JS execution needs the optional `userScripts` permission, requested from a button.
- Everything stays local; no network requests.
- Not yet built: store listing, license.

## Brand Commitments
Name: Sitewear. Playful and tactile feel (the dice, the wheel, font samples) rather than a plain utility panel. Terminology is "look" for a customization and "hide" for removing page elements; keep it consistent.

## Evidence on Hand
No user research, analytics, or testimonials exist.

## Product Principles
- Live preview: every control changes the page immediately.
- Simple first, code available: visual controls up front, code editors one tab away.
- Playful but readable: shuffle never produces unreadable pages.
- Forgiving: undo and easy reset for every change.
- Cautious with other people's code: imports never overwrite and never run JavaScript until the user switches it on.
