// src/components/catalog/concepts/FestPoster.tsx
import React from "react";
import { FilterItem, FilterScope, FilterTabs, JumpButton, JumpNav } from "@/components/catalog/Interactive";
import { Part, textFor } from "@/components/catalog/Part";
import type { Locale } from "@/lib/i18n";
import { FAQ, FESTIVAL_DATES, FESTIVAL_NAME, GENRES, GENRE_IDS, SHOWS, TICKETS, VENUES, dateRange, type Show } from "./festivalData";
import { FlagLine, GOTHIC, NUMERALS, VenueFlag } from "./festivalTheme";
import type { ConceptView } from "./types";

/**
 * 港まち演劇祭（ポスター型）。演目の名前が主役。コンセプトは「港の旗」（色と旗は festivalTheme にまとめる）。
 * 帆の白の地に紺の極太ゴシック。旗の赤は、予約の印・選んでいるタブ・前売の札だけに使う。
 * 演目カードの上端には会場の旗を掲げ、会場名の文字と一緒に示す
 */

const Frame: ConceptView["Frame"] = ({ children, className = "" }) => (
    <div className={`bg-[#fbfaf6] text-[#14284b] ${className}`} style={{ fontFamily: GOTHIC }}>
        {children}
    </div>
);

const Badge = ({ lang }: { lang: Locale }) => (
    <Part id="badge" as="span" className="inline-block bg-[#d23a2e] px-2.5 py-1 text-[11px] font-bold tracking-widest text-white">
        {textFor(lang)("前売発売中", "Tickets on sale")}
    </Part>
);

const CtaButton = ({ lang }: { lang: Locale }) => (
    <Part id="cta-button" as="span" className="inline-flex">
        <JumpButton
            target="card"
            className="whitespace-nowrap bg-[#d23a2e] px-7 py-3.5 text-sm font-black tracking-widest text-white hover:bg-[#b02c22] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14284b]"
        >
            {textFor(lang)("演目を見る", "See the shows")} →
        </JumpButton>
    </Part>
);

const GlobalNav = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    return (
        <Part id="global-nav" as="header">
            <FlagLine className="h-2.5" />
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#14284b] px-5 py-4">
                <p className="text-lg font-black tracking-tight">{FESTIVAL_NAME[lang]}</p>
                <JumpNav
                    items={[
                        { label: t("演目", "Shows"), target: "card" },
                        { label: t("チケット", "Tickets"), target: "pricing-table" },
                        { label: t("よくある質問", "FAQ"), target: "accordion" },
                    ]}
                    className="flex gap-5 text-xs font-bold tracking-widest"
                    itemClassName="border-b-2 pb-0.5"
                    activeClassName="border-[#d23a2e]"
                    inactiveClassName="border-transparent hover:border-[#14284b]/50"
                />
            </div>
        </Part>
    );
};

const Hero = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    return (
        <Part id="hero" as="section" className="px-5 pb-10 pt-12 sm:pb-14 sm:pt-16">
            <div className="mb-6">
                <Badge lang={lang} />
            </div>
            <p
                className={`font-black leading-[0.95] tracking-tight ${
                    lang === "ja" ? "text-[clamp(3.25rem,13vw,8.5rem)]" : "text-[clamp(2.5rem,9vw,6rem)]"
                }`}
            >
                {FESTIVAL_NAME[lang]}
            </p>
            <p className="mt-6 text-[clamp(1.5rem,5vw,2.75rem)] font-black tabular-nums tracking-tight" style={{ fontFamily: NUMERALS }}>
                {FESTIVAL_DATES[lang]}
            </p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed">
                {t(
                    "港のまちの倉庫と桟橋で、十日間。六つの演目が、潮の香りの中で幕を開けます。",
                    "Ten days in the warehouses and on the pier of a harbor town. Six productions open in the smell of the sea.",
                )}
            </p>
            <div className="mt-8">
                <CtaButton lang={lang} />
            </div>
        </Part>
    );
};

const Tag = ({ children }: { children: React.ReactNode }) => (
    <Part id="tag" as="span" className="inline-block border border-current px-2 py-0.5 text-[11px] font-bold tracking-widest">
        {children}
    </Part>
);

const Tabs = ({ lang }: { lang: Locale }) => (
    <Part id="tabs" className="mb-6 flex flex-wrap gap-x-5 gap-y-2">
        <FilterTabs
            items={[
                { label: textFor(lang)("すべて", "All"), value: "all" },
                ...GENRE_IDS.map((g) => ({ label: GENRES[g][lang], value: g })),
            ]}
            itemClassName="border-b-4 px-1 py-2 text-sm font-black tracking-wider"
            activeClassName="border-[#d23a2e]"
            inactiveClassName="border-transparent hover:border-[#14284b]/30"
        />
    </Part>
);

/**
 * 演目のカード。上端に会場の旗を掲げ、上から、ジャンル・題名・出演団体、下端に会場と日程をそろえる。
 * 指す・フォーカスすると紺の地に反転する（文字の太さと下線は変えない）
 */
const Card = ({ lang, show }: { lang: Locale; show: Show }) => (
    <Part
        id="card"
        as="article"
        className="flex h-full flex-col border-2 border-[#14284b] bg-white transition-colors hover:bg-[#14284b] hover:text-[#fbfaf6] focus-within:bg-[#14284b] focus-within:text-[#fbfaf6] motion-reduce:transition-none"
    >
        <VenueFlag venue={show.venue} className="block h-3 w-full border-b-2 border-[#14284b]" />
        <div className="flex flex-1 flex-col p-5">
            <div>
                <Tag>{GENRES[show.genre][lang]}</Tag>
            </div>
            <p className="mt-5 text-3xl font-black leading-tight">{show.title[lang]}</p>
            <p className="mt-2 text-xs">{show.company[lang]}</p>
            <div className="mt-auto pt-8">
                <p className="flex items-center gap-2 text-sm font-black">
                    <VenueFlag venue={show.venue} />
                    {VENUES[show.venue].name[lang]}
                </p>
                <p className="mt-1 text-xl font-black tabular-nums" style={{ fontFamily: NUMERALS }}>
                    {dateRange(show)}
                </p>
                <JumpButton
                    target="pricing-table"
                    className="mt-3 border-b-2 border-current pb-0.5 text-xs font-bold tracking-widest focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
                >
                    {textFor(lang)("チケットを見る", "See tickets")}
                    <span className="sr-only">{lang === "ja" ? `：${show.title[lang]}` : `: ${show.title[lang]}`}</span> →
                </JumpButton>
            </div>
        </div>
    </Part>
);

const PricingTable = ({ lang }: { lang: Locale }) => (
    <Part id="pricing-table" as="section" className="px-5 py-12">
        <p className="mb-6 text-2xl font-black tracking-tight">{textFor(lang)("チケット", "Tickets")}</p>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TICKETS.map((ticket) => (
                <li
                    key={ticket.name.en}
                    className={`flex flex-col border-2 border-[#14284b] p-5 ${ticket.highlight ? "bg-[#14284b] text-[#fbfaf6]" : "bg-white"}`}
                >
                    <p className="text-sm font-black">{ticket.name[lang]}</p>
                    <p className="mt-2 text-3xl font-black tabular-nums" style={{ fontFamily: NUMERALS }}>
                        {ticket.price}
                    </p>
                    <p className="mt-3 text-xs leading-relaxed">{ticket.note[lang]}</p>
                </li>
            ))}
        </ul>
    </Part>
);

const Accordion = ({ lang }: { lang: Locale }) => (
    <Part id="accordion" as="section" className="px-5 py-12">
        <p className="mb-6 text-2xl font-black tracking-tight">{textFor(lang)("よくある質問", "FAQ")}</p>
        <div className="border-t-2 border-[#14284b]">
            {FAQ.map((item) => (
                <details key={item.q.en} className="group border-b-2 border-[#14284b]">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-sm font-bold [&::-webkit-details-marker]:hidden">
                        {item.q[lang]}
                        <span aria-hidden className="text-xl transition-transform group-open:rotate-45 motion-reduce:transition-none">
                            ＋
                        </span>
                    </summary>
                    <p className="pb-5 text-sm leading-relaxed">{item.a[lang]}</p>
                </details>
            ))}
        </div>
    </Part>
);

const Footer = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    return (
        <Part id="footer" as="footer" className="bg-[#14284b] text-[#fbfaf6]">
            <FlagLine className="h-2.5" />
            <div className="px-5 py-10">
                <p className="text-xl font-black tracking-tight">{FESTIVAL_NAME[lang]}</p>
                <p className="mt-1 text-sm font-bold tabular-nums" style={{ fontFamily: NUMERALS }}>
                    {FESTIVAL_DATES[lang]}
                </p>
                <ul className="mt-6 space-y-1 text-xs leading-relaxed">
                    {(Object.keys(VENUES) as (keyof typeof VENUES)[]).map((v) => (
                        <li key={v} className="flex items-center gap-2">
                            <VenueFlag venue={v} className="h-3 w-4 border border-[#fbfaf6]" />
                            {VENUES[v].name[lang]}
                        </li>
                    ))}
                </ul>
                <p className="mt-8 text-[10px] tracking-widest opacity-70">
                    © {t("港まち演劇祭実行委員会（架空）", "Minato Stage Festival Committee (fictional)")}
                </p>
            </div>
        </Part>
    );
};

const Page: ConceptView["Page"] = ({ lang }) => (
    <Frame>
        <GlobalNav lang={lang} />
        <Hero lang={lang} />
        <section className="px-5 pb-12">
            <p className="mb-6 text-2xl font-black tracking-tight">{textFor(lang)("演目", "Shows")}</p>
            <FilterScope>
                <Tabs lang={lang} />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {SHOWS.map((show) => (
                        <FilterItem key={show.id} value={show.genre} className="flex min-w-0 [&>*]:w-full">
                            <Card lang={lang} show={show} />
                        </FilterItem>
                    ))}
                </div>
            </FilterScope>
        </section>
        <PricingTable lang={lang} />
        <Accordion lang={lang} />
        <Footer lang={lang} />
    </Frame>
);

export const festPoster: ConceptView = {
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
        tabs: ({ lang }) => (
            <div className="p-6">
                <Tabs lang={lang} />
            </div>
        ),
        tag: ({ lang }) => (
            <div className="p-6">
                <Tag>{GENRES.drama[lang]}</Tag>
            </div>
        ),
        card: ({ lang }) => (
            <div className="max-w-xs p-6">
                <Card lang={lang} show={SHOWS[0]} />
            </div>
        ),
        "pricing-table": PricingTable,
        accordion: Accordion,
        footer: Footer,
    },
};
