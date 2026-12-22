# Password Generator

A lightweight, zero-dependency web app for generating cryptographically random passwords directly in your browser using plain HTML, CSS, and JavaScript.

## Features

- **Adjustable length:** Synced range slider and numeric input from **8 to 64** characters (default **16**).
- **Customizable character sets:** Toggle **Uppercase** (`A–Z`), **Lowercase** (`a–z`), **Numbers** (`0–9`), and **Symbols** (`!@#$%^&*()-_=+[]{};:,.<>?/`). At least one character set is always kept active.
- **One-click copy:** Copy the generated password to your clipboard with instant visual feedback (includes a fallback for `file://` usage).
- **Strength indicator:** Real-time **Weak / Medium / Strong** meter with estimated entropy in bits.
- **Secure & local:** Uses `window.crypto.getRandomValues()` with rejection sampling (no modulo bias) and Fisher–Yates shuffling. Guarantees at least one character from each selected character set.
- **Responsive & accessible:** Clean layout that adapts to desktop and mobile screens, supports light and dark system themes, and works completely offline with no external dependencies.

## How to Use

1. **Open the app**
   - Clone or download this repository and open [`index.html`](index.html) directly in any modern web browser.
   - Or serve the folder locally:
     ```bash
     python3 -m http.server 8000
     ```
     Then visit `http://localhost:8000`.
2. **Choose your settings**
   - Drag the slider or type a length between `8` and `64`.
   - Check or uncheck the character sets you want to include.
3. **Generate & copy**
   - Click **Generate Password** to create a new password.
   - Click **Copy** to copy it to your clipboard.

## Project Structure

```text
password-generator/
├── index.html   # Page markup and accessible controls
├── style.css    # Responsive styles with light/dark theme support
├── script.js    # Cryptographic password generation, strength & clipboard logic
└── README.md    # Project documentation
```

## Security Notes

- Passwords are generated entirely client-side and never sent over the network or stored anywhere.
- Entropy is calculated as `length × log₂(pool_size)` to provide a rough estimate of password strength.

## License

MIT