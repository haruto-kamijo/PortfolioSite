// src/lib/rateLimit.ts

import { isIP } from "node:net";
import type { NextRequest } from "next/server";

/** 覚えておくキーの数の上限 */
const MAX_KEYS = 5000;

/**
 * 簡易レート制限。
 * Cloud Run のインスタンスごとのメモリなので厳密ではないが、
 * 素朴な連投を止める速度制限としては十分。厳密な制御が必要になったら Firestore に移す。
 * windowMs のあいだに max 回を超えたら true を返す。
 *
 * 偽った IP を大量に送られても、メモリと掃除の手間が増え続けないようにしている。
 * 掃除は 1 秒に 1 回までにし、掃除しても MAX_KEYS を超えていたら全部忘れる（そのあいだ制限が緩むだけで済む）
 *
 * countRejected: 断った分も数えるか。送り手ごとの制限では数え（送り続けるあいだ断り続ける）、
 * 全員で分け合う全体の上限では数えない（断った分で枠が埋まり、普通の人まで長く断らないように）
 */
export const createRateLimiter = (windowMs: number, max: number, { countRejected = true } = {}) => {
    const recentHits = new Map<string, number[]>();
    let lastSweep = 0;

    return (key: string, now: number) => {
        const hits = (recentHits.get(key) ?? []).filter((t) => now - t < windowMs);
        if (!countRejected && hits.length >= max) {
            recentHits.set(key, hits);
            return true;
        }
        hits.push(now);
        // 判定には直近の max + 1 回があれば足りる。断った分も数え続けるので、それより古いものは捨てる
        if (hits.length > max + 1) hits.shift();
        recentHits.set(key, hits);

        // 際限なく増えないように、古いキーを掃除する
        if (recentHits.size > 500 && now - lastSweep >= 1000) {
            lastSweep = now;
            recentHits.forEach((times, k) => {
                if (times.every((t) => now - t >= windowMs)) recentHits.delete(k);
            });
            if (recentHits.size > MAX_KEYS) recentHits.clear();
        }

        return hits.length > max;
    };
};

/**
 * 送り手の IP。レート制限のキーに使う。
 *
 * 本番（App Hosting）では、App Hosting が付ける x-fah-client-ip を使う。x-forwarded-for の左端は、送り手が書いた値がそのまま残るので偽れる。
 * x-fah-client-ip は公式の文書に無いヘッダーで、次を前提にしている（2026-12 時点）。
 *  - Firebase のサポートが、これが送り手の IP だと案内している。送り手が自分で付けた値は App Hosting が上書きする（ほかの利用者の観察で、文書は無い）
 *  - Cloud Run の URL（*.run.app）に直接送ると、IAM で 403 になる。run.app を誰でも呼べる設定（allUsers に run.invoker）にすると、この前提は崩れる
 * x-fah-client-ip が無い・IP の形でないときは、x-forwarded-for の左端を使う（手元の next dev・next start のとき）。
 * 本番（Cloud Run の上。K_SERVICE がある）で無いときは、App Hosting が付けなくなったとみて、ログに 1 回だけ警告を出す
 */
let warnedMissingFahIp = false;

export const clientIp = (req: Pick<NextRequest, "headers">) => {
    const fah = req.headers.get("x-fah-client-ip")?.trim();
    if (fah && isIP(fah)) return fah;
    if (process.env.K_SERVICE && !warnedMissingFahIp) {
        warnedMissingFahIp = true;
        console.warn("[rateLimit] x-fah-client-ip が無いか IP の形でないため、偽れる x-forwarded-for の左端を使います");
    }
    return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
};
