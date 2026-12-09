// src/components/catalog/concepts/Kissa.tsx
import React from "react";
import { DemoForm, JumpButton, JumpNav } from "@/components/catalog/Interactive";
import { Part, textFor } from "@/components/catalog/Part";
import type { Locale } from "@/lib/i18n";
import { KissaOpenSign } from "./KissaOpenSign";
import type { ConceptView } from "./types";

/**
 * 喫茶 ほしづき。コンセプトは「夜だけ灯る看板」（lib/catalog/concepts.ts の direction）。
 * 暗い通りでそこだけ灯りがついている店として、夜の藍の地（約 70%）・生成りの字（約 25%）・灯りの橙（約 5%）で組む。
 * 橙は「灯っている」ものだけに使う：看板の縁、営業中の札、季節の印。字の色には使わない。
 * ナビとボタンはページの中の該当する場所へ動き、予約のフォームは入力できる（送信してもどこにも送らない）
 */

const MINCHO = '"Hiragino Mincho ProN", "Yu Mincho", YuMincho, "Noto Serif JP", "Times New Roman", serif';
const GOTHIC = '"Hiragino Sans", "Yu Gothic", YuGothic, "Noto Sans JP", system-ui, sans-serif';

const Frame: ConceptView["Frame"] = ({ children, className = "" }) => (
    <div className={`bg-[#161b26] text-[#ede3cf] ${className}`} style={{ fontFamily: GOTHIC }}>
        {children}
    </div>
);

/** 見出しの小さなラベル */
const Label = ({ children }: { children: React.ReactNode }) => <p className="text-[11px] tracking-[0.2em] text-[#a39c8e]">{children}</p>;

/** 写真の代わりの絵。夜の店内や窓を、暗い地に灯りのにじみで描く */
const Photo = ({ className = "", tone = 0 }: { className?: string; tone?: number }) => {
    const glows = ["left-[22%] top-[30%]", "right-[18%] top-[24%]", "left-[45%] top-[50%]", "right-[30%] top-[60%]"];
    return (
        <div className={`relative overflow-hidden bg-gradient-to-b from-[#232a3a] to-[#11151e] ${className}`}>
            <div
                className={`absolute h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f3a64b]/60 blur-2xl ${glows[tone % glows.length]}`}
            />
            <div className={`absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ffe3b8] ${glows[tone % glows.length]}`} />
        </div>
    );
};

/** 縦の看板。縁だけが灯る */
const Sign = ({ lang }: { lang: Locale }) => (
    <div className="flex flex-col items-center">
        <div aria-hidden="true" className="h-6 w-0.5 bg-[#4a5164]" />
        <div className="flex h-64 w-24 items-center justify-center rounded border-2 border-[#f3a64b] bg-[#241f1a] shadow-[0_0_46px_rgba(243,166,75,0.38),inset_0_0_22px_rgba(243,166,75,0.18)] sm:h-72 sm:w-28">
            {lang === "ja" ? (
                <p
                    className="text-3xl font-black tracking-[0.18em] text-[#ffe3b8] [writing-mode:vertical-rl] sm:text-4xl"
                    style={{ fontFamily: MINCHO }}
                >
                    喫茶ほしづき
                </p>
            ) : (
                // 英語を縦にすると文字が横倒しになるので、英語は短い名前を横に積む
                <p className="text-center text-xl font-black leading-tight tracking-[0.1em] text-[#ffe3b8]" style={{ fontFamily: MINCHO }}>
                    HOSHI
                    <br />
                    ZUKI
                </p>
            )}
        </div>
        <p className="mt-2 text-[10px] tracking-[0.3em] text-[#8d8679]">SINCE 1987</p>
    </div>
);

const Badge = ({ lang }: { lang: Locale }) => (
    <Part id="badge" as="span" className="inline-block border border-[#f3a64b] px-1.5 text-[11px] leading-5 text-[#ede3cf]">
        {textFor(lang)("秋だけ", "Autumn")}
    </Part>
);

const CtaButton = ({ lang }: { lang: Locale }) => (
    <Part id="cta-button" as="span" className="inline-flex">
        <JumpButton
            target="footer"
            className="whitespace-nowrap rounded-[3px] border border-[#ede3cf]/70 px-5 py-3 text-sm tracking-[0.15em] text-[#ede3cf] hover:border-[#f3a64b] hover:text-[#ffe3b8]"
        >
            {textFor(lang)("道順を見る →", "Get directions →")}
        </JumpButton>
    </Part>
);

const GlobalNav = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    return (
        <Part id="global-nav" as="header" className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2c3343] px-6 py-4">
            <p className="text-sm tracking-[0.3em]" style={{ fontFamily: MINCHO }}>
                {t("喫茶 ほしづき", "Kissa Hoshizuki")}
            </p>
            <JumpNav
                items={[
                    { label: t("お品書き", "Menu"), target: "menu-list" },
                    { label: t("店内", "Inside"), target: "gallery" },
                    { label: t("お知らせ", "News"), target: "card" },
                    { label: t("場所", "Access"), target: "footer" },
                ]}
                className="flex gap-5 text-xs tracking-[0.2em]"
                itemClassName="border-b pb-1"
                activeClassName="border-[#f3a64b] text-[#ffe3b8]"
                inactiveClassName="border-transparent text-[#c9c0ae] hover:text-[#ffe3b8]"
            />
        </Part>
    );
};

const Hero = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    return (
        <Part id="hero" as="section" className="px-6 pb-8 pt-10">
            {/* 広い画面でも、札・見出し・看板・営業時間が一目で見渡せる幅にまとめる */}
            <div className="max-w-3xl">
                <KissaOpenSign lang={lang} />
                <div className="mt-5 flex items-start justify-between gap-6 sm:gap-12">
                    <div className="min-w-0 flex-1 space-y-5 pt-2">
                        <p className="text-3xl font-black leading-snug sm:text-5xl sm:leading-snug" style={{ fontFamily: MINCHO }}>
                            {t("夜十一時まで、", "We keep the light on")}
                            <br />
                            {t("灯りをともして", "until eleven")}
                            <br />
                            {t("います。", "every night.")}
                        </p>
                        <p className="max-w-sm text-sm leading-relaxed text-[#c9c0ae]">
                            {t(
                                "仕事帰りの一杯に。自家焙煎の珈琲と、季節の菓子があります。おひとりでも、どうぞ。",
                                "For a cup on the way home: house-roasted coffee and seasonal sweets. Come by on your own any time.",
                            )}
                        </p>
                    </div>
                    <Sign lang={lang} />
                </div>

                <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-3 border-y border-[#2c3343] py-5">
                    <div>
                        <dt>
                            <Label>{t("営業時間", "Hours")}</Label>
                        </dt>
                        <dd className="mt-1 text-xl tabular-nums sm:text-2xl">10:00 – 23:00</dd>
                        <dd className="mt-0.5 text-xs text-[#a39c8e]">{t("ラストオーダー 22:30", "Last order 22:30")}</dd>
                    </div>
                    <div>
                        <dt>
                            <Label>{t("定休日", "Closed")}</Label>
                        </dt>
                        <dd className="mt-1 text-xl sm:text-2xl">{t("水曜日", "Wednesdays")}</dd>
                        <dd className="mt-0.5 text-xs text-[#a39c8e]">{t("祝日でも、水曜はお休みです", "Closed on Wednesdays, holidays included")}</dd>
                    </div>
                </dl>
                <div className="mt-6">
                    <CtaButton lang={lang} />
                </div>
            </div>
        </Part>
    );
};

const MenuList = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    const items = [
        { name: t("ほしづきブレンド", "Hoshizuki blend"), price: "¥600" },
        { name: t("浅煎り 本日の豆", "Light roast of the day"), price: "¥650" },
        {
            name: t("栗のブレンド", "Chestnut blend"),
            price: "¥680",
            seasonal: true,
        },
        { name: t("黒糖のプリン", "Brown-sugar pudding"), price: "¥520" },
    ];
    return (
        <Part id="menu-list" as="section" className="px-6 py-8">
            <Label>{t("お品書き", "MENU")}</Label>
            <ul className="mt-4 max-w-lg space-y-3 text-[15px]">
                {items.map((item) => (
                    <li key={item.name} className="flex items-baseline gap-2">
                        <span>{item.name}</span>
                        {item.seasonal && <Badge lang={lang} />}
                        <span aria-hidden="true" className="flex-1 border-b border-dotted border-[#4a5164]" />
                        <span className="tabular-nums">{item.price}</span>
                    </li>
                ))}
            </ul>
        </Part>
    );
};

const FeatureGrid = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    const items = [
        {
            title: t("自家焙煎", "House-roasted"),
            text: t("毎朝、その日の分だけを小さな釜で煎ります。", "Roasted in a small batch each morning."),
        },
        {
            title: t("季節の菓子", "Seasonal sweets"),
            text: t("近所の和菓子屋と、季節ごとに考えています。", "Created each season with a local confectioner."),
        },
        {
            title: t("夜更けまで", "Open late"),
            text: t("仕事帰りにも寄れるよう、夜まで開けています。", "Open into the night for the trip home."),
        },
    ];
    return (
        <Part id="feature-grid" as="section" className="grid gap-6 border-y border-[#2c3343] px-6 py-8 sm:grid-cols-3">
            {items.map((item) => (
                <div key={item.title}>
                    <p className="text-base" style={{ fontFamily: MINCHO }}>
                        {item.title}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#c9c0ae]">{item.text}</p>
                </div>
            ))}
        </Part>
    );
};

const Gallery = () => (
    <Part id="gallery" className="grid grid-cols-3 grid-rows-2 gap-2 px-6 py-8">
        <Photo className="col-span-2 row-span-2 min-h-40" tone={0} />
        <Photo className="min-h-20" tone={1} />
        <Photo className="min-h-20" tone={2} />
    </Part>
);

const Card = ({ lang, index }: { lang: Locale; index: number }) => {
    const t = textFor(lang);
    const items = [
        {
            date: "2026.10.01",
            title: t("秋のブレンドを始めました", "Our autumn blend is here"),
        },
        {
            date: "2026.09.12",
            title: t("十月の定休日のお知らせ", "Closed days in October"),
        },
        {
            date: "2026.08.30",
            title: t("夜の部の時間が変わります", "New evening hours"),
        },
    ];
    const item = items[index % items.length];
    return (
        <Part id="card" as="article" className="border border-[#2c3343] bg-[#1b2130]">
            <Photo className="aspect-[3/2]" tone={index + 1} />
            <div className="p-4">
                <p className="text-[11px] tabular-nums tracking-[0.15em] text-[#a39c8e]">{item.date}</p>
                <p className="mt-1 text-sm">{item.title}</p>
            </div>
        </Part>
    );
};

const Testimonial = ({ lang }: { lang: Locale }) => (
    <Part id="testimonial" as="aside" className="mx-6 my-8 px-1">
        <p className="text-base leading-loose" style={{ fontFamily: MINCHO }}>
            {textFor(lang)(
                "「残業のあと、看板の灯りが見えるとほっとします。」",
                "“After working late, seeing the sign still lit is a relief.”",
            )}
        </p>
        <p className="mt-2 text-[11px] tracking-widest text-[#a39c8e]">{textFor(lang)("― 近所にお住まいのお客様", "— A neighbour")}</p>
    </Part>
);

const Form = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    const label = "text-[11px] tracking-[0.2em] text-[#a39c8e]";
    const input = "mt-1 w-full border-b border-[#4a5164] bg-transparent pb-1 text-sm text-[#ede3cf] outline-none focus:border-[#f3a64b]";
    return (
        <Part id="form" as="section" className="px-6 py-8">
            <Label>{t("4名からのご予約", "Reservations for 4 or more")}</Label>
            <p className="mt-2 text-xs leading-relaxed text-[#c9c0ae]">
                {t("3名までは、予約なしでそのままどうぞ。", "Groups of up to 3 can just walk in.")}
            </p>
            <DemoForm
                className="mt-5 max-w-sm space-y-4"
                sentMessage={t(
                    "ご予約を承りました（見本なので、どこにも送っていません）",
                    "Reservation received (this is a sample, so nothing was sent)",
                )}
                sentClassName="text-xs tracking-wider text-[#ffe3b8]"
            >
                <div>
                    <label htmlFor="kissa-name" className={label}>
                        {t("お名前", "Name")}
                    </label>
                    <input id="kissa-name" required defaultValue={t("星野 月子", "Tsukiko Hoshino")} className={input} />
                </div>
                <div>
                    <label htmlFor="kissa-date" className={label}>
                        {t("日にち", "Date")}
                    </label>
                    <input id="kissa-date" type="date" required defaultValue="2026-11-03" className={`${input} [color-scheme:dark]`} />
                </div>
                <div>
                    <label htmlFor="kissa-guests" className={label}>
                        {t("人数", "Guests")}
                    </label>
                    <select id="kissa-guests" defaultValue="4" className={`${input} cursor-pointer [color-scheme:dark]`}>
                        {[4, 5, 6].map((n) => (
                            <option key={n} value={n}>
                                {t(`${n}名`, `${n} people`)}
                            </option>
                        ))}
                    </select>
                </div>
                <p className="pt-2">
                    <button
                        type="submit"
                        className="rounded-[3px] border border-[#ede3cf]/70 px-8 py-2 text-xs tracking-[0.3em] hover:border-[#f3a64b] hover:text-[#ffe3b8]"
                    >
                        {t("送信する", "Send")}
                    </button>
                </p>
            </DemoForm>
        </Part>
    );
};

const Footer = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    return (
        <Part id="footer" as="footer" className="border-t border-[#2c3343] bg-[#11151e] px-6 py-8 text-[#c9c0ae]">
            <Label>{t("場所", "ACCESS")}</Label>
            <p className="mt-2 text-sm leading-relaxed text-[#ede3cf]">
                {t("星見町 2-14（駅から歩いて 4 分）", "2-14 Hoshimi-cho (4 min walk from the station)")}
            </p>
            <p className="mt-1 text-xs leading-relaxed">
                {t("通りの角、灯りのついた縦の看板が目印です。", "Look for the lit vertical sign on the corner.")}
            </p>
            <p className="mt-4 text-xs tabular-nums leading-relaxed">
                {t(
                    "10:00〜23:00（L.O. 22:30）・水曜定休　TEL 0258-00-0000",
                    "10:00–23:00 (last order 22:30), closed Wednesdays · TEL 0258-00-0000",
                )}
            </p>
            <p className="mt-6 text-[10px] tracking-widest text-[#8d8679]">© Kissa Hoshizuki</p>
        </Part>
    );
};

const Page: ConceptView["Page"] = ({ lang }) => (
    <Frame>
        <GlobalNav lang={lang} />
        <Hero lang={lang} />
        <MenuList lang={lang} />
        <Gallery />
        <FeatureGrid lang={lang} />
        <section className="px-6 py-8">
            <Label>{textFor(lang)("お知らせ", "NEWS")}</Label>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {[0, 1, 2].map((i) => (
                    <Card key={i} lang={lang} index={i} />
                ))}
            </div>
        </section>
        <Testimonial lang={lang} />
        <Form lang={lang} />
        <Footer lang={lang} />
    </Frame>
);

export const kissa: ConceptView = {
    Frame,
    Page,
    samples: {
        "global-nav": GlobalNav,
        hero: Hero,
        "cta-button": ({ lang }) => (
            <div className="p-6">
                <CtaButton lang={lang} />
            </div>
        ),
        badge: ({ lang }) => (
            <div className="p-6">
                <Badge lang={lang} />
            </div>
        ),
        "menu-list": MenuList,
        gallery: Gallery,
        "feature-grid": FeatureGrid,
        card: ({ lang }) => (
            <div className="max-w-xs p-6">
                <Card lang={lang} index={0} />
            </div>
        ),
        testimonial: Testimonial,
        form: Form,
        footer: Footer,
    },
};
