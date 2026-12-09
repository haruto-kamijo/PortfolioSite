// src/components/catalog/concepts/Saas.tsx
import React from "react";
import { DemoForm, JumpButton, JumpNav } from "@/components/catalog/Interactive";
import { Part, textFor } from "@/components/catalog/Part";
import type { Locale } from "@/lib/i18n";
import type { ConceptView } from "./types";

/**
 * Tasklane（走る車線）。アスファルトの地に白線を引き、一人ひとりの仕事を自分の車線に置く。
 * 右端のゴールが期限で、札の位置が進み具合。黄は「今日動くもの」（今日が期限の仕事と、主な操作）だけに使う
 */

const SANS = 'system-ui, -apple-system, "Segoe UI", "Hiragino Sans", "Yu Gothic UI", "Noto Sans JP", sans-serif';

// 色の役（70:25:5）：アスファルト #2a2d33・白線 #f2f2ef・信号の黄 #f5c518。字の弱い灰（#c3c5c9・#9a9ea5）も、地の上で 4.5:1 を超える明るさにしている

const Frame: ConceptView["Frame"] = ({ children, className = "" }) => (
    <div className={`bg-[#2a2d33] text-[#f2f2ef] ${className}`} style={{ fontFamily: SANS }}>
        {children}
    </div>
);

/** 区切りの白線。車線の破線と同じ形にする */
const Dashes = ({ className = "" }: { className?: string }) => (
    <div aria-hidden className={`h-0.5 bg-[repeating-linear-gradient(90deg,#6b6f77_0_18px,transparent_18px_30px)] ${className}`} />
);

const Badge = ({ lang }: { lang: Locale }) => (
    <Part id="badge" as="span" className="inline-flex items-center gap-2 border border-[#f2f2ef]/40 px-3 py-1 text-[11px] font-bold">
        <span aria-hidden className="h-0 w-0 border-y-[5px] border-l-[8px] border-y-transparent border-l-[#f5c518]" />
        {textFor(lang)("新機能：遅れそうな車線を、前の日の朝に知らせます", "New: a morning heads-up for lanes running late")}
    </Part>
);

const CtaButton = ({ lang }: { lang: Locale }) => (
    <Part id="cta-button" as="span" className="inline-flex">
        <JumpButton
            target="pricing-table"
            className="rounded-md bg-[#f5c518] px-6 py-3 text-sm font-black text-[#2a2d33] transition-transform hover:translate-x-1"
        >
            {textFor(lang)("14日間 無料で試す →", "Try free for 14 days →")}
        </JumpButton>
    </Part>
);

const GlobalNav = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    return (
        <Part id="global-nav" as="header" className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
            <p className="text-lg font-black italic tracking-tight">Tasklane</p>
            <JumpNav
                items={[
                    { label: t("機能", "Features"), target: "feature-grid" },
                    { label: t("料金", "Pricing"), target: "pricing-table" },
                    { label: t("説明資料", "Business case"), target: "newsletter" },
                    { label: t("ログイン", "Log in") },
                ]}
                className="flex flex-wrap gap-4 text-xs"
                activeClassName="text-[#f2f2ef]"
                inactiveClassName="text-[#c3c5c9] hover:text-[#f2f2ef]"
            />
        </Part>
    );
};

/**
 * 製品の画面の代わりの絵。人ごとの車線に、仕事の札を進み具合の位置で置く。
 * left と translateX に同じ割合を使い、0% でも 100% でも札が車線からはみ出さないようにする
 */
const Lanes = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    const lanes = [
        {
            who: t("佐藤", "Sato"),
            task: t("見積書の作成", "Write the quote"),
            due: t("今日まで", "due today"),
            progress: 70,
            state: "today" as const,
        },
        {
            who: t("田中", "Tanaka"),
            task: t("新人研修の準備", "Plan onboarding"),
            due: t("金曜まで", "due Fri"),
            progress: 35,
            state: "moving" as const,
        },
        {
            who: t("鈴木", "Suzuki"),
            task: t("サイトの更新", "Update the site"),
            due: t("着", "arrived"),
            progress: 100,
            state: "done" as const,
        },
    ];
    const chip = {
        today: "bg-[#f5c518] text-[#2a2d33] font-bold",
        moving: "bg-[#f2f2ef] text-[#2a2d33] font-bold",
        done: "border border-[#9a9ea5] text-[#c3c5c9]",
    };
    return (
        <div className="mt-10">
            <ul className="border-y-2 border-[#f2f2ef]">
                {lanes.map((lane, i) => (
                    <li key={lane.who}>
                        {i > 0 && <Dashes />}
                        <div className="flex h-14 items-center">
                            <span className="w-16 shrink-0 pl-6 text-xs text-[#c3c5c9] sm:w-24">{lane.who}</span>
                            {/* 札の位置の基準は内側の箱。右の余白を外側に取り、100% の札も白線の内に収める */}
                            <div className="h-full flex-1 pr-6">
                                <div className="relative h-full">
                                    <span
                                        className={`absolute top-1/2 whitespace-nowrap rounded-l-sm rounded-r-2xl px-3 py-1.5 text-xs ${chip[lane.state]}`}
                                        style={{ left: `${lane.progress}%`, transform: `translate(-${lane.progress}%, -50%)` }}
                                    >
                                        {lane.state === "done" && "✓ "}
                                        {lane.task}
                                        <span className="font-normal"> · {lane.due}</span>
                                        <span className="sr-only">{t(`（進み ${lane.progress}%）`, ` (${lane.progress}% done)`)}</span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
            <p className="flex justify-end px-6 pt-1.5 text-[10px] font-bold tracking-[0.25em] text-[#9a9ea5]">
                {t("ゴール ＝ 期限 →", "GOAL = DUE DATE →")}
            </p>
        </div>
    );
};

const Hero = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    return (
        <Part id="hero" as="section" className="py-10 sm:py-14">
            <div className="px-6">
                <Badge lang={lang} />
                <p className="mt-5 max-w-xl text-3xl font-black leading-snug sm:text-4xl">
                    {t("一人ひとりの車線で、", "Everyone in their own lane,")}
                    <br />
                    {t("期限まで迷わず進む。", "straight to the deadline.")}
                </p>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-[#c3c5c9]">
                    {t(
                        "表計算のタスク表を取り込むと、人ごとの車線に並びます。誰がどこまで進んでいるかは、札の位置で分かります。",
                        "Import your task spreadsheet and each person gets a lane. How far along everyone is shows in where their card sits.",
                    )}
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                    <CtaButton lang={lang} />
                    <JumpButton
                        target="newsletter"
                        className="rounded-md border-2 border-[#f2f2ef] px-5 py-2.5 text-sm font-bold hover:bg-[#f2f2ef] hover:text-[#2a2d33]"
                    >
                        {t("上司への説明資料", "Business case for your manager")}
                    </JumpButton>
                </div>
            </div>
            <Lanes lang={lang} />
        </Part>
    );
};

/** 実績の数字は並べず、乗り換えの手間と値段を事実として並べる */
const Stats = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    const items = [
        { value: t("1回", "Once"), label: t("表計算の取り込み", "spreadsheet import") },
        { value: t("朝1通", "1 a day"), label: t("期限前の通知", "deadline digest") },
        { value: "¥500", label: t("1人あたり月額", "per user/month") },
    ];
    return (
        <Part id="stats" as="section" className="mx-6 grid grid-cols-3 border-y border-[#4a4e56]">
            {items.map((item, i) => (
                <div key={item.label} className={`px-2 py-4 ${i > 0 ? "border-l border-[#4a4e56] pl-4" : ""}`}>
                    <p className="text-xl font-black sm:text-2xl">{item.value}</p>
                    <p className="mt-1 text-[11px] leading-snug text-[#c3c5c9]">{item.label}</p>
                </div>
            ))}
        </Part>
    );
};

const FeatureGrid = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    const items = [
        {
            no: "01",
            title: t("今の表を、そのまま取り込む", "Bring your sheet as it is"),
            text: t(
                "担当・期限の列を選ぶだけ。表の作り直しはいりません。",
                "Just pick the owner and due-date columns. No need to rebuild the sheet.",
            ),
        },
        {
            no: "02",
            title: t("車線の位置で、遅れが分かる", "See delays by position"),
            text: t(
                "期限が近いのに手前にいる札は、表の行を読まなくても目に入ります。",
                "A card still near the start as its deadline nears stands out without reading rows.",
            ),
        },
        {
            no: "03",
            title: t("通知は朝に1通だけ", "One message, every morning"),
            text: t("期限の近い仕事を、担当の人にまとめて送ります。", "Near deadlines go to each owner in a single morning digest."),
        },
    ];
    return (
        <Part id="feature-grid" as="section" className="grid gap-8 px-6 py-12 sm:grid-cols-3 sm:gap-6">
            {items.map((item) => (
                <div key={item.no}>
                    <p className="text-xs font-black tracking-widest text-[#9a9ea5]">{item.no}</p>
                    <Dashes className="mt-2" />
                    <p className="mt-3 text-sm font-bold">{item.title}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#c3c5c9]">{item.text}</p>
                </div>
            ))}
        </Part>
    );
};

const PricingTable = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    const plans = [
        {
            name: t("お試し", "Trial"),
            price: "¥0",
            unit: t("14日間", "for 14 days"),
            items: [t("全機能", "Every feature"), t("カード登録なし", "No card needed")],
        },
        {
            name: "Team",
            price: "¥500",
            unit: t("人・月", "user/mo"),
            items: [t("5人から", "From 5 users"), t("表計算の取り込み", "Spreadsheet import"), t("朝の通知", "Morning digest")],
            featured: true,
        },
        { name: "Business", price: "¥900", unit: t("人・月", "user/mo"), items: [t("SSO", "SSO"), t("監査ログ", "Audit log")] },
    ];
    return (
        <Part id="pricing-table" as="section" className="grid gap-4 px-6 pb-12 sm:grid-cols-3">
            {plans.map((plan) => (
                <div
                    key={plan.name}
                    className={`rounded-md p-5 ${plan.featured ? "border-2 border-[#f5c518]" : "border border-[#4a4e56]"}`}
                >
                    <p className="flex items-center justify-between text-xs font-bold text-[#c3c5c9]">
                        {plan.name}
                        {plan.featured && (
                            <span className="bg-[#f5c518] px-2 py-0.5 text-[10px] font-black text-[#2a2d33]">
                                {t("おすすめ", "Recommended")}
                            </span>
                        )}
                    </p>
                    <p className="mt-3 text-2xl font-black">
                        {plan.price}
                        <span className="text-xs font-normal text-[#c3c5c9]"> / {plan.unit}</span>
                    </p>
                    <ul className="mt-4 space-y-1.5 text-xs text-[#dcdde0]">
                        {plan.items.map((item) => (
                            <li key={item}>— {item}</li>
                        ))}
                    </ul>
                </div>
            ))}
        </Part>
    );
};

const Testimonial = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    return (
        <Part id="testimonial" as="aside" className="mx-6 border-t-2 border-[#f2f2ef] pt-5">
            <p className="text-base font-bold leading-relaxed">
                {t(
                    "「上司には説明資料をそのまま渡して、翌週に許可が出ました。朝会で表を画面に映して探すことは、もうありません。」",
                    "“I handed my manager the business case as it was, and got the go-ahead the next week. We no longer hunt through a shared sheet at stand-up.”",
                )}
            </p>
            <p className="mt-3 text-[11px] text-[#c3c5c9]">{t("総務チームのリーダー（8人のチーム）", "Lead of an 8-person admin team")}</p>
        </Part>
    );
};

const Accordion = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    const items = [
        {
            q: t("今の表計算は、そのまま使えますか？", "Can we keep our current spreadsheet?"),
            a: t(
                "使えます。担当と期限の列を選べば、行がそのまま札になります。",
                "Yes. Pick the owner and due-date columns, and each row becomes a card.",
            ),
            open: true,
        },
        {
            q: t("合わなかったら、元に戻せますか？", "What if it doesn't work out?"),
            a: t(
                "いつでも表計算の形で書き出せます。お試しの14日間は料金がかかりません。",
                "You can export back to a spreadsheet at any time. The 14-day trial is free.",
            ),
        },
        {
            q: t("データはどこに保存されますか？", "Where is our data stored?"),
            a: t("東京のデータセンターに、暗号化して保存します。", "Encrypted, in a data center in Tokyo."),
        },
    ];
    // 開け閉めは details に任せる（JavaScript が無くても動く）
    return (
        <Part id="accordion" as="section" className="mx-6 my-12 border-t border-[#4a4e56]">
            {items.map((item) => (
                <details key={item.q} open={item.open} className="group border-b border-[#4a4e56] py-3">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold [&::-webkit-details-marker]:hidden">
                        {item.q}
                        <span aria-hidden className="text-[#c3c5c9] group-open:hidden">
                            +
                        </span>
                        <span aria-hidden className="hidden text-[#c3c5c9] group-open:inline">
                            −
                        </span>
                    </summary>
                    <p className="mt-2 text-xs leading-relaxed text-[#c3c5c9]">{item.a}</p>
                </details>
            ))}
        </Part>
    );
};

/** 上司に渡す説明資料を、メールで受け取る欄。費用・乗り換えの手間・やめるときの書き出しを1冊にまとめてある、という体 */
const Newsletter = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    return (
        <Part id="newsletter" as="section" className="mx-6 mb-10 rounded-md bg-[#f2f2ef] p-5 text-[#2a2d33]">
            <p className="text-sm font-black">{t("上司への説明資料（PDF・8ページ）", "Business case for your manager (PDF, 8 pages)")}</p>
            <p className="mt-1 text-xs leading-relaxed text-[#4a4e56]">
                {t(
                    "費用、乗り換えにかかる手間、やめるときの書き出し方を1冊に。社名を入れて、そのまま渡せます。",
                    "Cost, the effort of switching, and how to export if you stop, in one document. Add your company name and pass it on.",
                )}
            </p>
            <DemoForm
                className="mt-4 flex flex-wrap items-center gap-3"
                sentMessage={t("送りました（見本なので、どこにも送っていません）", "Sent (this is a sample, so nothing was sent)")}
                sentClassName="w-full text-xs font-bold text-[#2a2d33]"
            >
                <label htmlFor="saas-newsletter" className="sr-only">
                    {t("メールアドレス", "Email address")}
                </label>
                <input
                    id="saas-newsletter"
                    type="email"
                    required
                    placeholder="you@example.com"
                    className="min-w-[12rem] flex-1 rounded-md border-2 border-[#2a2d33] bg-white px-3 py-2 text-sm text-[#2a2d33] outline-none placeholder:text-[#6b6f77] focus:border-[#2a2d33] focus:ring-2 focus:ring-[#f5c518]"
                />
                <button type="submit" className="rounded-md bg-[#2a2d33] px-4 py-2.5 text-sm font-bold text-[#f2f2ef]">
                    {t("メールで受け取る", "Email it to me")}
                </button>
            </DemoForm>
        </Part>
    );
};

const Footer = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    const cols = [
        { title: t("製品", "Product"), items: [t("機能", "Features"), t("料金", "Pricing")] },
        { title: t("導入", "Getting started"), items: [t("説明資料", "Business case"), t("表計算からの移行", "Moving from spreadsheets")] },
        { title: t("サポート", "Support"), items: [t("ヘルプ", "Help"), t("お問い合わせ", "Contact")] },
    ];
    return (
        <Part id="footer" as="footer" className="border-t-2 border-[#f2f2ef] px-6 py-8">
            <div className="grid grid-cols-3 gap-4 text-xs">
                {cols.map((col) => (
                    <div key={col.title}>
                        <p className="font-bold">{col.title}</p>
                        <ul className="mt-2 space-y-1 text-[#c3c5c9]">
                            {col.items.map((item) => (
                                <li key={item}>{item}</li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
            <p className="mt-6 text-[10px] text-[#9a9ea5]">© Tasklane</p>
        </Part>
    );
};

const Page: ConceptView["Page"] = ({ lang }) => (
    <Frame>
        <GlobalNav lang={lang} />
        <Hero lang={lang} />
        <Stats lang={lang} />
        <FeatureGrid lang={lang} />
        <PricingTable lang={lang} />
        <Testimonial lang={lang} />
        <Accordion lang={lang} />
        <Newsletter lang={lang} />
        <Footer lang={lang} />
    </Frame>
);

export const saas: ConceptView = {
    Frame,
    Page,
    samples: {
        "global-nav": GlobalNav,
        hero: Hero,
        badge: ({ lang }) => (
            <div className="p-6">
                <Badge lang={lang} />
            </div>
        ),
        "cta-button": ({ lang }) => (
            <div className="p-6">
                <CtaButton lang={lang} />
            </div>
        ),
        stats: ({ lang }) => (
            <div className="py-6">
                <Stats lang={lang} />
            </div>
        ),
        "feature-grid": FeatureGrid,
        "pricing-table": ({ lang }) => (
            <div className="pt-6">
                <PricingTable lang={lang} />
            </div>
        ),
        testimonial: ({ lang }) => (
            <div className="py-6">
                <Testimonial lang={lang} />
            </div>
        ),
        accordion: Accordion,
        newsletter: ({ lang }) => (
            <div className="pt-6">
                <Newsletter lang={lang} />
            </div>
        ),
        footer: Footer,
    },
};
