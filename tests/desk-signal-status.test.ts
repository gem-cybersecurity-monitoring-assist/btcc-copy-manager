import test from "node:test"; import assert from "node:assert/strict"; import { signalBotStatus } from "../lib/desk-signal-status.ts";
test("signal bot honest status",()=>{assert.equal(signalBotStatus.liveTrading,false);assert.match(signalBotStatus.version,/unverified/);assert.match(signalBotStatus.mode,/paper/);});
