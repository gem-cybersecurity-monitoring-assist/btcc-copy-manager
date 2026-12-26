import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ONBOARDING_STEPS, SUPPORT_FAQ, TERMS_VERSION, clampWizardIndex, onboardingProgress, parseOnboardingState, searchSupportFaq, shouldShowTermsBanner } from "../lib/desk-onboarding.ts";
import { searchDeskSections } from "../lib/desk-discovery.ts";

test("onboarding wizard steps are ordered, honest and local-only", () => {
  assert.equal(ONBOARDING_STEPS.length, 7);
  assert.equal(ONBOARDING_STEPS[0].id, "official-links");
  assert.match(ONBOARDING_STEPS.map((s) => s.body).join(" "), /only \$10/);
  assert.match(ONBOARDING_STEPS.map((s) => s.body).join(" "), /promises no income/);
  assert.equal(clampWizardIndex(-3), 0);
  assert.equal(clampWizardIndex(99), 6);
  assert.equal(clampWizardIndex(Number.NaN), 0);
  const none = onboardingProgress({});
  assert.equal(none.nextStepId, "official-links");
  const all = onboardingProgress(Object.fromEntries(ONBOARDING_STEPS.map((s) => [s.id, true])));
  assert.equal(all.pct, 100); assert.equal(all.nextStepId, null);
  assert.match(all.message, /unlocks nothing/);
  assert.deepEqual(parseOnboardingState('{"official-links":true,"bogus":true}'), { "official-links": true });
  assert.deepEqual(parseOnboardingState("not json"), {});
});

test("support FAQ answers cover security, custody, rebate and proof plainly", () => {
  assert.equal(SUPPORT_FAQ.length, 8);
  assert.ok(searchSupportFaq("rebate").some((f) => f.id === "rebate-source"));
  assert.ok(searchSupportFaq("DM first").some((f) => f.id === "dm-first"));
  assert.equal(searchSupportFaq("zzz-no-match").length, 0);
  assert.equal(searchSupportFaq("").length, 8);
  const text = SUPPORT_FAQ.map((f) => `${f.question} ${f.answer}`).join(" ");
  assert.match(text, /never ask for seed phrase/);
  assert.match(text, /No custody/);
  assert.match(text, /does not take support calls/);
});

test("terms version banner shows until dismissed for current version", () => {
  assert.equal(shouldShowTermsBanner(null), true);
  assert.equal(shouldShowTermsBanner("2020-01-01"), true);
  assert.equal(shouldShowTermsBanner(TERMS_VERSION), false);
});

test("desk page wires wizard, FAQ accordion, terms banner and discovery", () => {
  const desk = readFileSync(new URL("../src/components/gem-crypto-desk.tsx", import.meta.url), "utf8");
  for (const marker of ["onboarding-wizard", "support-faq", "terms-banner", "<details", "Dismiss for this version", "Previous step", "Next step"]) assert.ok(desk.includes(marker), marker);
  assert.ok(searchDeskSections("onboarding").some((s) => s.id === "onboarding"));
  assert.ok(searchDeskSections("faq").some((s) => s.id === "faq"));
});
