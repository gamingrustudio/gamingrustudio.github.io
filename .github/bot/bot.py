"""Put Block — Telegram-бот (Gamingru Studio).

Запускается GitHub Actions каждые 5 минут, забирает новые сообщения
и на каждое отвечает ссылкой в группу тестировщиков.
Токен и ссылка на группу хранятся в секретах репозитория
(BOT_TOKEN, GROUP_LINK) — в коде их нет.
"""
import json
import os
import urllib.request

# убираем случайные пробелы, кавычки и приставку «bot» при вставке
TOKEN = os.environ["BOT_TOKEN"].strip().strip("'\"").strip()
if TOKEN.lower().startswith("bot") and ":" in TOKEN[3:]:
    TOKEN = TOKEN[3:]
GROUP_LINK = os.environ["GROUP_LINK"].strip().strip("'\"").strip()
GAME_URL = "https://gamingrustudio.github.io"
API = "https://api.telegram.org/bot" + TOKEN + "/"

TEXT = (
    "Привет! 👋 Это бот игры Put Block.\n\n"
    "Вот ваша ссылка — переходите в группу тестировщиков. "
    "Там 4 января появится ссылка на тест в Google Play.\n\n"
    "Нужен телефон на Android и аккаунт Google.\n\n"
    "🆕 Вышло обновление 3.0: режим «Рост», туман и гравитация, "
    "свои этапы с кодом для друзей и 5 новых мини-игр. "
    "Уже играете? Закройте игру и откройте её снова, лучше два раза: "
    "она обновится сама, прогресс останется."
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
    if ":" not in TOKEN or " " in TOKEN:
        raise SystemExit("BOT_TOKEN выглядит неправильно: нужен токен вида 123456789:AAA... от @BotFather")
    try:
        me = call("getMe", {})
    except Exception as e:
        raise SystemExit("Telegram не принял BOT_TOKEN (" + str(e) + "). Скопируй токен из @BotFather заново: /mybots -> бот -> API Token")
    print("bot:", me.get("result", {}).get("username"), "| token length", len(TOKEN))
    if not GROUP_LINK.startswith("https://t.me/"):
        print("GROUP_LINK должен начинаться с https://t.me/")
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
