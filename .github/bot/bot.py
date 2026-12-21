"""Put Block — Telegram-бот (Gamingru Studio).

Запускается GitHub Actions каждые 5 минут, забирает новые сообщения
и на каждое отвечает ссылкой в группу тестировщиков.
Токен и ссылка на группу хранятся в секретах репозитория
(BOT_TOKEN, GROUP_LINK) — в коде их нет.
"""
import json
import os
import urllib.request

TOKEN = os.environ["BOT_TOKEN"]
GROUP_LINK = os.environ["GROUP_LINK"]
GAME_URL = "https://gamingrustudio.github.io"
API = "https://api.telegram.org/bot" + TOKEN + "/"

TEXT = (
    "Привет! 👋 Это бот игры Put Block.\n\n"
    "Вот ваша ссылка — переходите в группу тестировщиков. "
    "Там 4 января появится ссылка на тест в Google Play.\n\n"
    "Нужен телефон на Android и аккаунт Google."
)


def call(method, payload):
    req = urllib.request.Request(
        API + method,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode("utf-8"))


def main():
    updates = call("getUpdates", {"timeout": 0, "allowed_updates": ["message"]}).get("result", [])
    answered = set()
    last = None
    for u in updates:
        last = u["update_id"]
        m = u.get("message") or {}
        chat = m.get("chat") or {}
        if chat.get("type") != "private" or chat.get("id") in answered:
            continue
        answered.add(chat["id"])
        try:
            call("sendMessage", {
                "chat_id": chat["id"],
                "text": TEXT,
                "reply_markup": {"inline_keyboard": [
                    [{"text": "👥 Перейти в группу тестировщиков", "url": GROUP_LINK}],
                    [{"text": "▶️ Играть сейчас в браузере", "url": GAME_URL}],
                ]},
            })
        except Exception as e:  # один сбой не должен останавливать остальных
            print("send failed:", e)
    if last is not None:
        # подтверждаем: Telegram больше не пришлёт эти сообщения
        call("getUpdates", {"offset": last + 1, "timeout": 0})
    print("answered:", len(answered))


if __name__ == "__main__":
    main()
