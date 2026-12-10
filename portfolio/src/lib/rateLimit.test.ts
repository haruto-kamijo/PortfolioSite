// src/lib/rateLimit.test.ts
import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { clientIp, createRateLimiter } from "./rateLimit";

/** 簡易レート制限。`npm test` で動かす */

test("max 回までは通し、超えたら断る。時間がたてばまた通す", () => {
    const isLimited = createRateLimiter(60_000, 3);
    assert.deepEqual([0, 1, 2, 3].map((t) => isLimited("a", t)), [false, false, false, true]);
    assert.equal(isLimited("b", 4), false);
    assert.equal(isLimited("a", 60_003), false);
});

test("countRejected: false なら断った分は数えず、古いものが期限切れになればすぐ通す", () => {
    const isLimited = createRateLimiter(1000, 2, { countRejected: false });
    assert.deepEqual([0, 100].map((t) => isLimited("all", t)), [false, false]);
    for (let t = 200; t < 1000; t += 100) assert.equal(isLimited("all", t), true, `t=${t}`);
    // 0 の分が期限切れになったので、1 回だけ通る
    assert.equal(isLimited("all", 1000), false);
    assert.equal(isLimited("all", 1050), true);
});

test("断っているあいだも送られ続けたら、断り続ける（断った分も数える）", () => {
    const isLimited = createRateLimiter(1000, 2);
    for (let t = 0; t < 5000; t += 100) {
        if (t >= 200) assert.equal(isLimited("a", t), true, `t=${t}`);
        else isLimited("a", t);
    }
});

test("clientIp: App Hosting の x-fah-client-ip を、偽れる x-forwarded-for より先に使う", () => {
    const req = (headers: Record<string, string>) => new Request("https://example.com/api/events", { headers });
    assert.equal(clientIp(req({ "x-fah-client-ip": "203.0.113.7", "x-forwarded-for": "198.51.100.1, 203.0.113.7" })), "203.0.113.7");
    // 手元（App Hosting の外）では x-forwarded-for の左端
    assert.equal(clientIp(req({ "x-forwarded-for": " 198.51.100.1 , 10.0.0.1" })), "198.51.100.1");
    assert.equal(clientIp(req({ "x-fah-client-ip": " ", "x-forwarded-for": "198.51.100.1" })), "198.51.100.1");
    assert.equal(clientIp(req({ "x-fah-client-ip": "2001:db8::1" })), "2001:db8::1");
    assert.equal(clientIp(req({ "x-fah-client-ip": "", "x-forwarded-for": "198.51.100.1" })), "198.51.100.1");
    // IP の形でない値は使わない
    assert.equal(clientIp(req({ "x-fah-client-ip": "203.0.113.7:443", "x-forwarded-for": "198.51.100.1" })), "198.51.100.1");
    assert.equal(clientIp(req({})), "unknown");
});

test("clientIp: 本番（K_SERVICE がある）で x-fah-client-ip が無いときは、左端を使い、警告を 1 回だけ出す", (t) => {
    const before = process.env.K_SERVICE;
    process.env.K_SERVICE = "portfolio";
    const warn = mock.method(console, "warn", () => {});
    t.after(() => {
        warn.mock.restore();
        if (before === undefined) delete process.env.K_SERVICE;
        else process.env.K_SERVICE = before;
    });
    const req = new Request("https://example.com/api/events", { headers: { "x-forwarded-for": "198.51.100.1" } });
    assert.equal(clientIp(req), "198.51.100.1");
    assert.equal(clientIp(req), "198.51.100.1");
    assert.equal(warn.mock.callCount(), 1);
});
