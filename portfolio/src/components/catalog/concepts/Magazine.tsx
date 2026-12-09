// src/components/catalog/concepts/Magazine.tsx
import React from "react";
import { DemoForm, FilterItem, FilterScope, FilterTabs, JumpButton, JumpNav, NumberPager } from "@/components/catalog/Interactive";
import { Part, textFor } from "@/components/catalog/Part";
import type { Locale } from "@/lib/i18n";
import type { ConceptView } from "./types";

/**
 * THE GRID（切り貼りの ZINE）。わら半紙の地に、コピー機の黒で刷った紙片を貼る。
 * 見出しは明朝と太いゴシックの切り抜きを混ぜ、赤ペンは「読む時間」の丸と見出しの下線だけに使う
 */

// 色の役（70:25:5）：わら半紙 #ebe4d3・コピーの黒 #1a1a1a・赤ペン #b82816。赤は地の上で 4.5:1 を超える濃さにしている
const MINCHO = '"Hiragino Mincho ProN", "Yu Mincho", YuMincho, "Noto Serif JP", serif';
const HEAVY = '"Hiragino Sans", "Yu Gothic", "Noto Sans JP", system-ui, sans-serif';

const Frame: ConceptView["Frame"] = ({ children, className = "" }) => (
    <div className={`bg-[#ebe4d3] text-[#1a1a1a] ${className}`} style={{ fontFamily: HEAVY }}>
        {children}
    </div>
);

const Ticker = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    const items = [
        t("今夜 21 時から深夜ラジオ特番", "Late-night radio special tonight at 9 p.m."),
        t("新連載「路地裏の建築」スタート", "New series: Back-alley architecture"),
        t("読者アンケート受付中", "Reader survey now open"),
    ];
    // 同じ列を2回並べて半分だけ動かすと、切れ目なく流れ続ける
    const row = items.map((item) => (
        <span key={item} className="px-5">
            → {item}
        </span>
    ));
    return (
        // 動きを減らす設定では流さず、2回目の列を隠して横にスクロールして読めるようにする
        <Part id="ticker" className="overflow-hidden bg-[#1a1a1a] py-1.5 text-xs text-[#ebe4d3] motion-reduce:overflow-x-auto">
            <div className="flex w-max animate-marquee whitespace-nowrap motion-reduce:animate-none">
                {row}
                <span aria-hidden className="contents motion-reduce:hidden">
                    {row}
                </span>
            </div>
        </Part>
    );
};

const GlobalNav = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    // 見本のページには各部門のページが無いので、押すと選んだ見た目だけが変わる
    return (
        <Part
            id="global-nav"
            as="header"
            className="mx-4 flex flex-wrap items-end justify-between gap-2 border-b-[3px] border-[#1a1a1a] pb-2 pt-4"
        >
            <p className="text-2xl font-black tracking-tight">
                THE GRID
                <span className="ml-1.5 text-xs font-bold" style={{ fontFamily: MINCHO }}>
                    vol.48
                </span>
            </p>
            <JumpNav
                items={[
                    { label: t("ニュース", "News") },
                    { label: t("カルチャー", "Culture") },
                    { label: t("音楽", "Music") },
                    { label: t("街", "City") },
                ]}
                defaultIndex={1}
                className="flex flex-wrap text-xs"
                itemClassName="px-1.5 py-1"
                activeClassName="font-bold underline decoration-[#b82816] decoration-2 underline-offset-4"
                inactiveClassName="hover:underline"
            />
        </Part>
    );
};

const Breadcrumb = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    return (
        <Part id="breadcrumb" as="nav" className="px-4 pt-3 text-[11px]">
            <span className="underline">{t("ホーム", "Home")}</span>
            <span className="px-1.5">→</span>
            <span className="underline">{t("カルチャー", "Culture")}</span>
            <span className="px-1.5">→</span>
            <span className="font-bold">{t("特集", "Features")}</span>
        </Part>
    );
};

const Badge = ({ lang, kind = "breaking" }: { lang: Locale; kind?: "breaking" | "pr" }) => (
    <Part
        id="badge"
        as="span"
        className={`inline-block px-1.5 py-0.5 text-[10px] font-bold ${kind === "breaking" ? "bg-[#1a1a1a] text-[#ebe4d3]" : "border border-[#1a1a1a]"}`}
    >
        {kind === "breaking" ? textFor(lang)("速報", "Breaking") : textFor(lang)("広告 PR", "Ad · PR")}
    </Part>
);

const Tag = ({ label }: { label: string }) => (
    <Part id="tag" as="span" className="inline-block border-b border-dashed border-[#1a1a1a] text-[11px]" style={{ fontFamily: MINCHO }}>
        #{label}
    </Part>
);

const CtaButton = ({ lang }: { lang: Locale }) => (
    <Part id="cta-button" as="span" className="inline-flex">
        <JumpButton
            target="card"
            className="bg-[#1a1a1a] px-5 py-3 text-sm font-bold text-[#ebe4d3] shadow-[0_1px_2px_rgba(0,0,0,0.3)] hover:bg-[#333]"
        >
            {textFor(lang)("特集を読む →", "Read the story →")}
        </JumpButton>
    </Part>
);

/** 写真の代わりの絵。白黒コピーした写真のように、灰の地に網点を重ねる */
const Photo = ({ className = "" }: { className?: string }) => (
    <div className={`relative overflow-hidden bg-[#8f8a80] ${className}`}>
        <div
            className="absolute inset-0 opacity-60"
            style={{ backgroundImage: "radial-gradient(#1a1a1a 1.1px, transparent 1.3px)", backgroundSize: "5px 5px" }}
        />
        <div className="absolute bottom-0 left-[12%] h-3/5 w-1/4 bg-[#1a1a1a]/70" />
        <div className="absolute bottom-0 right-[18%] h-4/5 w-1/5 bg-[#1a1a1a]/50" />
    </div>
);

const Hero = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    return (
        <Part id="hero" as="section" className="px-4 py-6">
            <div className="flex flex-wrap items-center gap-2">
                <Badge lang={lang} />
                <Tag label={t("建築", "architecture")} />
                <Tag label={t("夜の街", "nightlife")} />
            </div>
            {/* 切り抜いた文字を貼ったような見出し。読み上げでは1つの見出しとして続けて読む */}
            <p className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-2 leading-tight">
                <span className="-rotate-2 bg-[#1a1a1a] px-2 py-0.5 text-3xl font-black text-[#ebe4d3] sm:text-4xl">
                    {t("眠らない", "THE ALLEYS")}
                </span>
                <span className="rotate-1 bg-white px-2 py-0.5 text-3xl font-black sm:text-4xl" style={{ fontFamily: MINCHO }}>
                    {t("路地の、", "that never")}
                </span>
                <span className="-rotate-1 border-b-4 border-[#b82816] bg-white px-2 text-3xl font-black sm:text-4xl">
                    {t("設計図。", "sleep.")}
                </span>
            </p>
            <div className="mt-5 grid gap-5 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] sm:items-end">
                <div className="relative">
                    <Photo className="aspect-[16/10] rotate-[0.6deg]" />
                    {/* 赤ペンの丸。通勤の数分で読めるかを、写真より先に目に入れる */}
                    <span
                        className="absolute -bottom-3 -right-2 rotate-[-8deg] rounded-full border-2 border-[#b82816] bg-[#ebe4d3] px-3 py-2 text-center text-sm font-black leading-tight text-[#b82816]"
                        style={{ fontFamily: MINCHO }}
                    >
                        {t("8分で", "8-min")}
                        <br />
                        {t("読めます", "read")}
                    </span>
                </div>
                <div>
                    <p className="text-sm leading-loose" style={{ fontFamily: MINCHO }}>
                        {t(
                            "高架下に生まれた24時間の商店街。誰が線を引いたのでもない街の、見えない設計を読み解く。書いたのは、その路地に10年住む編集部員。",
                            "A 24-hour arcade under the tracks. Reading the hidden plan of a street nobody designed, by an editor who has lived there for ten years.",
                        )}
                    </p>
                    <div className="mt-4">
                        <CtaButton lang={lang} />
                    </div>
                </div>
            </div>
        </Part>
    );
};

const Tabs = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    return (
        <Part id="tabs" as="nav" className="mx-4 mt-6 flex overflow-x-auto border-b-[3px] border-[#1a1a1a] text-xs">
            <FilterTabs
                items={[
                    { label: t("すべて", "All"), value: "all" },
                    { label: t("特集", "Features"), value: "features" },
                    { label: t("インタビュー", "Interviews"), value: "interviews" },
                    { label: t("コラム", "Columns"), value: "columns" },
                ]}
                itemClassName="whitespace-nowrap px-3 py-2"
                activeClassName="bg-[#1a1a1a] font-bold text-[#ebe4d3]"
                inactiveClassName="hover:bg-white/60"
            />
        </Part>
    );
};

/** カードの記事の種類。上のタブで絞り込む（FilterScope） */
const CARD_KINDS = ["interviews", "features", "columns"];

/**
 * 目次の1行のような記事のカード。写真を小さくして横に並べ、スクロールせずに見える見出しの数を増やす
 */
const Card = ({ lang, index }: { lang: Locale; index: number }) => {
    const t = textFor(lang);
    const items = [
        {
            page: 4,
            title: t("レコード店の店主が選ぶ、真夜中の10枚", "10 midnight records, picked by a shop owner"),
            tag: t("音楽", "music"),
            min: 6,
        },
        { page: 9, title: t("取り壊し前の銭湯で、最後の一番風呂", "The last first bath before demolition"), tag: t("街", "city"), min: 5 },
        {
            page: 14,
            title: t("自転車で巡る、看板建築の通り", "Cycling past the signboard buildings"),
            tag: t("建築", "architecture"),
            min: 4,
            pr: true,
        },
    ];
    const item = items[index % items.length];
    return (
        <Part
            id="card"
            as="article"
            className={`flex gap-3 border-b border-dashed border-[#1a1a1a] py-3 ${item.pr ? "bg-white/50 px-2" : ""}`}
        >
            <span className="w-10 shrink-0 pt-0.5 text-sm font-black">p.{item.page}</span>
            <div className="min-w-0 flex-1">
                <p className="text-sm font-bold leading-snug">{item.title}</p>
                <p className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                    {item.pr && <Badge lang={lang} kind="pr" />}
                    <Tag label={item.tag} />
                    <span>{t(`${item.min}分`, `${item.min} min`)}</span>
                </p>
            </div>
            <Photo className="h-14 w-20 shrink-0 grayscale" />
        </Part>
    );
};

const Pagination = ({ lang }: { lang: Locale }) => (
    <Part id="pagination" as="nav" className="flex justify-center px-4 py-8 text-xs">
        <NumberPager
            total={12}
            initial={2}
            prevLabel={textFor(lang)("前のページ", "Previous page")}
            nextLabel={textFor(lang)("次のページ", "Next page")}
            // 真ん中のページでは9つ並ぶので、狭いスマホ（360px）でも収まる大きさにする
            itemClassName="flex h-8 min-w-8 items-center justify-center px-1.5"
            activeClassName="rounded-full border-2 border-[#b82816] font-black"
            inactiveClassName="hover:underline aria-disabled:text-[#1a1a1a]/40 aria-disabled:hover:no-underline"
        />
    </Part>
);

const Newsletter = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    return (
        <Part id="newsletter" as="section" className="relative mx-4 mb-10 p-4">
            {/* 傾けるのは紙片（背景）だけ。字と入力欄はまっすぐに置き、読む・押すの邪魔をしない */}
            <div aria-hidden className="absolute inset-0 -rotate-[0.6deg] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.25)]" />
            <div className="relative">
                <p className="text-lg font-black" style={{ fontFamily: MINCHO }}>
                    {t("毎週金曜、街の話を。", "City stories, every Friday.")}
                </p>
                <p className="mt-1 text-[11px]">
                    {t("帰りの電車で読める分だけ、メールで届けます。", "Just enough for the ride home, by email.")}
                </p>
                <DemoForm
                    className="mt-3 flex flex-wrap items-end gap-2"
                    sentMessage={t(
                        "購読を受け付けました（見本なので、どこにも送っていません）",
                        "Subscribed (this is a sample, so nothing was sent)",
                    )}
                    sentClassName="mt-2 w-full text-[11px] font-bold"
                >
                    <input
                        type="email"
                        required
                        aria-label={t("メールアドレス", "Email address")}
                        placeholder="you@example.com"
                        className="min-w-[12rem] flex-1 border-0 border-b-2 border-[#1a1a1a] bg-transparent px-1 py-2 text-sm text-[#1a1a1a] outline-none placeholder:text-[#1a1a1a]/50 focus:border-[#b82816]"
                    />
                    <button type="submit" className="bg-[#1a1a1a] px-4 py-2.5 text-xs font-bold text-[#ebe4d3] hover:bg-[#333]">
                        {t("購読", "Subscribe")}
                    </button>
                </DemoForm>
            </div>
        </Part>
    );
};

const Footer = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    return (
        <Part id="footer" as="footer" className="bg-[#1a1a1a] px-4 py-6 text-[#ebe4d3]">
            <p className="text-3xl font-black tracking-tight">THE GRID</p>
            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
                {[t("編集部について", "About"), t("広告掲載", "Advertise"), t("プライバシー", "Privacy"), "RSS"].map((item) => (
                    <li key={item} className="underline">
                        {item}
                    </li>
                ))}
            </ul>
            <p className="mt-4 text-[10px] text-[#ebe4d3]/70">© THE GRID MAGAZINE</p>
        </Part>
    );
};

const Page: ConceptView["Page"] = ({ lang }) => (
    <Frame>
        <Ticker lang={lang} />
        {/* 広い画面でも、冊子を開いたくらいの幅に収める */}
        <div className="mx-auto max-w-4xl">
            <GlobalNav lang={lang} />
            <Breadcrumb lang={lang} />
            <Hero lang={lang} />
            <FilterScope>
                <Tabs lang={lang} />
                <div className="px-4 pt-1">
                    {[0, 1, 2].map((i) => (
                        <FilterItem key={i} value={CARD_KINDS[i]}>
                            <Card lang={lang} index={i} />
                        </FilterItem>
                    ))}
                </div>
            </FilterScope>
            <Pagination lang={lang} />
            <Newsletter lang={lang} />
        </div>
        <Footer lang={lang} />
    </Frame>
);

export const magazine: ConceptView = {
    Frame,
    Page,
    samples: {
        ticker: Ticker,
        "global-nav": GlobalNav,
        breadcrumb: ({ lang }) => (
            <div className="pb-4">
                <Breadcrumb lang={lang} />
            </div>
        ),
        hero: Hero,
        badge: ({ lang }) => (
            <div className="flex gap-2 p-6">
                <Badge lang={lang} />
                <Badge lang={lang} kind="pr" />
            </div>
        ),
        tag: ({ lang }) => (
            <div className="flex gap-3 p-6">
                <Tag label={textFor(lang)("建築", "architecture")} />
                <Tag label={textFor(lang)("夜の街", "nightlife")} />
            </div>
        ),
        "cta-button": ({ lang }) => (
            <div className="p-6">
                <CtaButton lang={lang} />
            </div>
        ),
        tabs: ({ lang }) => (
            <div className="pb-4">
                <Tabs lang={lang} />
            </div>
        ),
        card: ({ lang }) => (
            <div className="max-w-md p-6">
                <Card lang={lang} index={2} />
            </div>
        ),
        pagination: Pagination,
        newsletter: ({ lang }) => (
            <div className="pt-4">
                <Newsletter lang={lang} />
            </div>
        ),
        footer: Footer,
    },
};
