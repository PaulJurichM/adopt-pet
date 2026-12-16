// Telegram bot webhook. Volunteers connect the bot from the admin via
// https://t.me/<bot>?start=<link_token>; the bot stores their chat id so
// adoption requests can be delivered to them privately.
import { json, serviceClient, telegramSend } from "../_shared/common.ts";

const MSG = {
  linked: {
    ru: "✅ Готово! Заявки на ваших подопечных будут приходить сюда.",
    en: "✅ Done! Adoption requests for your animals will arrive here.",
    ka: "✅ მზადაა! თქვენი ცხოველების განაცხადები აქ მოვა.",
  },
  unknown:
    "Этот бот пересылает заявки на усыновление кураторам. Подключите его из админки сайта.\n" +
    "This bot forwards adoption requests to curators. Connect it from the site admin.",
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req) => {
  const secret = Deno.env.get("TELEGRAM_WEBHOOK_SECRET");
  if (!secret || req.headers.get("X-Telegram-Bot-Api-Secret-Token") !== secret) {
    return json({ error: "forbidden" }, 403);
  }

  const update = await req.json().catch(() => null);
  const msg = update?.message;
  if (!msg?.chat?.id || typeof msg.text !== "string") return json({ ok: true });

  const [cmd, token] = msg.text.trim().split(/\s+/, 2);
  if (cmd === "/start" && token && UUID.test(token)) {
    const db = serviceClient();
    const { data } = await db
      .from("profiles")
      .update({ telegram_chat_id: msg.chat.id })
      .eq("link_token", token)
      .select("lang")
      .maybeSingle();
    if (data) {
      await telegramSend(msg.chat.id, MSG.linked[(data.lang as "ru" | "en" | "ka") ?? "ru"]);
      return json({ ok: true });
    }
  }

  await telegramSend(msg.chat.id, MSG.unknown);
  return json({ ok: true });
});
