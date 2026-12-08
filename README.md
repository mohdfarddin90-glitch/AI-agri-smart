# MarketMate AI – Smart Marketing Assistant

**Tagline:** *Your Smart Partner for Business Growth.*

MarketMate AI is a full-stack, mobile- and laptop-responsive AI marketing platform built for small businesses using **Python Flask**, **SQLite**, **Google Gemini API (`google-genai`)**, **Chart.js**, and **QRCode.js**.

---

## Features

1. **🏠 Home Dashboard** – Overview KPIs, active business profile card, saved campaigns, generated content, and marketing history timeline.
2. **🤖 AI Marketing Assistant** – Conversational business advisor powered by Gemini with persistent chat history per business.
3. **✍️ Content Generator** – Generates Instagram captions, Facebook ads, WhatsApp promos, product descriptions, and marketing slogans with favorites & copy-to-clipboard.
4. **📢 Campaign Planner** – Creates structured festival, weekend, seasonal, and product launch campaign blueprints with timelines, channels, and status tracking (`planned`, `active`, `completed`).
5. **👥 Customer Analysis** – AI segmentation covering customer groups, age categories, interests, product preferences, and location-based targeting.
6. **🎁 Discount Generator** – Recommends percentage discounts, Buy 1 Get 1 (BOGO), festival offers, and combo deals with margin guardrails and promo codes.
7. **📊 Analytics Dashboard** – Interactive Chart.js visualizations for sales trends, product performance, and channel engagement backed by SQLite records.
8. **📱 QR Code Generator** – Generates scannable QR codes (Business Profile, Product, Promotional Offer) via QRCode.js with PNG download and live mobile landing pages (`/share/<slug>`).
9. **⚙️ Settings & Business Registration** – Register/edit/switch multiple businesses, upload business logos, toggle Dark/Light themes, and configure/test your Gemini API key.

> **Strict Real-AI Policy:** MarketMate AI never fabricates or mocks AI responses. If `GEMINI_API_KEY` is missing or invalid, the backend returns a clear HTTP error with setup guidance.

---

## Local Setup & Running

### 1. Prerequisites
- Python 3.10+
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

### 2. Install Dependencies
```bash
cd MarketMate-AI
pip install -r requirements.txt
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and add your keys:
```bash
cp .env.example .env
```
Edit `.env`:
```env
SECRET_KEY=your-random-secret-key
GEMINI_API_KEY=your-google-gemini-api-key
GEMINI_MODEL=gemini-2.5-flash
```
*(Alternatively, you can save and test your Gemini API key from the **Settings** tab inside the app.)*

### 4. Start the Application
```bash
python app.py
```
Open `http://127.0.0.1:5000` in your browser (works on desktop and mobile viewports).

### 5. Run Tests
```bash
python -m unittest discover -s tests -v
```

---

## Deploying to Render (Public URL)

1. Push the `MarketMate-AI` folder to a GitHub repository.
2. Log in to [Render](https://render.com) and click **New + -> Blueprint** (to use `render.yaml`) or **New + -> Web Service**.
3. If creating a Web Service manually:
   - **Runtime:** Python 3
   - **Root Directory:** `MarketMate-AI` (if inside a parent repo)
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `gunicorn app:app --bind 0.0.0.0:$PORT --workers 2 --threads 4`
4. Add **Environment Variables** in Render Dashboard:
   - `GEMINI_API_KEY` = your Google Gemini API key *(Secret)*
   - `SECRET_KEY` = auto-generated or strong random string
   - `GEMINI_MODEL` = `gemini-2.5-flash`
5. *(Optional for persistent SQLite data across restarts on paid plans)* Attach a Render Disk mounted at `/var/data` and set:
   - `DATABASE_PATH=/var/data/marketmate.db`
   - `UPLOAD_FOLDER=/var/data/uploads`
6. Click **Deploy** — Render will assign a public `https://your-app.onrender.com` URL.

---

## Project Structure

```text
MarketMate-AI/
├── app.py                  # Flask app factory & entrypoint
├── config.py               # Environment & .env configuration
├── db.py                   # SQLite schema & CRUD helpers
├── services/
│   └── gemini_service.py   # Real Google Gemini integration
├── routes/
│   ├── pages.py            # Dashboard & QR share landing pages
│   ├── api_business.py     # Business profiles, logo upload & AI settings
│   ├── api_ai.py           # Content, campaign, customer, discount & chat APIs
│   └── api_analytics.py    # Analytics, history & QR code APIs
├── templates/
│   ├── index.html          # Main responsive 9-section dashboard
│   └── share.html          # Mobile landing page for scanned QR codes
├── static/
│   ├── css/style.css       # 3D cards, gradients, dark/light themes, mobile nav
│   └── js/                 # app.js, charts.js (Chart.js), qr.js (QRCode.js)
├── tests/
│   └── test_app.py         # Automated backend & integration tests
├── requirements.txt
├── Procfile
└── render.yaml
```
