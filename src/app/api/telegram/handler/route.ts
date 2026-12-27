import { createHash, timingSafeEqual } from "node:crypto";
import {
  extractUrls,
  handleUpdate,
  isOfficialLink,
  senderIsGroupAdmin,
  type TelegramUpdate,
} from "../../../../../lib/telegram-handler.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GEM Crypto Desk Handler bot webhook.
//
// Activation (Leonard approval required before any of this is live):
// 1. Set TELEGRAM_HANDLER_BOT_TOKEN and TELEGRAM_WEBHOOK_SECRET in the
//    server environment only (secure entry; never in chat, code, or logs).
// 2. setWebhook to this route with secret_token = TELEGRAM_WEBHOOK_SECRET.
// 3. setMyCommands with BOT_COMMANDS from lib/telegram-handler.ts.
//
// Fail-closed: without both env values the webhook refuses updates.

function secretMatches(provided: string | null, expected: string): boolean {
  if (!provided) return false;
  // Hash both sides so timingSafeEqual always compares equal-length buffers.
  const a = createHash("sha256").update(provided).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export async function GET() {
  // Configuration booleans only — never secret values.
  return Response.json({
    ok: true,
    service: "GEM Crypto Desk Handler",
    bot: "gem_crypto_desk_bot",
    tokenConfigured: Boolean(process.env.TELEGRAM_HANDLER_BOT_TOKEN),
    webhookSecretConfigured: Boolean(process.env.TELEGRAM_WEBHOOK_SECRET),
    custody: false,
    publicAutoCopy: false,
  });
}

export async function POST(request: Request) {
  const token = process.env.TELEGRAM_HANDLER_BOT_TOKEN;
  const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!token || !webhookSecret) {
    return Response.json({ error: "handler_not_configured" }, { status: 503 });
  }
  if (!secretMatches(request.headers.get("x-telegram-bot-api-secret-token"), webhookSecret)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const update = (await request.json().catch(() => null)) as TelegramUpdate | null;
  if (!update || typeof update !== "object" || typeof update.update_id !== "number") {
    return Response.json({ error: "invalid_update" }, { status: 400 });
  }

  // Enrich sender status for group link messages so owner/admins are
  // exempt from link deletion. Status only; never logged with user text.
  const message = update.message ?? update.edited_message;
  if (
    message &&
    (message.chat.type === "group" || message.chat.type === "supergroup") &&
    message.from?.id !== undefined &&
    !senderIsGroupAdmin(message) &&
    extractUrls(message).some((url) => !isOfficialLink(url))
  ) {
    try {
      const memberResponse = await fetch(`https://api.telegram.org/bot${token}/getChatMember`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ chat_id: message.chat.id, user_id: message.from.id }),
      });
      const memberBody = (await memberResponse.json().catch(() => null)) as {
        ok?: boolean;
        result?: { status?: string };
      } | null;
      if (memberBody?.ok && memberBody.result?.status) {
        message.sender_status = memberBody.result.status;
      }
    } catch {
      // No sender info: fall through to normal anti-spam handling.
    }
  }

  const actions = handleUpdate(update);
  let delivered = 0;
  for (const action of actions) {
    try {
      const response = await fetch(`https://api.telegram.org/bot${token}/${action.method}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(action.params),
      });
      const body = (await response.json().catch(() => null)) as { ok?: boolean } | null;
      if (response.ok && body?.ok) delivered += 1;
      // Generic log only: method + status. Never token, payload, or user text.
      else console.error("telegram handler action failed", action.method, response.status);
    } catch {
      console.error("telegram handler action error", action.method);
    }
  }

  // Always 200 after auth so Telegram does not retry-storm duplicates.
  return Response.json({ ok: true, actions: actions.length, delivered });
}
