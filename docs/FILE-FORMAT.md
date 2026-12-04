# Export file format

Sitewear exports looks as a JSON file. You can read it, edit it in a text editor, or write one by hand.

```json
{
  "format": "sitewear-looks",
  "version": 1,
  "exportedAt": "2026-12-04T09:30:00.000Z",
  "looks": [
    {
      "id": "6f1c2d9e-0a3b-4c5d-8e7f-1a2b3c4d5e6f",
      "name": "Night reading",
      "enabled": true,
      "match": ["example.com"],
      "color": {
        "hue": 215, "saturation": 130, "brightness": 95,
        "contrast": 105, "tint": 0, "invert": true
      },
      "font": {
        "family": "Georgia, 'Times New Roman', Times, serif",
        "size": 100, "weight": 0, "letterSpacing": 0, "textCase": "title"
      },
      "hidden": ["#cookie-banner"],
      "css": "body { max-width: 70ch; }",
      "js": ""
    }
  ]
}
```

## Fields

| Field | Type | Meaning |
|---|---|---|
| `format` | string | Must be `sitewear-looks` in an export file. |
| `version` | number | Format version. Currently `1`. A file with a higher version is refused. |
| `exportedAt` | string | When the file was made. Informational. |
| `looks` | array | The looks. |

Each look:

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Ignored on import. A fresh id is always generated, so importing never overwrites a look you already have. |
| `name` | string | Shown in the editor. Up to 80 characters. Defaults to "Imported look". |
| `enabled` | boolean | Whether the look is on. Defaults to `true`, but see the JavaScript rule below. |
| `match` | string[] | Sites the look applies to. At least one valid entry is required or the look is skipped. |
| `color` | object | See below. Missing values use the original colors. |
| `font` | object | See below. Missing values leave the site's own font. |
| `hidden` | string[] | CSS selectors for elements to hide. Up to 200, each up to 300 characters. |
| `css` | string | Custom CSS. Up to 200,000 characters. |
| `js` | string | Custom JavaScript. Up to 200,000 characters. |

### `match`

Each entry is a host name such as `example.com`. It also matches subdomains, so `example.com` covers `news.example.com`. A leading `www.` is ignored. Use `*` to apply the look to every site. Entries that include `https://`, a path, or a port are cleaned down to the host name. Entries that are not valid host names are dropped.

### `color`

| Field | Range | Original value |
|---|---|---|
| `hue` | 0 to 360 | 0 |
| `saturation` | 0 to 200 | 100 |
| `brightness` | 50 to 150 | 100 |
| `contrast` | 50 to 150 | 100 |
| `tint` | 0 to 100 | 0 |
| `invert` | true or false | false |

### `font`

| Field | Range | Original value |
|---|---|---|
| `family` | CSS font-family text | `""` (the site's font) |
| `size` | 50 to 200 (percent) | 100 |
| `weight` | 0 to 900 | 0 (the site's weight) |
| `letterSpacing` | -20 to 100 (hundredths of an em) | 0 |
| `textCase` | `none`, `lower`, `upper`, `title` | `none` |

The editor shows text size from 90 to 150 and does not expose weight, letter spacing or tint. They are part of the format so files stay forward compatible.

## What import changes

Import is deliberately cautious, because a file can come from someone else.

- **Never overwrites.** Every imported look gets a new id and is added after your existing looks.
- **JavaScript starts switched off.** A look with a non-empty `js` is imported with `enabled: false`, whatever the file says. Read the code on its JS tab before switching it on.
- **Numbers are clamped** to the ranges above. Wrong types fall back to the original value.
- **Selectors with `{` or `}` are dropped,** and `;`, `{`, `}`, `<` and `>` are removed from `font.family`, so those fields cannot break out of the stylesheet Sitewear builds.
- **Bad entries are skipped,** not fatal: the rest of the file still imports, and the message tells you how many were skipped.
- **Size limit.** Files over 5 MB are refused.

Custom CSS is not rewritten. CSS can request images and fonts from other servers, so import files only from people you trust.

## Other accepted shapes

Besides the export format, import also accepts a bare array of look objects (`[ {...}, {...} ]`) and a single look object. Both are treated like an export file.
