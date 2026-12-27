import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  BOT_COMMANDS,
  commandText,
  extractUrls,
  handleUpdate,
  isOfficialLink,
  isSecretSolicitation,
  parseCommand,
  senderIsGroupAdmin,
  type TelegramUpdate,
} from "../lib/telegram-handler.ts";

const group = { id: -1005982525024, type: "supergroup", title: "GEM Crypto Desk" };
const priv = { id: 42, type: "private" };
const user = { id: 7, first_name: "Ada", username: "ada" };

function msg(text: string, chat = priv, extra: Record<string, unknown> = {}): TelegramUpdate {
  return { update_id: 100, message: { message_id: 5, from: user, chat, text, ...extra } };
}

function sentText(update: TelegramUpdate): string {
  const action = handleUpdate(update).find((a) => a.method === "sendMessage");
  assert.ok(action && action.method === "sendMessage", "expected a sendMessage action");
  return String(action.params.text);
}

test("command list is exactly the 12 approved commands", () => {
  assert.deepEqual(
    BOT_COMMANDS.map((c) => c.command),
    ["start", "menu", "links", "verify", "guardian", "rebate", "agent", "support", "report", "rules", "market", "proof"],
  );
});

test("parseCommand handles @bot suffix, args, and rejects other bots/unknown", () => {
  assert.deepEqual(parseCommand("/links"), { command: "links", args: "" });
  assert.deepEqual(parseCommand("/links@gem_crypto_desk_bot https://x.example"), {
    command: "links",
    args: "https://x.example",
  });
  assert.equal(parseCommand("/links@other_bot"), null);
  assert.equal(parseCommand("/unknown"), null);
  assert.equal(parseCommand("hello"), null);
  assert.equal(parseCommand(undefined), null);
});

test("every command replies, carries guardrails, promises no income/percentage", () => {
  for (const { command } of BOT_COMMANDS) {
    const text = commandText(command, "", 100);
    assert.ok(text.length > 40, command);
    assert.doesNotMatch(text, /guaranteed (profit|income|return)s? (of|is|:)/i, command);
    assert.doesNotMatch(text, /\b\d+(\.\d+)?\s*%\s*(rebate|commission|cashback)/i, command);
  }
  assert.match(commandText("rebate", "", 1), /pending BTCC written confirmation/);
  assert.match(commandText("market", "", 1), /WATCH \/ NO-TRADE/);
  assert.match(commandText("market", "", 1), /paper\/testnet-only/);
  assert.match(commandText("proof", "", 1), /20 closed trades/);
  assert.match(commandText("guardian", "", 1), /\$10/);
  assert.match(commandText("support", "", 9), /SUP-9/);
  assert.match(commandText("report", "", 9), /IMP-9/);
});

test("/links returns exact official links with code 7PSOT6", () => {
  const text = sentText(msg("/links"));
  assert.match(text, /https:\/\/btcc-copy-manager\.vercel\.app\/desk/);
  assert.match(text, /https:\/\/partner\.btcc\.com\/us\/c\/7PSOT6/);
  assert.match(text, /https:\/\/partner\.btcc\.com\/us\/b\/7PSOT6/);
  assert.match(text, /https:\/\/t\.me\/gemcryptodeskannouncements/);
  assert.match(text, /https:\/\/t\.me\/\+0s4Z0wU0z6ZhYTlk/);
  assert.match(text, /Admins never DM first/);
});

test("link checker: official passes, lookalikes fail character-for-character", () => {
  assert.equal(isOfficialLink("https://partner.btcc.com/us/c/7PSOT6"), true);
  assert.equal(isOfficialLink("https://partner.btcc.com/us/b/7PSOT6"), true);
  assert.equal(isOfficialLink("https://btcc-copy-manager.vercel.app/desk"), true);
  assert.equal(isOfficialLink("https://t.me/gemcryptodeskannouncements"), true);
  assert.equal(isOfficialLink("https://t.me/+0s4Z0wU0z6ZhYTlk"), true);
  assert.equal(isOfficialLink("t.me/+0s4Z0wU0z6ZhYTlk"), true);
  assert.equal(isOfficialLink("t.me/gemcryptodeskannouncements"), true);
  assert.equal(isOfficialLink("btcc-copy-manager.vercel.app/desk"), true);
  assert.equal(isOfficialLink("partner.btcc.com/us/c/7PSOT6"), true);
  assert.equal(isOfficialLink("partner.btcc.com/us/b/7PSOT6"), true);
  assert.equal(isOfficialLink("https://t.me/+0s4Z0wU0z6ZhYTlX"), false);
  assert.equal(isOfficialLink("https://partner.btcc.com/us/c/FAKE99"), false);
  assert.equal(isOfficialLink("https://partner-btcc.com/us/c/7PSOT6"), false);
  assert.equal(isOfficialLink("https://partner.btcc.com.evil.example/us/c/7PSOT6"), false);
  assert.equal(isOfficialLink("https://btcc-copy-manager.vercel.app.evil.example/desk"), false);
  assert.equal(isOfficialLink("https://t.me/gemcryptodeskannouncement"), false);
  assert.equal(isOfficialLink("not a url"), false);
  assert.match(sentText(msg("/verify https://partner.btcc.com/us/c/7PSOT6")), /OFFICIAL ✓/);
  assert.match(sentText(msg("/verify https://scam.example/free")), /NOT OFFICIAL ✗/);
});

test("welcome fires for new human members, not bots", () => {
  const update: TelegramUpdate = {
    update_id: 101,
    message: {
      message_id: 6,
      chat: group,
      new_chat_members: [
        { id: 8, first_name: "Bola" },
        { id: 9, first_name: "SomeBot", is_bot: true },
      ],
    },
  };
  const actions = handleUpdate(update);
  assert.equal(actions.length, 1);
  const text = sentText(update);
  assert.match(text, /Welcome to GEM Crypto Desk, Bola/);
  assert.match(text, /Begin with \$10/);
  assert.match(text, /never DM first/);
});

test("anti-spam: non-whitelisted group link is deleted + warned", () => {
  const actions = handleUpdate(msg("join https://scam.example/pump now", group));
  assert.deepEqual(actions.map((a) => a.method), ["deleteMessage", "sendMessage"]);
  assert.match(sentText(msg("join https://scam.example/pump now", group)), /only official GEM links/);
});

test("anti-spam: official group link and plain chat pass untouched", () => {
  assert.deepEqual(handleUpdate(msg("official: https://partner.btcc.com/us/c/7PSOT6", group)), []);
  assert.deepEqual(handleUpdate(msg("good morning everyone", group)), []);
  // Invite push pack links, bare and full forms, must never be deleted.
  const invite =
    "Join https://t.me/+0s4Z0wU0z6ZhYTlk announcements t.me/gemcryptodeskannouncements " +
    "desk btcc-copy-manager.vercel.app/desk clients partner.btcc.com/us/c/7PSOT6 " +
    "agents partner.btcc.com/us/b/7PSOT6";
  assert.deepEqual(handleUpdate(msg(invite, group)), []);
});

test("anti-spam: group owner/admin exempt from link deletion, members are not", () => {
  const text = "partner update https://example.com/announcement";
  for (const extra of [
    { sender_status: "creator" },
    { sender_status: "administrator" },
    { sender_is_admin: true },
    { sender_chat: group },
    { from: { id: 7, first_name: "Ada", status: "administrator" } },
  ]) {
    assert.deepEqual(handleUpdate(msg(text, group, extra)), [], JSON.stringify(extra));
  }
  assert.equal(senderIsGroupAdmin({ message_id: 1, chat: group, sender_status: "member" }), false);
  assert.deepEqual(
    handleUpdate(msg(text, group, { sender_status: "member" })).map((a) => a.method),
    ["deleteMessage", "sendMessage"],
  );
  // Exemption is link-only: secret solicitation is still removed for admins.
  assert.deepEqual(
    handleUpdate(msg("send your seed phrase", group, { sender_status: "creator" })).map((a) => a.method),
    ["deleteMessage", "sendMessage"],
  );
});

test("anti-spam: secret solicitation deleted in group, warned in private", () => {
  assert.equal(isSecretSolicitation("send me your seed phrase to verify"), true);
  assert.equal(isSecretSolicitation("never share your seed phrase"), false);
  const groupActions = handleUpdate(msg("please send your private key", group));
  assert.deepEqual(groupActions.map((a) => a.method), ["deleteMessage", "sendMessage"]);
  const privateActions = handleUpdate(msg("please send your private key", priv));
  assert.deepEqual(privateActions.map((a) => a.method), ["sendMessage"]);
});

test("private chat pasted scam link gets NOT OFFICIAL warning, no delete", () => {
  const actions = handleUpdate(msg("is this real? https://scam.example", priv));
  assert.deepEqual(actions.map((a) => a.method), ["sendMessage"]);
  assert.match(sentText(msg("is this real? https://scam.example", priv)), /NOT OFFICIAL/);
});

test("extractUrls reads text and text_link entities", () => {
  const urls = extractUrls({
    message_id: 1,
    chat: group,
    text: "see https://scam.example/a, and t.me/fakechannel",
    entities: [{ type: "text_link", offset: 0, length: 3, url: "https://hidden.example" }],
  });
  assert.deepEqual([...urls].sort(), ["https://hidden.example", "https://scam.example/a", "t.me/fakechannel"]);
});

test("callback verify_ok confirms; menu callbacks route to commands", () => {
  const verify: TelegramUpdate = {
    update_id: 102,
    callback_query: { id: "q1", from: user, data: "verify_ok", message: { message_id: 7, chat: group } },
  };
  assert.deepEqual(handleUpdate(verify).map((a) => a.method), ["answerCallbackQuery", "sendMessage"]);
  assert.match(sentText(verify), /Verified ✓/);

  const links: TelegramUpdate = {
    update_id: 103,
    callback_query: { id: "q2", from: user, data: "links", message: { message_id: 7, chat: group } },
  };
  assert.match(sentText(links), /official links only/);
});

test("bot senders and empty updates produce no actions", () => {
  assert.deepEqual(handleUpdate({ update_id: 104 }), []);
  assert.deepEqual(
    handleUpdate(msg("https://scam.example", group, { from: { id: 1, is_bot: true } })),
    [],
  );
});

test("webhook route: env-only token/secret, fail-closed, no secret logging", () => {
  const route = readFileSync("src/app/api/telegram/handler/route.ts", "utf8");
  assert.match(route, /TELEGRAM_HANDLER_BOT_TOKEN/);
  assert.match(route, /TELEGRAM_WEBHOOK_SECRET/);
  assert.match(route, /x-telegram-bot-api-secret-token/);
  assert.match(route, /handler_not_configured/);
  assert.match(route, /timingSafeEqual/);
  assert.doesNotMatch(route, /console\.(log|error)\([^)]*(token|webhookSecret|update)/);
  const lib = readFileSync("lib/telegram-handler.ts", "utf8");
  assert.doesNotMatch(lib, /process\.env/);
  assert.doesNotMatch(lib + route, /\b\d{8,}:[A-Za-z0-9_-]{30,}\b/); // no bot-token literal
});
