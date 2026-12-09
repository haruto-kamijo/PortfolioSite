// src/components/catalog/concepts/KissaOpenSign.tsx
"use client";

import React, { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";

/**
 * 喫茶 ほしづきの「いま開いているか」の札。日本の時刻で、10:00〜23:00・水曜定休として出す。
 * 札がうそをつかないよう、時刻はブラウザで読む。読むまで（サーバーで描いたとき）は営業時間だけを出す
 */

const OPEN = 10;
const CLOSE = 23;
const CLOSED_DAY = 3; // 水曜

type State = { kind: "open" } | { kind: "closed"; when: "later" | "tomorrow" | "dayAfter" } | { kind: "holiday" };

/** 日本の時刻での曜日（0 が日曜）と時 */
const tokyoNow = (now: Date) => {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Tokyo",
        weekday: "short",
        hour: "numeric",
        hourCycle: "h23",
    }).formatToParts(now);
    const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.find((p) => p.type === "weekday")?.value ?? "");
    const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
    return { weekday, hour };
};

export const kissaOpenState = (now: Date): State => {
    const { weekday, hour } = tokyoNow(now);
    if (weekday === CLOSED_DAY) return { kind: "holiday" };
    if (hour >= OPEN && hour < CLOSE) return { kind: "open" };
    if (hour < OPEN) return { kind: "closed", when: "later" };
    return {
        kind: "closed",
        when: (weekday + 1) % 7 === CLOSED_DAY ? "dayAfter" : "tomorrow",
    };
};

const label = (state: State | null, lang: Locale) => {
    const t = (ja: string, en: string) => (lang === "ja" ? ja : en);
    if (!state) return t("営業 10:00〜23:00", "Open 10:00–23:00");
    if (state.kind === "open") return t("ただいま営業中・23時まで", "Open now, until 11 p.m.");
    if (state.kind === "holiday") return t("きょうは定休日・あす10時から", "Closed today, open tomorrow from 10 a.m.");
    if (state.when === "later") return t("きょうは10時から", "Opens today at 10 a.m.");
    if (state.when === "tomorrow") return t("本日は閉店・あす10時から", "Closed for today, open tomorrow from 10 a.m.");
    return t("本日は閉店・あさって10時から", "Closed for today, open again the day after tomorrow at 10 a.m.");
};

export const KissaOpenSign = ({ lang, className = "" }: { lang: Locale; className?: string }) => {
    const [state, setState] = useState<State | null>(null);

    useEffect(() => {
        const update = () => setState(kissaOpenState(new Date()));
        update();
        const id = window.setInterval(update, 60_000);
        return () => window.clearInterval(id);
    }, []);

    const lit = state?.kind === "open";
    return (
        <p
            className={`inline-flex items-center gap-2 rounded-[3px] px-3 py-1.5 text-[13px] font-bold ${
                lit ? "bg-[#f3a64b] text-[#161b26]" : "border border-[#4a5164] text-[#ede3cf]"
            } ${className}`}
        >
            {/* 色だけに頼らないよう、灯っているときは丸を塗り、消えているときは輪にする */}
            <span aria-hidden="true" className={`h-2 w-2 rounded-full ${lit ? "bg-[#161b26]" : "border border-[#a39c8e]"}`} />
            {label(state, lang)}
        </p>
    );
};
