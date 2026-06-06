# Magenta SME Hub — Presentation with Teleprompter

Deutsche Telekom B2B Innovation hackathon presentation with a synchronized teleprompter.

## Files

- `index.html` — Presentation slides (9 scenes with step-by-step animations)
- `teleprompter.html` — Speaker teleprompter (synced with presentation via BroadcastChannel)
- `app.js` — Presentation engine, animations, and particle effects
- `styles.css` — Presentation styles
- `dl-telekom-logo-01.jpg` — Deutsche Telekom logo
- `WhatsApp Image 2026-03-30 at 5.06.14 PM.jpeg` — Team photo

## Usage

1. Start a local HTTP server:
   ```bash
   python3 -m http.server 8080
   ```
2. Open the presentation: [http://localhost:8080/index.html](http://localhost:8080/index.html)
3. Open the teleprompter in a separate window: [http://localhost:8080/teleprompter.html](http://localhost:8080/teleprompter.html)

The two windows stay in sync — navigating slides in the presentation automatically updates the teleprompter.
