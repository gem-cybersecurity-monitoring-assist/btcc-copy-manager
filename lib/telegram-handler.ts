// GEM Crypto Desk Handler bot — pure update handling.
//
// Security model:
// - The bot token and webhook secret live only in server environment
//   variables (TELEGRAM_HANDLER_BOT_TOKEN / TELEGRAM_WEBHOOK_SECRET).
//   This module never reads, stores, or returns them.
// - No custody, no deposits, no trade activation, no income promise.
// - Rebate/commission percentages are never stated: BTCC has not yet
//   confirmed the exact rate for code 7PSOT6 in writing.
// - Paper/virtual results are never headlined as earnings.

export const HANDLER_BOT_USERNAME = "gem_crypto_desk_bot";
export const ROOT_CODE = "7PSOT6";
export const DESK_URL = "https://btcc-copy-manager.vercel.app/desk";
export const BTCC_USER_LINK = "https://partner.btcc.com/us/c/7PSOT6";
export const BTCC_AGENT_LINK = "https://partner.btcc.com/us/b/7PSOT6";
export const ANNOUNCEMENTS_URL = "https://t.me/gemcryptodeskannouncements";
export const GROUP_INVITE_URL = "https://t.me/+1exQ8QxP5hozNzgx";
export const HANDLER_BOT_URL = "https://t.me/gem_crypto_desk_bot";

export const OFFICIAL_LINKS = [
  { id: "desk", label: "GEM Crypto Desk (official page)", href: DESK_URL },
  { id: "announcements", label: "GEM Crypto Desk Announcements", href: ANNOUNCEMENTS_URL },
  { id: "group-invite", label: "GEM Crypto Desk group invite", href: GROUP_INVITE_URL },
  { id: "handler-bot", label: "GEM Crypto Desk Handler bot", href: HANDLER_BOT_URL },
  { id: "btcc-user", label: "BTCC user link — code 7PSOT6", href: BTCC_USER_LINK },
  { id: "btcc-agent", label: "BTCC agent link — code 7PSOT6", href: BTCC_AGENT_LINK },
] as const;

/** Exact command list for BotFather / setMyCommands. */
export const BOT_COMMANDS = [
  { command: "start", description: "Start here — welcome and route" },
  { command: "menu", description: "Show the Desk menu" },
  { command: "links", description: "Official links only (code 7PSOT6)" },
  { command: "verify", description: "Verify you are human / check a link" },
  { command: "guardian", description: "Guardian $10 test checklist" },
  { command: "rebate", description: "Rebate status (no invented amounts)" },
  { command: "agent", description: "Human promoter agent route" },
  { command: "support", description: "Support triage — never send secrets" },
  { command: "report", description: "Report an impersonator or scam" },
  { command: "rules", description: "House rules and security protocol" },
  { command: "market", description: "Market Economy status" },
  { command: "proof", description: "Proof gate and receipts status" },
] as const;

export type HandlerCommand = (typeof BOT_COMMANDS)[number]["command"];

export interface TelegramUser {
  id: number;
  is_bot?: boolean;
  first_name?: string;
  username?: string;
  /** Injected member status ("creator" | "administrator" | ...) when known. */
  status?: string;
  is_admin?: boolean;
}

export interface TelegramChat {
  id: number;
  type: string; // private | group | supergroup | channel
  title?: string;
  username?: string;
}

export interface TelegramMessageEntity {
  type: string;
  offset: number;
  length: number;
  url?: string;
}

export interface TelegramMessage {
  message_id: number;
  from?: TelegramUser;
  chat: TelegramChat;
  text?: string;
  caption?: string;
  entities?: TelegramMessageEntity[];
  caption_entities?: TelegramMessageEntity[];
  new_chat_members?: TelegramUser[];
  message_thread_id?: number;
  /** Anonymous-admin posts carry sender_chat === the group itself. */
  sender_chat?: TelegramChat;
  /** Injected by getChatMember enrichment when sender info is available. */
  sender_status?: string;
  sender_is_admin?: boolean;
  author_signature?: string;
}

export interface TelegramCallbackQuery {
  id: string;
  from: TelegramUser;
  message?: TelegramMessage;
  data?: string;
}

export interface TelegramUpdate {
  update_id: number;
  message?: TelegramMessage;
  edited_message?: TelegramMessage;
  callback_query?: TelegramCallbackQuery;
}

export type HandlerAction =
  | { method: "sendMessage"; params: Record<string, unknown> }
  | { method: "deleteMessage"; params: { chat_id: number; message_id: number } }
  | { method: "answerCallbackQuery"; params: { callback_query_id: string; text?: string } };

const NO_PROMISE =
  "No guaranteed profit and no income promise. Test and understand first; begin with $10 only.";
const NEVER_SECRETS =
  "Admins never DM first and never ask for a seed phrase, private key, password, or OTP.";

function inlineKeyboard(rows: { text: string; url?: string; callback_data?: string }[][]) {
  return { inline_keyboard: rows };
}

export const MAIN_MENU_KEYBOARD = inlineKeyboard([
  [
    { text: "Official Desk", url: DESK_URL },
    { text: "Official links", callback_data: "links" },
  ],
  [
    { text: "Guardian $10 check", callback_data: "guardian" },
    { text: "Market status", callback_data: "market" },
  ],
  [
    { text: "Proof gate", callback_data: "proof" },
    { text: "Rules", callback_data: "rules" },
  ],
  [
    { text: "Support", callback_data: "support" },
    { text: "Report impersonator", callback_data: "report" },
  ],
]);

export function officialLinksText(): string {
  return [
    "GEM Crypto Desk — official links only",
    "",
    `Desk: ${DESK_URL}`,
    `Announcements: ${ANNOUNCEMENTS_URL}`,
    `Group invite: ${GROUP_INVITE_URL}`,
    `BTCC clients (code ${ROOT_CODE}): ${BTCC_USER_LINK}`,
    `BTCC agents (code ${ROOT_CODE}): ${BTCC_AGENT_LINK}`,
    "",
    "Check any other link character-for-character against this list. " +
      "A link sent by DM is not official. " + NEVER_SECRETS,
    "Affiliate disclosure: GEM may earn commission when you register/trade " +
      "through these links. Exact commission/rebate terms are pending BTCC " +
      "written confirmation, so no percentage is promised here.",
  ].join("\n");
}

export function welcomeText(firstName?: string): string {
  const name = firstName?.trim() ? `, ${firstName.trim()}` : "";
  return [
    `Welcome to GEM Crypto Desk${name}.`,
    "",
    "A guided crypto desk by GEM Cybersecurity & Monitoring Assist.",
    "Mitigate risk of losing. Test and understand first. Begin with $10.",
    "",
    "Route: Start Here → Learn → Signals & Alerts → Guardian $10 check → " +
      "BTCC Clients / Agents → Rebate Receipts → Proof League.",
    "",
    NO_PROMISE,
    NEVER_SECRETS,
    "",
    "Tap Verify, then use /menu. Official links: /links",
  ].join("\n");
}

export function commandText(command: HandlerCommand, args: string, updateId: number): string {
  switch (command) {
    case "start":
      return welcomeText();
    case "menu":
      return [
        "GEM Crypto Desk — menu",
        "",
        "/links — official links only (code 7PSOT6)",
        "/guardian — $10 test checklist before any copy/trade",
        "/market — Market Economy status (watch / no-trade unless proven)",
        "/proof — proof gate and receipts status",
        "/rebate — rebate status, no invented amounts",
        "/agent — human promoter agent route",
        "/support — support triage (never send secrets)",
        "/report — report an impersonator or scam",
        "/rules — house rules and security protocol",
        "",
        NO_PROMISE,
      ].join("\n");
    case "links": {
      const candidate = args.trim();
      if (candidate) {
        return isOfficialLink(candidate)
          ? `OFFICIAL ✓\n${candidate}\nThis matches the GEM official list exactly.`
          : `NOT OFFICIAL ✗\n${candidate}\nThis does not match the GEM official list. Do not deposit or sign in through it.\n\n${officialLinksText()}`;
      }
      return officialLinksText();
    }
    case "verify": {
      const candidate = args.trim();
      if (candidate) return commandText("links", candidate, updateId);
      return [
        "GEM Crypto Desk — verification",
        "",
        "This is a human/member check only. It is not identity verification, " +
          "and GEM will never ask for ID documents, seed phrase, private key, " +
          "password, or OTP in Telegram.",
        "",
        "Tap “I am human” below, read Start Here, then use /menu.",
        "To check a link, send: /verify <link>",
      ].join("\n");
    }
    case "guardian":
      return [
        "Guardian — $10 test checklist",
        "",
        "1. Start with $10 total per trader/venue. No more.",
        "2. Trader scorecard checked: drawdown, leverage, follower PnL, consistency.",
        "3. Unknown risk = WATCH, never PASS.",
        "4. Copy-ongoing OFF. Auto Update OFF. One pair only.",
        "5. Take-profit / stop-loss set before activation.",
        "6. Scale only after 20 closed trades net positive after fees, " +
          "funding, and profit-share, plus review.",
        "",
        "The bot never deposits, activates copying, or confirms a trade for you. " +
          "Final confirmation is always yours.",
        NO_PROMISE,
      ].join("\n");
    case "rebate":
      return [
        "Rebate status",
        "",
        "A rebate is part of broker commission returned to the client instead " +
          "of GEM keeping it all. It is paid from commission after settlement, " +
          "not from a deposit promise.",
        "",
        "Exact commission/rebate percentage for code 7PSOT6 is still pending " +
          "BTCC written confirmation. Until then: no percentage, no amount, " +
          "and no payment date is promised.",
        "",
        "Receipts, when they exist, are source-first: BTCC settlement record → " +
          "GEM ledger → Rebate Receipts topic. No record = no receipt post.",
      ].join("\n");
    case "agent":
      return [
        "Agent route — human promoters",
        "",
        "Agents here are people, not AI bots. An agent shares their own link, " +
          "brings clients, and proves activity with receipts.",
        "",
        `BTCC agent link (root code ${ROOT_CODE}): ${BTCC_AGENT_LINK}`,
        `BTCC client link (root code ${ROOT_CODE}): ${BTCC_USER_LINK}`,
        "",
        "Child codes stay under the GEM root in the ledger. Exact commission/" +
          "rebate terms are pending BTCC written confirmation — no income " +
          "promise and no false-hope hook. Promote the $10 test, proof, and " +
          "security standard only.",
      ].join("\n");
    case "support":
      return [
        `Support triage — ticket SUP-${updateId}`,
        "",
        "Reply in the Support topic with: category (account / link / wallet / " +
          "trader / other), what happened, and a screenshot with secrets hidden.",
        "",
        NEVER_SECRETS,
        "If you already sent a secret anywhere, move funds to a new wallet and " +
          "rotate passwords/keys immediately, then tell Support.",
        "Escalation to Leonard is by email/text only. Admins do not take calls " +
          "for support and never DM first.",
      ].join("\n");
    case "report":
      return [
        `Impersonator report — ticket IMP-${updateId}`,
        "",
        "Reply with: the exact username, profile link, screenshot, and what " +
          "they asked you to do. Do not send them money, codes, or secrets.",
        "",
        NEVER_SECRETS,
        `Official announcements: ${ANNOUNCEMENTS_URL}`,
        `Official Desk: ${DESK_URL}`,
      ].join("\n");
    case "rules":
      return [
        "GEM Crypto Desk — house rules",
        "",
        "1. Official links only. No referral/link spam.",
        "2. Admins never DM first. Verify username spelling.",
        "3. Never share seed phrase, private key, password, or OTP.",
        "4. No guaranteed-profit claims. Paper/virtual is not earnings.",
        "5. $10 test first. Test and understand before scaling.",
        "6. Respect topics: Support questions in Support, proof in Proof League.",
        "",
        "Link spam and secret solicitation are removed. Impersonation = ban + report.",
      ].join("\n");
    case "market":
      return [
        "Market Economy — status",
        "",
        "Expert flow: economic situation → liquidity → liquidation risk → " +
          "chart insight → trade / watch / no-trade.",
        "",
        "Current bot status: WATCH / NO-TRADE for new real-money action. " +
          "The bot does not invent live figures; dated Market Economy notes " +
          "are posted in Signals & Alerts only from checked sources.",
        "",
        "Crypto Signal Bot is paper/testnet-only until Leonard separately " +
          "approves a live release.",
        NO_PROMISE,
      ].join("\n");
    case "proof":
      return [
        "Proof gate — status",
        "",
        "Proof means source records first: BTCC settlement, paper journal, " +
          "virtual mirror journal, GEM ledger, payout receipt. Wins and " +
          "losses are shown; nothing is invented.",
        "",
        "Gate: 20 closed trades net positive after fees, funding, and " +
          "profit-share, plus Leonard review. Until the gate is met, paper/" +
          "virtual is test money, not earnings, and is not headlined or promoted.",
        "",
        `Desk: ${DESK_URL}`,
      ].join("\n");
  }
}

/** Parse "/cmd@bot args" — returns null for non-commands / other bots. */
export function parseCommand(
  text: string | undefined,
): { command: HandlerCommand; args: string } | null {
  if (!text) return null;
  const match = /^\/([a-z_]+)(?:@([A-Za-z0-9_]+))?(?:\s+([\s\S]*))?$/.exec(text.trim());
  if (!match) return null;
  if (match[2] && match[2].toLowerCase() !== HANDLER_BOT_USERNAME) return null;
  const name = match[1] as HandlerCommand;
  if (!BOT_COMMANDS.some((c) => c.command === name)) return null;
  return { command: name, args: (match[3] ?? "").trim() };
}

const URL_PATTERN = /\b(?:https?:\/\/|www\.|t\.me\/)[^\s<>()\[\]{}"']+/gi;

/** Extract URLs from text/caption plus Telegram text_link entities. */
export function extractUrls(message: TelegramMessage): string[] {
  const urls = new Set<string>();
  for (const text of [message.text, message.caption]) {
    if (!text) continue;
    for (const found of text.match(URL_PATTERN) ?? []) {
      urls.add(found.replace(/[.,;:!?]+$/, ""));
    }
  }
  for (const entity of [...(message.entities ?? []), ...(message.caption_entities ?? [])]) {
    if (entity.type === "text_link" && entity.url) urls.add(entity.url);
  }
  return [...urls];
}

function normalizeUrl(raw: string): URL | null {
  try {
    const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    return new URL(withScheme);
  } catch {
    return null;
  }
}

/**
 * Official-link check, character-for-character on host + path.
 * Lookalike hosts, extra path segments, and credential-bearing URLs fail.
 */
export function isOfficialLink(raw: string): boolean {
  const url = normalizeUrl(raw.trim());
  if (!url || url.username || url.password) return false;
  const host = url.hostname.toLowerCase();
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (host === "btcc-copy-manager.vercel.app") {
    return path === "/desk" || path.startsWith("/desk/") || path === "/copy-center" || path.startsWith("/copy-center/");
  }
  if (host === "partner.btcc.com") {
    return path === `/us/c/${ROOT_CODE}` || path === `/us/b/${ROOT_CODE}`;
  }
  if (host === "t.me") {
    return path === "/gemcryptodeskannouncements" || path === "/+1exQ8QxP5hozNzgx" || path === `/${HANDLER_BOT_USERNAME}`;
  }
  return false;
}

const ADMIN_STATUSES = new Set(["creator", "administrator"]);

/**
 * True when sender info in the update shows group owner/admin.
 * Telegram updates do not normally carry member status; the webhook route /
 * polling responder enriches group link messages via getChatMember
 * (sender_status). Anonymous admins post with sender_chat === the group.
 */
export function senderIsGroupAdmin(message: TelegramMessage): boolean {
  if (message.sender_is_admin || message.from?.is_admin) return true;
  for (const status of [message.sender_status, message.from?.status]) {
    if (status && ADMIN_STATUSES.has(status.toLowerCase())) return true;
  }
  return message.sender_chat?.id !== undefined && message.sender_chat.id === message.chat.id;
}

const SECRET_SOLICITATION =
  /\b(send|share|give|enter|type|paste|confirm|verify with)\b[^.\n]{0,40}\b(seed phrase|mnemonic|private key|password|otp|one[- ]time code|recovery phrase)\b/i;

const SECRET_WARNING = /\b(never|do not|don't|dont|no one|nobody|admins? never)\b[^.\n]{0,30}\b(send|share|give|enter|type|paste|ask)/i;

export function isSecretSolicitation(text: string | undefined): boolean {
  if (!text || !SECRET_SOLICITATION.test(text)) return false;
  // Safety warnings ("never share your seed phrase") are not solicitation.
  return !SECRET_WARNING.test(text);
}

function send(chatId: number, text: string, extra: Record<string, unknown> = {}): HandlerAction {
  return {
    method: "sendMessage",
    params: { chat_id: chatId, text, disable_web_page_preview: true, ...extra },
  };
}

function keyboardFor(command: HandlerCommand): Record<string, unknown> {
  if (command === "start" || command === "menu") return { reply_markup: MAIN_MENU_KEYBOARD };
  if (command === "verify") {
    return {
      reply_markup: inlineKeyboard([
        [{ text: "I am human ✓", callback_data: "verify_ok" }],
        [{ text: "Official links", callback_data: "links" }],
      ]),
    };
  }
  if (command === "links" || command === "agent") {
    return {
      reply_markup: inlineKeyboard([
        [{ text: "Official Desk", url: DESK_URL }],
        [{ text: "BTCC clients — 7PSOT6", url: BTCC_USER_LINK }],
        [{ text: "BTCC agents — 7PSOT6", url: BTCC_AGENT_LINK }],
      ]),
    };
  }
  return {};
}

const CALLBACK_COMMANDS: Record<string, HandlerCommand> = {
  links: "links",
  guardian: "guardian",
  market: "market",
  proof: "proof",
  rules: "rules",
  support: "support",
  report: "report",
  menu: "menu",
};

/**
 * Pure update → Bot API actions. The webhook route executes the actions;
 * tests assert on them without any network or token.
 */
export function handleUpdate(update: TelegramUpdate): HandlerAction[] {
  const actions: HandlerAction[] = [];

  if (update.callback_query) {
    const query = update.callback_query;
    actions.push({ method: "answerCallbackQuery", params: { callback_query_id: query.id } });
    const chatId = query.message?.chat.id;
    if (chatId !== undefined) {
      if (query.data === "verify_ok") {
        actions.push(
          send(
            chatId,
            "Verified ✓ Welcome to GEM Crypto Desk.\n\nRead Start Here, then use /menu. " +
              "Official links only: /links\n" + NEVER_SECRETS,
            { reply_markup: MAIN_MENU_KEYBOARD },
          ),
        );
      } else {
        const command = query.data ? CALLBACK_COMMANDS[query.data] : undefined;
        if (command) {
          actions.push(send(chatId, commandText(command, "", update.update_id), keyboardFor(command)));
        }
      }
    }
    return actions;
  }

  const message = update.message ?? update.edited_message;
  if (!message) return actions;
  const chatId = message.chat.id;
  const isGroup = message.chat.type === "group" || message.chat.type === "supergroup";
  const thread = message.message_thread_id ? { message_thread_id: message.message_thread_id } : {};

  // Welcome new members (skip bots, including ourselves).
  const newMembers = (message.new_chat_members ?? []).filter((m) => !m.is_bot);
  if (newMembers.length > 0) {
    for (const member of newMembers) {
      actions.push(
        send(chatId, welcomeText(member.first_name), {
          ...thread,
          reply_markup: inlineKeyboard([
            [{ text: "Verify — I am human", callback_data: "verify_ok" }],
            [{ text: "Official Desk", url: DESK_URL }],
            [{ text: "Official links", callback_data: "links" }],
          ]),
        }),
      );
    }
    return actions;
  }

  const text = message.text ?? message.caption;
  const parsed = parseCommand(message.text);
  if (parsed) {
    actions.push(
      send(chatId, commandText(parsed.command, parsed.args, update.update_id), {
        ...thread,
        ...keyboardFor(parsed.command),
      }),
    );
    return actions;
  }

  // Anti-spam (basic): secret solicitation and non-whitelisted links.
  // In groups the offending message is deleted; in private chat we only warn.
  if (message.from?.is_bot) return actions;

  if (isSecretSolicitation(text)) {
    if (isGroup) {
      actions.push({ method: "deleteMessage", params: { chat_id: chatId, message_id: message.message_id } });
    }
    actions.push(
      send(
        chatId,
        "⚠️ Removed/warned: GEM never asks for a seed phrase, private key, " +
          "password, or OTP. Anyone asking is a scammer. Report with /report.",
        thread,
      ),
    );
    return actions;
  }

  const badUrls = extractUrls(message).filter((url) => !isOfficialLink(url));
  // Group owner/admins are exempt from link deletion (secret solicitation
  // above is still removed for everyone).
  if (badUrls.length > 0 && isGroup && senderIsGroupAdmin(message)) return actions;
  if (badUrls.length > 0) {
    if (isGroup) {
      actions.push({ method: "deleteMessage", params: { chat_id: chatId, message_id: message.message_id } });
      actions.push(
        send(
          chatId,
          "⚠️ Link removed: only official GEM links are allowed here. " +
            "Use /links for the exact official list (code 7PSOT6). " +
            "Admins never DM first.",
          thread,
        ),
      );
    } else if (message.chat.type === "private") {
      actions.push(
        send(
          chatId,
          "NOT OFFICIAL ✗ That link does not match the GEM official list. " +
            "Do not deposit or sign in through it.\n\n" + officialLinksText(),
        ),
      );
    }
    return actions;
  }

  return actions;
}
