# Sitewear

Give any website your own look. Sitewear is a Firefox add-on that lets you change a site's colors, font and text size, hide parts of the page, and add your own CSS or JavaScript. Each change is saved per site and applied automatically every time you visit.

Everything stays on your computer. Sitewear makes no network requests and has no account, analytics or sync.

![The same article before and after applying a look: a light page with a cookie banner and an ad becomes a dark page with a serif font and no banner or ad.](docs/screenshots/before-after.png)

## Screenshots

**The toolbar popup**, in Firefox's light and dark themes. Drag the color wheel and the page changes as you go.

![The Sitewear popup in a light and a dark theme, showing the color wheel, brightness and contrast sliders, and the Shuffle button.](docs/screenshots/popup.png)

**The full editor**, shown here in the sidebar: color, font styles, text size and case, hidden elements, and a CSS and JavaScript editor.

<img src="docs/screenshots/editor.png" alt="The Sitewear editor from top to bottom: color wheel, sliders, font style tiles, text size, text case, hidden elements and a code editor." width="320">

**The library**, where you switch looks on and off and import or export them.

![The Sitewear library listing two looks, with Import and Export all buttons.](docs/screenshots/library.png)

The demo site is made up.

## What you can do

| | |
|---|---|
| **Color** | Drag a color wheel to shift hue and saturation. Adjust brightness and contrast. Switch on smart invert for a dark version of a light site. Photos and video keep their natural colors. |
| **Font** | Pick from 10 font styles shown as live samples, set the text size (90 to 150%), and change the text case (lowercase, UPPERCASE, Title Case). Type any font name if you want one that isn't listed. |
| **Hide elements** | Click **Pick elements**, then click anything on the page to remove it: cookie banners, sidebars, pop-ups. Undo with `Ctrl+Z`. |
| **Code** | Write CSS, or JavaScript, that runs on the site. |
| **Shuffle** | The dice button rolls a new color, font, size and case in one click. Undo brings back the previous look. |
| **Several looks per site** | Keep a "Night reading" look and a "Compact" look for the same site and switch between them. |
| **Import and export** | Back up your looks or share them as a file. |

## Install

**[Get Sitewear on Firefox Add-ons](https://addons.mozilla.org/en-GB/firefox/addon/sitewear/)** (needs Firefox 140 or newer).

To try it from source instead, you need Firefox 140 or newer and [Node.js](https://nodejs.org) (LTS).

```powershell
npm install
npm run build
npm start
```

`npm start` opens a separate Firefox window with Sitewear loaded as a temporary add-on. That window uses a throwaway profile, so looks you create there are gone when you close it. Export them first if you want to keep them.

To use it in your everyday Firefox, build, then open `about:debugging`, choose **This Firefox**, click **Load Temporary Add-on**, and select `dist/manifest.json`. Firefox removes temporary add-ons when it closes, so you need to load it again after each restart. Your looks stay in your profile between loads. For everyday use, install from Firefox Add-ons above instead.

## Use it

1. Open a website. Sitewear does not run on Firefox's own pages (`about:`), the add-ons site, or other restricted pages.
2. Click the Sitewear button in the toolbar, or press `Alt+Shift+B` to open the editor in the sidebar, where you can see the page while you edit. You can also right-click the page and choose **Change this site's look**.
3. Click **Create a look**, then change anything. The page updates as you go.

### The editor

- **Name and switch.** Rename the look. The switch turns it on or off without deleting it.
- **Shuffle and undo.** Shuffle re-rolls color, font, size and case. It never changes your hidden elements or code. Undo restores the look from before the last shuffle.
- **Color.** Drag the dot on the wheel: the angle sets the hue, the distance from the center sets the saturation. With the wheel focused, the arrow keys move the dot (hold `Shift` for bigger steps). Double-click the wheel, or press **Reset**, to go back to the original colors.
- **Font.** Choose a style tile. Styles use fonts that come with your operating system, so a tile can look slightly different on Windows, macOS and Linux.
- **Hidden elements.** The list shows what you removed. Press ✕ on an item to bring it back.
- **Code.** The CSS tab applies as you type. The JS tab needs one extra permission; see below.

### Which sites a look applies to

A look created on `www.example.com` applies to `example.com` and all its subdomains. A look can also apply to several sites, or to every site (`*`), by importing a file that says so (see [file format](docs/FILE-FORMAT.md)).

### Running your own JavaScript

Firefox treats running code from a text box as a sensitive ability, so Sitewear asks first. Open the **JS** tab and press **Allow**, then confirm Firefox's prompt. Until you do, JavaScript in a look is saved but does not run. CSS and everything else works without it.

Use the sidebar (`Alt+Shift+B`) to grant the permission, because the toolbar popup can close when Firefox shows its prompt.

## Back up and share looks

Open the library with the grid button in the editor header, or from Firefox's add-on settings for Sitewear. There you can switch looks on and off, delete them, and:

- **Export all** saves every look to one `.json` file.
- The download button on a row exports just that look.
- **Import** reads a file and adds its looks next to yours. It never overwrites or replaces an existing look.

Be careful with files from other people. A look can contain CSS and JavaScript, and both can change what a site shows you:

- A look that contains JavaScript is imported **switched off**. Read the code on its JS tab before you switch it on.
- Custom CSS is imported as is. CSS can load images or fonts from other servers, which tells that server you visited the page.
- Only import files from people you trust.

## Privacy and permissions

Sitewear stores your looks in Firefox's local extension storage and never sends them anywhere. It asks for:

| Permission | Why |
|---|---|
| Access to all websites | To apply your looks on the sites you chose. A look only applies where you set it, but Firefox needs this to run on any site you pick later. |
| Storage | To save your looks. |
| Context menus | For the "Change this site's look" right-click item. |
| User scripts (optional) | Only if you use the JS tab. Requested when you press **Allow**. |

## Limits

- It cannot change Firefox's own pages (`about:` pages, the add-ons site, PDF viewer, reader view).
- Hiding elements cannot reach elements inside a site's shadow DOM (a way some sites isolate their components).
- Color changes use CSS filters on the whole page, so very unusual sites, such as full-screen games or canvas apps, can look different from what you expect.
- Hidden-element selectors are matched against the page's current structure. If a site is redesigned, a hidden element may reappear. Pick it again.
- A page that is already open picks up changes live. Frames inside the page (embedded content) are not changed.

## Troubleshooting

**Nothing changes on a site.** Check the look's switch is on, that you are on a normal web page, and that the look's site matches the address. Reload the page once after installing or updating the add-on.

**My JavaScript doesn't run.** Press **Allow** on the JS tab and confirm Firefox's prompt. The code runs after the page loads, so a script that looks for something on the page may need to wait for it to appear.

**The editor says "Open a website".** The current tab is not a regular web page.

**The add-on disappeared after restarting Firefox.** Temporary add-ons are removed on restart. Load Sitewear again from `dist/manifest.json`. If you started it with `npm start`, that profile was temporary and its looks are gone.

## Building from source

This section is for anyone who wants to check that the add-on matches its source, including the reviewers at addons.mozilla.org.

**You need** Node.js (LTS) and npm. The submitted build was made with Node.js 26.13.1 and npm 10.2.4, on Windows 11.

```powershell
npm ci
npm run build
```

`npm ci` installs the exact versions in `package-lock.json`. `npm run build` writes the add-on to `dist/`, and `dist/` is the folder that gets zipped and submitted. Run `npm run package` to build and zip it in one step (the zip goes to `web-ext-artifacts/`).

What the build does:

- [esbuild](https://esbuild.github.io) compiles the TypeScript in `src/` and bundles each entry point into one JavaScript file in `dist/`. The entry points are listed in `build.mjs`.
- Nothing is minified or obfuscated. Each bundle has a source map next to it (`*.js.map`).
- Everything in `public/` is copied to `dist/` unchanged. That includes `manifest.json`, the HTML pages, the stylesheet and the icon PNGs.
- The one third-party library in the add-on is [Preact](https://preactjs.com) (MIT), which esbuild bundles from `node_modules`. The other dependencies are build and test tools and are not shipped.
- The build makes no network requests after `npm ci`.

Building twice from a clean copy of the source gives byte-identical files in `dist/`.

The icon PNGs in `public/icons/` are generated from the artwork in `assets/` by `npm run icons`. That step uses [sharp](https://sharp.pixelplumbing.com) and is not part of the normal build, because the PNGs are already committed.

`npm run source` makes the zip of the source code that addons.mozilla.org asks for, from the last commit. It refuses to run if you have uncommitted changes, so the zip always matches what you built.

## More documentation

- [User guide](docs/USER-GUIDE.md): a step-by-step walkthrough with examples.
- [File format](docs/FILE-FORMAT.md): what an exported file contains and the limits applied on import.
- [Development](docs/DEVELOPMENT.md): how the code is organized, how to build, test and contribute.

## License

Sitewear is released under the GNU General Public License v3.0. See [LICENSE](LICENSE). The bundled Preact library is MIT licensed.
