# Forge Launch Post-Countdown3 Final Project

Hello! This is a simple project demonstrating our ability to call APIs with real-time data. This app allows a user to pass in location data and get the weather near them using the OpenWeatherAPI Geocoding API.

## How to View the Website

1. Open a terminal in this project folder.

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the project root and add your own API keys:

```bash
VITE_OPENWEATHER_KEY=your_openweather_key_here
VITE_NYT_KEY=your_nyt_key_here
```

4. Start the local dev server:

```bash
npm run dev
```

5. Open the local URL shown in the terminal, usually `http://localhost:5173`, in your browser.

If you only want to check the production build locally, run `npm run build` and then `npm run preview`.