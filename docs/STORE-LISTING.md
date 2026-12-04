# Store listing text

Copy-ready text for the addons.mozilla.org submission form. This file is not part of the source zip.

## Basics

| Field | Value |
|---|---|
| Name | `Sitewear` |
| Add-on URL slug | `sitewear` |
| Categories (pick up to two) | Appearance, and Web Development if you want a second |
| Support website | `https://github.com/sm32d/sitewear-firefox/issues` |
| Homepage | `https://github.com/sm32d/sitewear-firefox` |
| Support email | optional; leave blank or use one you are happy to show publicly |
| License | The GNU General Public License v3.0 option (matches `LICENSE`) |
| Privacy policy | Not required, because nothing is collected. Paste the text under "Privacy" below if you want one. |

## Summary

Up to 250 characters.

```text
Give any website your own look. Change colors, fonts and text size, hide parts of a page, or add your own CSS and JavaScript. Looks are saved per site, and everything stays on your device.
```

## Description

The form accepts plain text and a small set of HTML tags. Plain paragraphs and `-` lines are safe.

```text
Give any website your own look.

Sitewear lets you restyle the sites you visit and remembers your changes. Open a site, make a look, and it is applied every time you come back.

What you can change
- Colors: drag a color wheel to shift the hue and saturation, adjust brightness and contrast, or switch on smart invert for a dark version of a light site. Photos and video keep their natural colors.
- Fonts: pick a style from samples shown in their own typeface, scale the text from 90 to 150 percent, and show text in lowercase, UPPERCASE or Title Case. Or type the name of any font you have installed.
- Hidden elements: click anything on the page to remove it, such as cookie banners, sidebars and pop-ups. Undo with Ctrl+Z.
- Code: add your own CSS, or JavaScript if you want more control.

Shuffle
Not sure where to start? The dice button rolls a new color, font, size and text case in one click, and undo brings the previous look back.

Made for everyday use
- Several looks per site. Keep a "Night reading" look and a "Compact" look and switch between them.
- Open the editor from the toolbar button, or press Alt+Shift+B to keep it open beside the page while you work.
- Back up your looks, move them to another computer, or share them as a file. Imported looks never overwrite yours, and any look that contains JavaScript is imported switched off so you can read the code first.

Private by design
Sitewear stores your looks in Firefox on your computer. It makes no network requests, has no account, and collects no data.

About JavaScript
Running your own JavaScript needs an extra permission, which Sitewear only asks for when you press Allow on the JavaScript tab. CSS, colors, fonts and hidden elements work without it.

Sitewear is open source under the GNU General Public License v3.0: https://github.com/sm32d/sitewear-firefox

Requires Firefox 140 or newer. It cannot change Firefox's own pages (about: pages, this add-ons site, the PDF viewer).
```

## Privacy

```text
Sitewear collects no data. Your looks are stored locally in Firefox's extension storage on your computer. The add-on makes no network requests and sends nothing to the developer or to any third party. Exporting a look saves a file to your computer; you decide where it goes.
```

## Release notes for this version

```text
First release.
```

## Screenshots

Upload in this order, from `docs/screenshots/`. The demo site in the pictures is made up.

| File | Caption |
|---|---|
| `before-after.png` | The same page before and after applying a look |
| `popup.png` | The popup, in Firefox's light and dark themes |
| `editor.png` | Color, font styles, text case, hidden elements and code in one editor |
| `library.png` | Switch looks on and off, and import or export them |

## Notes to reviewer: short versions

Use these if the "Notes to Reviewer" box has a character limit. Try the medium one first; if the form still rejects it, use the minimal one.

### Medium

```text
Restyles sites: color filter, fonts, hide elements, user CSS/JS. Looks are saved in storage.local.

TEST: open example.com, click the toolbar button, "Create a look"; sliders change the page live. Alt+Shift+B opens the sidebar: "Pick elements", click to hide (Ctrl+Z undo, Esc done). JS tab > Allow (grant it from the sidebar; the popup closes on the prompt), then e.g. document.body.style.outline = "4px solid red". Library: grid button > Export all / Import.

PERMISSIONS: <all_urls> host + content script: applies the user's looks on the sites they chose (one <style>; an overlay while picking). storage: saves looks. menus: one right-click item. Optional userScripts: runs JS the user wrote, asked for on "Allow"; no remote code; imported looks with JS start switched off.

DATA: none. No fetch/XHR/eval/new Function/innerHTML in src/. The 3 innerHTML lint warnings are inside Preact. Desktop only; the Android warning does not apply.

BUILD: Node 26.13.1, npm 10.2.4: npm ci && npm run build -> dist/. esbuild, unminified; only Preact 10.29.8 (MIT) is bundled. See README "Building from source".
```

### Minimal

```text
Site restyling add-on (color filters, fonts, hide elements, user CSS/JS), saved per site in storage.local. Test: open any site, toolbar button > Create a look; Alt+Shift+B opens the sidebar (Pick elements to hide; JS tab > Allow). <all_urls>: applies the user's looks on chosen sites. userScripts (optional): runs JS the user wrote, no remote code, imported JS starts off. No data collected, no network calls. innerHTML warnings are Preact internals. Desktop only. Build: npm ci && npm run build (esbuild, unminified); see README.
```

## Notes to reviewer: full version

Only use this if the box takes long text. The source zip is made by `npm run source`.

```text
Sitewear lets a user restyle websites: color filters, font and text size, hiding elements, and custom CSS or JavaScript the user writes. Looks are saved per site in storage.local and applied on later visits.

HOW TO TEST
1. Open any normal site, such as https://example.com.
2. Click the toolbar button, then "Create a look". Drag the color wheel and sliders; the page changes live. Try Shuffle and its undo button.
3. Press Alt+Shift+B to open the sidebar. Click "Pick elements", then click something on the page to hide it. Ctrl+Z restores it, Esc finishes.
4. JavaScript: in the sidebar, open the JS tab and press "Allow" (this requests the optional userScripts permission; it must be done from the sidebar because the toolbar popup closes when the permission prompt appears). Enter for example: document.body.style.outline = "4px solid red"
5. Library: click the grid button in the editor header. Use "Export all", then "Import" with that file. Imported looks get new ids. A look containing JavaScript is imported switched off.

PERMISSIONS
- host_permissions <all_urls> and a content script on <all_urls> at document_start: the add-on applies the user's looks on whichever sites the user chose. The content script only adds one <style> element for looks whose site matches the page, and an overlay while the user picks elements to hide. It does nothing on sites without a matching look.
- storage: saves the user's looks.
- menus: one right-click item, "Change this site's look", which opens the sidebar.
- optional permission userScripts: runs JavaScript that the user typed or imported into a look. It is requested only when the user presses Allow. The add-on never downloads or fetches code. Imported looks that contain JavaScript are always switched off until the user enables them. The code is registered with browser.userScripts.register from background.js.

DATA
data_collection_permissions is "none". The source contains no fetch, XMLHttpRequest, WebSocket, sendBeacon, eval or new Function calls, and no use of innerHTML or dangerouslySetInnerHTML (searched with a text search over src/). The three UNSAFE_VAR_ASSIGNMENT innerHTML warnings from web-ext lint come from the bundled Preact library, which handles a dangerouslySetInnerHTML prop internally; the add-on does not use that prop.

BUILD (the code is TypeScript bundled with esbuild; nothing is minified or obfuscated)
Requirements: Node.js and npm. Built here with Node.js 26.13.1 and npm 10.2.4 on Windows 11.
  npm ci
  npm run build
The result is in dist/ and is the folder that was zipped and uploaded. Building twice from a clean copy of the source gives byte-identical files. README.md has a "Building from source" section with the same steps. Source maps (*.js.map) are included next to each bundle.

THIRD-PARTY CODE
Only Preact 10.29.8 (MIT) is bundled into the add-on, from node_modules via package-lock.json. All other dependencies are build or test tools and are not shipped.

OTHER
The icon PNGs in public/icons/ are committed. They are generated from assets/ by "npm run icons", which is not part of the normal build.
```
