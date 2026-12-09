// src/components/catalog/concepts/Studio.tsx
import React from "react";
import { CounterPager, DemoForm, FilterItem, FilterScope, FilterTabs, JumpButton, JumpNav } from "@/components/catalog/Interactive";
import { Part, textFor } from "@/components/catalog/Part";
import type { Locale } from "@/lib/i18n";
import type { ConceptView } from "./types";

/**
 * Studio Kasumi（朝もや）。霧の白の地に、鈍色の細い明朝。写真は上の方ほど霧に溶けるように淡くし、
 * 朝日の橙は「日の光」（写真の中の光）だけに使う。選んでいるタブは、鈍色の下線と太字で示す
 */

// 色の役（70:25:5）：霧の白 #e6ebee・鈍色 #3d4752・朝日の橙 #e3a477。弱い字の色 #4b5560 も、地の上で 4.5:1 を超える
const MINCHO = '"Hiragino Mincho ProN", "Yu Mincho", YuMincho, "Noto Serif JP", serif';
const SANS = '"Hiragino Sans", "Yu Gothic", "Noto Sans JP", system-ui, sans-serif';

const Frame: ConceptView["Frame"] = ({ children, className = "" }) => (
    <div className={`bg-[#e6ebee] text-[#3d4752] ${className}`} style={{ fontFamily: SANS }}>
        {children}
    </div>
);

/** 写真の代わりの絵。海と空の層の上に、上から霧をかぶせる。sun を付けると朝日がにじむ */
const Photo = ({ className = "", tone = 0, sun = false }: { className?: string; tone?: number; sun?: boolean }) => {
    const tones = [
        "linear-gradient(180deg, #f3f5f6 0%, #d6dde1 45%, #9aa6ae 62%, #b9c2c7 78%, #dfe5e9 100%)",
        "linear-gradient(180deg, #eef1f2 0%, #b7c1c7 100%)",
        "linear-gradient(180deg, #e1e6e9 0 35%, #7f8b94 35% 100%)",
        "linear-gradient(200deg, #dfe4e6 0%, #8e989f 100%)",
        "linear-gradient(180deg, #e9edef 0 55%, #a3aeb5 55% 100%)",
    ];
    return (
        <div className={`relative overflow-hidden ${className}`} style={{ background: tones[tone % tones.length] }}>
            <div className="absolute inset-x-0 top-0 h-2/5 bg-gradient-to-b from-[#e6ebee] to-transparent" />
            {sun && (
                <div
                    className="absolute left-[68%] top-[44%] h-12 w-12 rounded-full"
                    style={{ background: "radial-gradient(circle, #f1c39f 0%, rgba(227,164,119,0.5) 45%, rgba(227,164,119,0) 70%)" }}
                />
            )}
        </div>
    );
};

const GlobalNav = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    return (
        <Part id="global-nav" as="header" className="flex flex-wrap items-center justify-between gap-3 px-6 py-5 sm:px-10">
            <p className="text-base tracking-[0.15em]" style={{ fontFamily: MINCHO }}>
                Studio Kasumi
            </p>
            <JumpNav
                items={[
                    { label: t("作品", "Works"), target: "gallery" },
                    { label: t("紹介", "About"), target: "stats" },
                    { label: t("連絡", "Contact"), target: "form" },
                ]}
                className="flex gap-6 text-xs tracking-[0.15em]"
                activeClassName="text-[#232a31]"
                inactiveClassName="text-[#4b5560] hover:text-[#232a31]"
            />
        </Part>
    );
};

const Breadcrumb = ({ lang }: { lang: Locale }) => (
    <Part id="breadcrumb" as="nav" className="px-6 text-[11px] tracking-[0.15em] text-[#4b5560] sm:px-10">
        {textFor(lang)("作品", "Works")} — <span className="text-[#232a31]">{textFor(lang)("潮間帯", "Intertidal")}</span>
    </Part>
);

const CtaButton = ({ lang }: { lang: Locale }) => (
    <Part id="cta-button" as="span" className="inline-flex">
        <JumpButton
            target="form"
            className="rounded-full border border-[#3d4752] px-6 py-2.5 text-xs tracking-[0.2em] transition-colors hover:bg-[#3d4752] hover:text-[#eef1f2]"
        >
            {textFor(lang)("撮影のご相談", "Book a shoot")}
        </JumpButton>
    </Part>
);

const Hero = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    return (
        <Part id="hero" as="section" className="pb-14 pt-6">
            {/* 霧の明るい上の方に見出しを置き、字が写真の濃いところにかからないようにする */}
            <div className="relative">
                <Photo className="aspect-[4/3] w-full sm:aspect-[21/9]" sun />
                <p
                    className="absolute left-6 top-6 text-3xl leading-relaxed text-[#2f3842] sm:left-10 sm:top-10 sm:text-4xl"
                    style={{ fontFamily: MINCHO }}
                >
                    {t("潮が引いたあとの、", "Light, left behind")}
                    <br />
                    {t("光を撮っています。", "by the tide.")}
                </p>
            </div>
            <div className="mt-8 flex flex-wrap items-end justify-between gap-6 px-6 sm:px-10">
                <p className="max-w-sm text-sm leading-[2.1]" style={{ fontFamily: MINCHO }}>
                    {t(
                        "霧の朝、引き潮の浜に立つ人と、残された水の光。海辺の町を拠点に、風景とポートレートを撮っています。",
                        "Mornings in the fog: people on the beach at low tide, and the light in the water left behind. Landscape and portrait photographer based in a seaside town.",
                    )}
                </p>
                <CtaButton lang={lang} />
            </div>
        </Part>
    );
};

const Tabs = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    return (
        <Part id="tabs" as="nav" className="flex flex-wrap gap-6 px-6 text-xs tracking-[0.15em] sm:px-10">
            <FilterTabs
                items={[
                    { label: t("すべて", "All"), value: "all" },
                    { label: t("風景", "Landscape"), value: "landscape" },
                    { label: t("人物", "Portrait"), value: "portrait" },
                    { label: t("広告", "Commercial"), value: "commercial" },
                ]}
                itemClassName="border-b-2 pb-1"
                activeClassName="border-[#3d4752] font-bold text-[#232a31]"
                inactiveClassName="border-transparent text-[#4b5560] hover:text-[#232a31]"
            />
        </Part>
    );
};

const Tag = ({ label }: { label: string }) => (
    <Part id="tag" as="span" className="text-[11px] tracking-[0.1em] text-[#4b5560]">
        {label}
    </Part>
);

const Gallery = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    const landscape = { value: "landscape", label: t("風景", "Landscape") };
    const portrait = { value: "portrait", label: t("人物", "Portrait") };
    const commercial = { value: "commercial", label: t("広告", "Commercial") };
    const items = [
        { tone: 0, wide: true, title: t("潮間帯 I", "Intertidal I"), tag: landscape, sun: true },
        { tone: 2, wide: false, title: t("灯台守", "Lighthouse keeper"), tag: portrait },
        { tone: 1, wide: false, title: t("霧の朝", "Morning fog"), tag: landscape },
        { tone: 3, wide: false, title: t("網を繕う人", "Net mender"), tag: portrait },
        { tone: 4, wide: false, title: t("浜の昼", "Noon on the beach"), tag: commercial },
        { tone: 0, wide: true, title: t("防波堤", "Breakwater"), tag: landscape },
    ];
    // 横長と縦長を交互に置く。上のタブで選んだ種類だけを出す（FilterScope）
    return (
        <Part id="gallery" className="grid grid-cols-2 gap-x-5 gap-y-8 px-6 py-8 sm:grid-cols-4 sm:px-10">
            {items.map((item) => (
                <FilterItem key={item.title} as="figure" value={item.tag.value} className={item.wide ? "col-span-2" : ""}>
                    <Photo className={`w-full ${item.wide ? "aspect-[16/9]" : "aspect-[3/4]"}`} tone={item.tone} sun={item.sun} />
                    <figcaption className="mt-2 flex items-baseline justify-between gap-2 text-sm">
                        <span style={{ fontFamily: MINCHO }}>{item.title}</span>
                        <Tag label={item.tag.label} />
                    </figcaption>
                </FilterItem>
            ))}
        </Part>
    );
};

const Pagination = () => (
    <Part id="pagination" as="nav" className="flex items-center justify-between px-6 pb-12 text-xs tracking-[0.15em] sm:px-10">
        <CounterPager total={6} activeClassName="text-[#232a31]" inactiveClassName="text-[#4b5560]" />
    </Part>
);

const Stats = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    const items = [
        { value: "12", label: t("年の活動", "years") },
        { value: "340", label: t("件の撮影", "shoots") },
        { value: "8", label: t("回の個展", "solo shows") },
    ];
    return (
        <Part id="stats" as="section" className="mx-6 grid grid-cols-3 border-y border-[#c3ccd1] py-8 sm:mx-10">
            {items.map((item) => (
                <div key={item.label}>
                    <p className="text-3xl" style={{ fontFamily: MINCHO }}>
                        {item.value}
                    </p>
                    <p className="mt-1 text-[11px] tracking-[0.15em] text-[#4b5560]">{item.label}</p>
                </div>
            ))}
        </Part>
    );
};

const Accordion = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    const items = [
        {
            title: t("ポートレート", "Portrait"),
            body: t("ロケーションの下見から納品まで、およそ三週間です。", "About three weeks from scouting to delivery."),
            open: true,
        },
        {
            title: t("雑誌・書籍", "Editorial"),
            body: t(
                "誌面の構成に合わせて、縦位置と横位置の両方を撮ります。",
                "We shoot both portrait and landscape frames to fit your layout.",
            ),
        },
        {
            title: t("広告", "Commercial"),
            body: t("使う媒体と期間をうかがってから、お見積りをお送りします。", "Tell us the media and period, and we will send a quote."),
        },
    ];
    // 開け閉めは details に任せる（JavaScript が無くても動く）
    return (
        <Part id="accordion" as="section" className="px-6 py-12 sm:px-10">
            <p className="mb-2 text-[11px] tracking-[0.2em] text-[#4b5560]">{t("お受けしている仕事", "What we shoot")}</p>
            {items.map((item) => (
                <details key={item.title} open={item.open} className="group border-b border-[#c3ccd1] py-4">
                    <summary
                        className="flex cursor-pointer list-none justify-between text-base [&::-webkit-details-marker]:hidden"
                        style={{ fontFamily: MINCHO }}
                    >
                        {item.title}
                        <span aria-hidden className="text-[#4b5560] group-open:hidden">
                            +
                        </span>
                        <span aria-hidden className="hidden text-[#4b5560] group-open:inline">
                            −
                        </span>
                    </summary>
                    <p className="mt-3 text-sm leading-loose">{item.body}</p>
                </details>
            ))}
        </Part>
    );
};

const Form = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    const fields = [
        { id: "studio-name", label: t("お名前", "Name"), type: "text" },
        { id: "studio-email", label: t("メール", "Email"), type: "email" },
        { id: "studio-message", label: t("ご相談の内容", "Message"), tall: true },
    ];
    const input = "mt-2 w-full border-b border-[#6b7680] bg-transparent text-sm text-[#232a31] outline-none focus:border-[#3d4752]";
    return (
        <Part id="form" as="section" className="px-6 pb-12 sm:px-10">
            <p className="mb-6 text-lg" style={{ fontFamily: MINCHO }}>
                {t("撮影のご相談は、こちらから。", "Tell us about your shoot.")}
            </p>
            <DemoForm
                sentMessage={t("送信しました（見本なので、どこにも送っていません）", "Sent (this is a sample, so nothing was sent)")}
                sentClassName="mt-4 text-right text-xs tracking-[0.1em]"
            >
                <div className="grid gap-6 sm:grid-cols-2">
                    {fields.map((f) => (
                        <div key={f.id} className={f.tall ? "sm:col-span-2" : ""}>
                            <label htmlFor={f.id} className="text-[11px] tracking-[0.15em] text-[#4b5560]">
                                {f.label}
                            </label>
                            {f.tall ? (
                                <textarea id={f.id} required rows={3} className={`${input} resize-none`} />
                            ) : (
                                <input id={f.id} type={f.type} required className={`${input} h-7`} />
                            )}
                        </div>
                    ))}
                </div>
                <p className="mt-8 text-right">
                    <button
                        type="submit"
                        className="rounded-full bg-[#3d4752] px-8 py-3 text-xs tracking-[0.25em] text-[#eef1f2] hover:bg-[#2f3842]"
                    >
                        {t("送信", "Send")}
                    </button>
                </p>
            </DemoForm>
        </Part>
    );
};

const Footer = () => (
    <Part
        id="footer"
        as="footer"
        className="flex flex-wrap justify-between gap-4 px-6 py-8 text-[11px] tracking-[0.15em] text-[#4b5560] sm:px-10"
    >
        <span>© Studio Kasumi</span>
        <span>Instagram — Mail</span>
    </Part>
);

const Page: ConceptView["Page"] = ({ lang }) => (
    <Frame>
        <GlobalNav lang={lang} />
        <Breadcrumb lang={lang} />
        <Hero lang={lang} />
        <FilterScope>
            <Tabs lang={lang} />
            <Gallery lang={lang} />
        </FilterScope>
        <Pagination />
        <Stats lang={lang} />
        <Accordion lang={lang} />
        <Form lang={lang} />
        <Footer />
    </Frame>
);

export const studio: ConceptView = {
    Frame,
    Page,
    samples: {
        "global-nav": GlobalNav,
        breadcrumb: ({ lang }) => (
            <div className="py-6">
                <Breadcrumb lang={lang} />
            </div>
        ),
        hero: Hero,
        "cta-button": ({ lang }) => (
            <div className="p-8">
                <CtaButton lang={lang} />
            </div>
        ),
        tabs: ({ lang }) => (
            <div className="py-6">
                <Tabs lang={lang} />
            </div>
        ),
        gallery: Gallery,
        tag: ({ lang }) => (
            <div className="flex gap-4 p-8">
                <Tag label={textFor(lang)("風景", "Landscape")} />
                <Tag label={textFor(lang)("人物", "Portrait")} />
            </div>
        ),
        pagination: () => (
            <div className="pt-8">
                <Pagination />
            </div>
        ),
        stats: ({ lang }) => (
            <div className="py-6">
                <Stats lang={lang} />
            </div>
        ),
        accordion: Accordion,
        form: ({ lang }) => (
            <div className="pt-8">
                <Form lang={lang} />
            </div>
        ),
        footer: () => <Footer />,
    },
};
