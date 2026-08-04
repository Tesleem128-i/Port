# DROP Portfolio — Olatundun Muhammed Tesleem

A cinematic, 3D-animated portfolio built with Flask, Three.js and Brevo.

## Project structure
```
portfolio/
├── app.py                 # Flask app + /contact route (Brevo email)
├── requirements.txt
├── render.yaml             # one-click Render deploy config
├── templates/
│   └── index.html
└── static/
    ├── css/style.css
    ├── js/main.js
    └── images/logo.png
```

## 1. Run it locally

```bash
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env            # then fill in real values
export $(cat .env | xargs)      # or use python-dotenv / your OS's env settings

python app.py
```
Visit `http://localhost:5000`.

## 2. Set up Brevo (so the contact form can email you)

1. Create a free account at [brevo.com](https://www.brevo.com).
2. Go to **SMTP & API → API Keys** and generate a new API key.
3. Go to **Senders, Domains & Dedicated IPs** and verify a sender email
   address (this is the address the site will send FROM — it does **not**
   have to be a full domain, a single verified address works).
4. Set these environment variables (locally in `.env`, or on Render — see below):
   - `BREVO_API_KEY` — the key from step 2
   - `FROM_EMAIL` — the verified sender from step 3
   - `TO_EMAIL` — your real inbox, where messages should land
   - `TO_NAME` — your name (optional, has a default)

The `/contact` route validates the form, then calls Brevo's
`v3/smtp/email` endpoint. If `BREVO_API_KEY` isn't set, the form fails
gracefully with a clear message instead of crashing.

## 3. Deploy to Render

**Option A — using render.yaml (recommended)**
1. Push this folder to a GitHub repo (e.g. under `Tesleem128-i`).
2. On Render: **New → Blueprint**, connect the repo. Render reads `render.yaml` automatically.
3. When prompted, fill in `BREVO_API_KEY`, `TO_EMAIL`, `FROM_EMAIL`.
4. Deploy. Render builds with `pip install -r requirements.txt` and runs `gunicorn app:app`.

**Option B — manual web service**
1. **New → Web Service**, connect your repo.
2. Build command: `pip install -r requirements.txt`
3. Start command: `gunicorn app:app`
4. Add the same environment variables under **Environment**.

## 4. Swap in real content later

- Replace the DROP screenshot placeholder (`.project-visual`) with an
  actual product screenshot once you have one — currently it shows the logo.
- Add more `.project-card` blocks in `index.html` under `#work` for
  Prism, Carelix, Brainspark etc. if you want a multi-project view.
- The certificate section pulls facts from your Python Institute
  certificate (ID `Sc6s.DoSA.7nYq`, issued Feb 28, 2025) — add more
  `.cert-card` blocks the same way for future certifications.

## Notes
- The hero and contact sections use a lightweight Three.js wireframe
  "drop" that rotates and reacts to your cursor — pauses automatically
  when off-screen to keep performance smooth.
- Everything is responsive down to mobile, respects
  `prefers-reduced-motion`, and the contact form validates both client
  and server side.
