# Modern Calculator

A calculator with live results, history and full keyboard support. It has no libraries and nothing to install.

| Light | Dark |
| --- | --- |
| ![The calculator in the light theme](docs/light.png) | ![The calculator in the dark theme](docs/dark.png) |

## Features

- Shows the answer while you type
- Follows the order of operations: `2 + 3 × 4` is 14
- Keeps the last 20 calculations; click one to use its answer
- Light and dark theme
- Works on phones and with a keyboard

| Key | Does |
| --- | --- |
| `0`–`9` `.` `+` `-` `*` `/` | Type |
| `Enter` or `=` | Calculate |
| `Backspace` | Delete one character |
| `Delete` | Clear the current number (CE) |
| `Escape` | Clear everything (C) |

## Run it

Open `index.html` in a browser.

## Test it

With [Node.js](https://nodejs.org) 20 or newer (there is nothing to install):

```bash
npm test
```

## How it is built

| File | Job |
| --- | --- |
| `calculator.js` | The maths and the typing rules |
| `script.js` | The page: buttons, keyboard, history, theme |
| `tests/` | Tests for the maths and typing rules |

- **It has its own small parser.** The first version ran the typed text as JavaScript. This one reads the numbers and operators itself, so nothing typed or saved can run as code.
- **Bad input is stopped while typing.** A second decimal point, a leading zero or two operators in a row can't be entered.
- **Rounding noise is hidden**, so `0.1 + 0.2` shows 0.3.
