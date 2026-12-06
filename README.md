# BIRKUN Landing Page

React + Vite single-page landing page with:
- UZ / RU / EN language switcher
- Responsive dark premium black-and-gold design
- Scroll reveal animations
- CSS 3D phone mockups
- Career catalogue search and category filters
- Application modal with client-side demo success state
- FAQ accordion and smooth-scroll navigation

## Run locally
1. Install Node.js (LTS).
2. Extract this ZIP and open the `birkun-landing` folder in VS Code.
3. Open Terminal and run:

```bash
npm install
npm run dev
```

4. Open the local URL printed by Vite (usually http://localhost:5173).

## Build
```bash
npm run build
npm run preview
```

## Important customization
- Replace the demo job images in `src/main.jsx` (`images` array) with your own images.
- Update Instagram and Telegram links in the footer.
- The application form currently shows a demo confirmation only. To receive real applications, connect it to your backend/API.
- The Google Fonts and Unsplash images need an internet connection.
