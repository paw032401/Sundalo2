# Metal Sundalo: Pinoy Edition

A browser-based 2D action platformer prototype built with Phaser 3 and original procedural graphics.

## Included in this first playable prototype

- Main menu and character selection
- Four fictional Filipino-inspired operatives
- Campaign and endless survival modes
- Run, jump, shoot, grenade, enemies, health, score and collectible coins
- Keyboard controls and mobile touch controls
- Responsive layout
- Vercel deployment configuration

## Run locally

This project uses Phaser 3 from a CDN, so an internet connection is needed when playing.

### Option A: VS Code Live Server
1. Extract the ZIP.
2. Open the `metal-sundalo-pinoy-edition` folder in VS Code.
3. Install the **Live Server** extension.
4. Right-click `index.html` and choose **Open with Live Server**.

### Option B: Python
From this folder, run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publish with Vercel

### GitHub method
1. Create a GitHub account at https://github.com.
2. Create a new repository named `metal-sundalo-pinoy-edition`.
3. Upload the contents of this folder to the repository (make sure `index.html` is at the repository root).
4. Sign in at https://vercel.com using GitHub.
5. Choose **Add New → Project**.
6. Import `metal-sundalo-pinoy-edition`.
7. Keep the framework preset as **Other**.
8. Leave Build Command and Output Directory empty; this is a static site.
9. Click **Deploy**.

Vercel will provide a public `.vercel.app` URL. Every push to the connected GitHub branch will trigger a new deployment.

## Controls

- Move: A/D or Left/Right
- Jump: W, Up or Space
- Shoot: J
- Grenade: K
- Pause: Pause button or Escape
- Mobile: on-screen movement and action controls

## Notes

- This is a first playable prototype, not a finished commercial game.
- The characters and conflict are fictional.
- Graphics are drawn procedurally in Phaser; no Metal Soldiers art or copyrighted sprites are included.
- Phaser is loaded from jsDelivr CDN.
- For a production release, add original sprite sheets, sound, checkpoints, saved progress, accessibility settings, and extensive mobile/device testing.
- Vercel hosts the static game files. Online multiplayer would require a separate real-time backend/server.
