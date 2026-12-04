# Sitewear user guide

A walkthrough of the editor, with a few things to try. For installation, see the [README](../README.md).

## Open the editor

There are two places to edit a look:

- **The toolbar button** opens a small panel. It is quick, but it closes when you click the page.
- **The sidebar** (`Alt+Shift+B`, or right-click the page and choose **Change this site's look**) stays open beside the page, so you can see changes while you make them. Use the sidebar for anything longer than a quick tweak, and for hiding elements.

Both show the same editor.

## Make your first look

1. Go to a site you use often.
2. Open the editor and press **Create a look**.
3. Press **Shuffle** a few times. Each press re-rolls the colors, font, text size and case. Press the undo arrow next to it to go back one step.
4. When something is close to what you want, refine it by hand with the controls below.
5. Rename the look at the top so you can find it later.

Your changes are saved as you make them. There is no Save button.

## Change the colors

- **The wheel.** Drag the dot. Around the circle changes the hue (the tint of the whole page). Closer to the edge makes colors stronger, closer to the center makes them grayer. The dot's color previews the shift.
- **Brightness and contrast.** Lower brightness for a calmer page. Raise contrast if text looks washed out.
- **Smart invert.** Turns light pages dark. Photos and video are flipped back so they look normal.
- **Reset** returns every color control to the original page colors.

Tip: smart invert plus a hue around 200 to 230 gives a soft blue night mode on many sites.

## Change the font

Pick a tile. Each tile shows the style in its own typeface. **Site default** leaves the site's font alone.

- **Text size** scales text from 90% to 150%.
- **Text case** can show everything in lowercase, UPPERCASE or Title Case. Title Case capitalizes the first letter of every word, including small words like "of".
- **Use another font** lets you type a font name you have installed, for example `Garamond`. If the font is not installed on a computer, the site's own font is used.

## Hide parts of a page

1. Open the editor in the sidebar and press **Pick elements**.
2. Move over the page. The element under the pointer is outlined in red.
3. Click it. It disappears.
4. Keep clicking to remove more. Press `Ctrl+Z` to bring the last one back, and `Esc` or `Enter` to finish.

Clicks on the page are blocked while you pick, so you will not follow links by accident.

Everything you hid appears under **Hidden elements**. Press ✕ to show an item again.

If a site changes its layout, a hidden element may come back. Pick it again.

## Add your own code

The **Code** section has two tabs.

**CSS** applies as you type. For example, to make long articles easier to read:

```css
article { max-width: 70ch; margin: 0 auto; line-height: 1.6; }
```

**JS** runs once each time the page finishes loading. It needs a one-time permission: press **Allow** and confirm Firefox's prompt. For example, to remove a sticky header:

```js
document.querySelector("header")?.remove();
```

Code in a look runs with the page, so it can read and change anything you can see on the site. Only run code you wrote or have read.

## Several looks for one site

Press **New** to make another look for the same site. When a site has more than one look, a menu appears under the site name so you can switch which one you are editing. All enabled looks for a site are applied together, in the order they were created, so a later look can override an earlier one. Use the switch to turn a look off without deleting it.

## Back up, move and share

Press the grid button at the top of the editor to open your library.

- **Export all** saves every look in one file. Use it to back up or move to another computer.
- The download button on a single row exports only that look. Send the file to a friend.
- **Import** adds the looks from a file next to yours. Nothing is replaced.

Looks with JavaScript arrive switched off, so you can read the code first. See [File format](FILE-FORMAT.md) for what is checked on import.

## Keyboard

| Key | Where | Does |
|---|---|---|
| `Alt+Shift+B` | Anywhere in Firefox | Open or close the sidebar editor |
| Arrow keys | Color wheel focused | Move the dot (`Shift` for bigger steps) |
| `Ctrl+Z` | While picking elements | Bring back the last hidden element |
| `Esc` or `Enter` | While picking elements | Finish picking |

Everything in the editor can be reached with `Tab` and used with `Enter` or `Space`.

## Common questions

**Can I use a look on every site?** Yes, in a file, by setting `match` to `["*"]`. The editor creates looks for the site you are on. See [File format](FILE-FORMAT.md).

**Does it work on Firefox's own pages?** No. Firefox does not let add-ons change pages such as `about:` pages or the add-ons site.

**Does it slow pages down?** A look is a small stylesheet added to the page, so the cost is tiny. Very large custom CSS or JavaScript will cost what it would cost on any page.

**Where are my looks stored?** In your Firefox profile, on your computer only.
