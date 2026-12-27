# GEM Crypto Desk Handler bot — backend runbook

Bot: **@gem_crypto_desk_bot** (GEM Crypto Desk Handler)
Webhook route: `POST /api/telegram/handler`
Health: `GET /api/telegram/handler` (configuration booleans only, no secrets)

Status: backend built locally. **Not activated.** No token has been set, no
webhook registered, nothing deployed. Activation needs Leonard approval.

## What it does

- Commands: `/start /menu /links /verify /guardian /rebate /agent /support
  /report /rules /market /proof` (exact list in `BOT_COMMANDS`,
  `lib/telegram-handler.ts`).
- Welcome message + Verify button for new human members.
- Anti-spam (basic): non-whitelisted links in the group are deleted with a
  warning; secret solicitation (seed phrase / private key / password / OTP)
  is deleted in group, warned in private. Official-link checker replies
  OFFICIAL ✓ / NOT OFFICIAL ✗ character-for-character.
- Official links only, root code **7PSOT6**: Desk, Announcements
  (@gemcryptodeskannouncements), BTCC client link, BTCC agent link.
- No income promise, no rebate/commission percentage (pending BTCC written
  confirmation), no custody, no deposit/trade activation. Market status is
  watch/no-trade; Signal Bot stays paper/testnet-only.

## Secrets (secure entry only)

Set in the server environment (e.g. Vercel project env) through secure entry
Leonard controls. Never in chat, code, commits, or logs:

- `TELEGRAM_HANDLER_BOT_TOKEN` — from BotFather for @gem_crypto_desk_bot.
- `TELEGRAM_WEBHOOK_SECRET` — a long random value chosen at activation.

The webhook fails closed (503) until both are set, and rejects updates
without the matching `x-telegram-bot-api-secret-token` header (401).

## Activation checklist (after Leonard approval)

1. Merge + deploy this branch (separate approval).
2. Set both env values via secure entry; redeploy.
3. Register webhook (token/secret substituted from env, never pasted in chat):

   ```
   POST https://api.telegram.org/bot<TOKEN>/setWebhook
   { "url": "https://btcc-copy-manager.vercel.app/api/telegram/handler",
     "secret_token": "<TELEGRAM_WEBHOOK_SECRET>",
     "allowed_updates": ["message", "edited_message", "callback_query"] }
   ```

4. `setMyCommands` with `BOT_COMMANDS`; set BotFather description/about and
   profile photo (branded `profile-512.png`).
5. Bot admin permissions in GEM Crypto Desk, least privilege: delete
   messages, ban/restrict users, pin messages, post messages. Deny: add new
   admins, remain anonymous, change group info, invite via link.
6. Smoke test in group: `/start`, `/links`, paste a fake link (must be
   deleted), join with a test account (welcome + verify). Then announce.

## Kill switch

- Pause: `deleteWebhook` (bot stops receiving updates; group unaffected).
- Compromise: revoke token in BotFather, rotate `TELEGRAM_WEBHOOK_SECRET`,
  re-register. Never reuse a token that appeared in chat/logs.
