import os
import re
import requests
from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

# ---------------------------------------------------------------------------
# Config (set these as Environment Variables on Render — never hard-code keys)
# ---------------------------------------------------------------------------
BREVO_API_KEY = os.environ.get("BREVO_API_KEY", "")
BREVO_SEND_URL = "https://api.brevo.com/v3/smtp/email"

# The address that receives messages sent through the contact form.
TO_EMAIL = os.environ.get("TO_EMAIL", "your-email@example.com")
TO_NAME = os.environ.get("TO_NAME", "Olatundun Muhammed Tesleem")

# The address Brevo sends FROM. This must be a sender you have verified
# inside your Brevo account (Senders, Domains & Dedicated IPs).
FROM_EMAIL = os.environ.get("FROM_EMAIL", "portfolio@example.com")
FROM_NAME = os.environ.get("FROM_NAME", "DROP Portfolio")

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/contact", methods=["POST"])
def contact():
    data = request.get_json(silent=True) or request.form

    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()
    subject = (data.get("subject") or "New message from portfolio").strip()
    message = (data.get("message") or "").strip()

    # --- basic validation -------------------------------------------------
    if not name or len(name) < 2:
        return jsonify(ok=False, error="Please enter your name."), 400
    if not email or not EMAIL_RE.match(email):
        return jsonify(ok=False, error="Please enter a valid email address."), 400
    if not message or len(message) < 10:
        return jsonify(ok=False, error="Your message is a little short — tell me more."), 400

    if not BREVO_API_KEY:
        return jsonify(
            ok=False,
            error="Email service isn't configured yet. Set BREVO_API_KEY on the server."
        ), 500

    payload = {
        "sender": {"name": FROM_NAME, "email": FROM_EMAIL},
        "to": [{"email": TO_EMAIL, "name": TO_NAME}],
        "replyTo": {"email": email, "name": name},
        "subject": f"[Portfolio] {subject}",
        "htmlContent": f"""
            <div style="font-family:Arial,sans-serif;font-size:15px;color:#111;line-height:1.6">
              <h2 style="margin:0 0 12px">New message from your portfolio</h2>
              <p><strong>Name:</strong> {name}</p>
              <p><strong>Email:</strong> {email}</p>
              <p><strong>Subject:</strong> {subject}</p>
              <hr style="border:none;border-top:1px solid #ddd;margin:16px 0">
              <p style="white-space:pre-wrap">{message}</p>
            </div>
        """,
    }

    headers = {
        "accept": "application/json",
        "api-key": BREVO_API_KEY,
        "content-type": "application/json",
    }

    try:
        resp = requests.post(BREVO_SEND_URL, json=payload, headers=headers, timeout=10)
        if resp.status_code in (200, 201):
            return jsonify(ok=True, message="Message sent — thank you! I'll reply soon.")
        return jsonify(ok=False, error="The email service rejected the message."), 502
    except requests.RequestException:
        return jsonify(ok=False, error="Couldn't reach the email service. Try again shortly."), 502


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
