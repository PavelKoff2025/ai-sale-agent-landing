# Flask-приложение для лендинга AI Sale Agent
import os
import requests
from datetime import datetime
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

TELEGRAM_BOT_TOKEN = os.getenv('TELEGRAM_BOT_TOKEN')
TELEGRAM_CHAT_ID = os.getenv('TELEGRAM_CHAT_ID')


def md_escape(value):
    """Экранирует спецсимволы Markdown в данных клиента,
    иначе _ * [ ` в заявке ломают sendMessage и заявка теряется"""
    return (
        str(value if value else '—')
        .replace('_', '\\_')
        .replace('*', '\\*')
        .replace('[', '\\[')
        .replace('`', '\\`')
    )


def send_to_telegram(data):
    """Отправляет заявку в Telegram-ботом в личные сообщения"""
    if not TELEGRAM_BOT_TOKEN or not TELEGRAM_CHAT_ID:
        return False

    text = (
        "🔔 *Новая заявка с сайта*\n\n"
        f"👤 *Имя:* {md_escape(data.get('name'))}\n"
        f"📞 *Телефон:* {md_escape(data.get('phone'))}\n"
        f"📧 *E-mail:* {md_escape(data.get('email'))}\n"
        f"🏢 *Ниша:* {md_escape(data.get('niche'))}\n"
        f"💬 *Комментарий:* {md_escape(data.get('comment'))}\n"
        f"🕐 *Время:* {datetime.now().strftime('%d.%m.%Y %H:%M')}"
    )

    url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage"
    payload = {
        "chat_id": TELEGRAM_CHAT_ID,
        "text": text,
        "parse_mode": "Markdown"
    }

    try:
        response = requests.post(url, json=payload, timeout=10)
        return response.ok
    except Exception:
        return False


@app.route('/')
def index():
    return render_template('index.html')

@app.route('/privacy')
def privacy():
    return render_template('privacy.html')


@app.route('/submit', methods=['POST'])
def submit():
    data = request.get_json()
    if send_to_telegram(data):
        return jsonify({"status": "success", "message": "Заявка принята"}), 200
    return jsonify({"status": "error", "message": "Ошибка отправки"}), 500


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5001)
