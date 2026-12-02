# SkyCast — Live Weather Dashboard

A responsive weather dashboard built with **Flask, SQLite, HTML, CSS and JavaScript Fetch API**. Includes registration/login, live current conditions, a five-day forecast, search validation, and saved recent searches.

## Features
- Modern responsive UI with login and registration pages
- Passwords stored as secure Werkzeug password hashes
- SQLite database automatically created on first run
- Open-Meteo geocoding and forecast APIs (no API key required)
- Current temperature, feels-like temperature, humidity, wind and weather icon
- Five-day forecast with daily high/low and precipitation chance
- Async `fetch()` / `async` / `await`, dynamic DOM rendering and loading/error states
- Recent city searches saved per account

## Requirements
- Python 3.9+
- VS Code (recommended)
- Internet connection for live weather data

## Run in VS Code

1. Extract the ZIP file.
2. Open the `LiveWeatherDashboard` folder in VS Code.
3. Open the terminal (**Terminal → New Terminal**).
4. Create and activate a virtual environment (recommended):

   **Windows**
   ```bash
   python -m venv venv
   venv\\Scripts\\activate
   ```

   **macOS / Linux**
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```

5. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

6. Start the application:
   ```bash
   python app.py
   ```

7. Open the URL shown in the terminal, usually:
   `http://127.0.0.1:5000`

8. Register a new account, sign in, and search for a city.

## Database
SQLite is used for easy local setup. The app creates `weather.db` automatically beside `app.py`, with:
- `users`: account name, unique email, hashed password
- `search_history`: each user's recent city searches and timestamps

You can inspect the database using the SQLite extension in VS Code or DB Browser for SQLite.

## Weather API
- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`

Weather data is fetched directly by the browser using JavaScript Fetch API. An internet connection is required.

## Important before deployment
This is a learning/demo project. Before publishing it online:
- Replace `SECRET_KEY` in `app.py` with a strong environment-based secret.
- Turn off Flask debug mode.
- Use HTTPS and add production security settings / CSRF protection.
- Review the weather provider's terms and attribution requirements.

## Project structure
```text
LiveWeatherDashboard/
├── app.py
├── requirements.txt
├── README.md
├── weather.db             # generated automatically on first run
├── templates/
│   ├── base.html
│   ├── login.html
│   ├── register.html
│   └── dashboard.html
└── static/
    ├── css/style.css
    └── js/
        ├── app.js
        └── weather.js
```
