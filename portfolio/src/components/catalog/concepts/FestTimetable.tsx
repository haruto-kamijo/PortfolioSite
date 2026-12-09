// src/components/catalog/concepts/FestTimetable.tsx
import React from "react";
import { FilterItem, FilterScope, FilterTabs, JumpButton, JumpNav } from "@/components/catalog/Interactive";
import { Part, textFor } from "@/components/catalog/Part";
import type { Locale } from "@/lib/i18n";
import { FAQ, FESTIVAL_DATES, FESTIVAL_NAME, TICKETS, TIMETABLE_DAYS, VENUES, runsOnDay, weekdayOf, type VenueId } from "./festivalData";
import { FlagLine, GOTHIC, NUMERALS, VenueFlag } from "./festivalTheme";
import type { ConceptView } from "./types";

/**
 * 港まち演劇祭（番組表型）。日時が主役。コンセプトはポスター型と同じ「港の旗」（festivalTheme）。
 * 帆の白の地に紺の罫線で、日付ごとに時刻順の表を組む。行は「時刻・会場・演目と団体・残席」の順に固定し、数字は等幅にそろえる。
 * 会場は旗の色と柄で示すが、色だけに頼らず、会場名の文字を必ず添える
 */

const Frame: ConceptView["Frame"] = ({ children, className = "" }) => (
    <div className={`bg-[#fbfaf6] text-[#14284b] ${className}`} style={{ fontFamily: GOTHIC }}>
        {children}
    </div>
);

/** 残席が少ないときの印。色ではなく、文字と枠で示す */
const Badge = ({ lang }: { lang: Locale }) => (
    <Part id="badge" as="span" className="inline-block border-2 border-[#d23a2e] px-1.5 py-0.5 text-[10px] font-bold tracking-wider">
        {textFor(lang)("残りわずか", "Few left")}
    </Part>
);

const CtaButton = ({ lang }: { lang: Locale }) => (
    <Part id="cta-button" as="span" className="inline-flex">
        <JumpButton
            target="timetable"
            className="whitespace-nowrap bg-[#d23a2e] px-6 py-3 text-sm font-black tracking-wider text-white hover:bg-[#b02c22] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14284b]"
        >
            {textFor(lang)("日程を見る", "See the schedule")} ↓
        </JumpButton>
    </Part>
);

const GlobalNav = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    return (
        <Part id="global-nav" as="header">
            <FlagLine className="h-2" />
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#14284b] px-5 py-4">
                <p className="text-base font-black tracking-wide">{FESTIVAL_NAME[lang]}</p>
                <JumpNav
                    items={[
                        { label: t("日程", "Schedule"), target: "timetable" },
                        { label: t("チケット", "Tickets"), target: "pricing-table" },
                        { label: t("よくある質問", "FAQ"), target: "accordion" },
                    ]}
                    className="flex gap-5 text-xs font-bold tracking-wider"
                    itemClassName="border-b-2 pb-0.5"
                    activeClassName="border-[#d23a2e]"
                    inactiveClassName="border-transparent text-[#14284b]/80 hover:text-[#14284b]"
                />
            </div>
        </Part>
    );
};

/** 会場の名前。左に会場の旗を掲げ、名前の文字も必ず出す */
const Tag = ({ venue, lang }: { venue: VenueId; lang: Locale }) => (
    <Part id="tag" as="span" className="inline-flex items-center gap-2 text-xs font-bold">
        <VenueFlag venue={venue} />
        {VENUES[venue].name[lang]}
    </Part>
);

const Hero = ({ lang }: { lang: Locale }) => {
    const t = textFor(lang);
    return (
        <Part id="hero" as="section" className="grid gap-6 border-b border-[#14284b] px-5 py-8 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
                <p
                    className={`font-black leading-tight tracking-tight ${lang === "ja" ? "text-3xl sm:text-5xl" : "text-3xl sm:text-4xl"}`}
                >
                    {FESTIVAL_NAME[lang]}
                </p>
                <p className="mt-2 text-lg font-bold tabular-nums" style={{ fontFamily: NUMERALS }}>
                    {FESTIVAL_DATES[lang]}
                </p>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-[#14284b]/80">
                    {t(
                        "三つの会場で、六つの演目。日にちを選ぶと、その日の公演が時刻順に並びます。",
                        "Six productions across three venues. Choose a day to see its shows in time order.",
                    )}
                </p>
                <div className="mt-5">
                    <CtaButton lang={lang} />
                </div>
            </div>
            <ul className="space-y-1.5" aria-label={t("会場", "Venues")}>
                {(Object.keys(VENUES) as VenueId[]).map((v) => (
                    <li key={v}>
                        <Tag venue={v} lang={lang} />
                    </li>
                ))}
            </ul>
        </Part>
    );
};

/** 開いたときに選んでおく日。全日程を並べると長いので、最初の日だけを見せる */
const FIRST_DAY = String(TIMETABLE_DAYS[0]);

const dayLabel = (day: number, lang: Locale) => {
    const weekday = weekdayOf(day)[lang];
    return lang === "ja" ? `3/${day}（${weekday}）` : `3/${day} (${weekday})`;
};

const Tabs = ({ lang }: { lang: Locale }) => (
    <Part id="tabs" className="flex flex-wrap gap-2 border-b border-[#14284b] pb-4">
        <FilterTabs
            items={[
                { label: textFor(lang)("すべて", "All"), value: "all" },
                ...TIMETABLE_DAYS.map((d) => ({ label: dayLabel(d, lang), value: String(d) })),
            ]}
            initial={FIRST_DAY}
            itemClassName="border-2 border-[#14284b] px-2.5 py-2 text-xs font-bold tracking-normal tabular-nums sm:px-4 sm:tracking-wider"
            activeClassName="bg-[#14284b] text-[#fbfaf6]"
            inactiveClassName="hover:bg-[#14284b]/10"
        />
    </Part>
);

/** 1日分の表。見出しの下に、時刻順の行を並べる */
const DaySchedule = ({ day, lang }: { day: number; lang: Locale }) => {
    const t = textFor(lang);
    const rows = runsOnDay(day);
    return (
        <div>
            <p className="py-4 text-sm font-bold tabular-nums">{dayLabel(day, lang)}</p>
            <ul className="border-t border-[#14284b]">
                {rows.map(({ show, run }) => (
                    <li
                        key={`${show.id}-${run.time}`}
                        className="grid grid-cols-[4.5rem_1fr] items-baseline gap-x-4 gap-y-1 border-b border-[#14284b]/25 py-3 sm:grid-cols-[5rem_9.5rem_1fr_6.5rem]"
                    >
                        <p className="text-xl font-black tabular-nums" style={{ fontFamily: NUMERALS }}>
                            {run.time}
                        </p>
                        <div className="sm:order-none">
                            <Tag venue={show.venue} lang={lang} />
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                            <p className="text-sm font-bold">{show.title[lang]}</p>
                            <p className="text-xs text-[#14284b]/70">{show.company[lang]}</p>
                        </div>
                        <p className="col-span-2 text-xs tabular-nums sm:col-span-1 sm:text-right">
                            {run.seats === 0 ? (
                                <span className="font-bold">{t("完売", "Sold out")}</span>
                            ) : run.seats <= 10 ? (
                                <span className="inline-flex items-center gap-2">
                                    <Badge lang={lang} />
                                    <span className="font-bold">{t(`残 ${run.seats}`, `${run.seats} left`)}</span>
                                </span>
                            ) : (
                                <span>{t(`残 ${run.seats}`, `${run.seats} left`)}</span>
                            )}
                        </p>
                    </li>
                ))}
            </ul>
        </div>
    );
};

const Timetable = ({ lang }: { lang: Locale }) => (
    <Part id="timetable" as="section" className="px-5 py-8">
        <p className="mb-4 text-xl font-bold tracking-tight">{textFor(lang)("日程", "Schedule")}</p>
        <FilterScope initial={FIRST_DAY}>
            <Tabs lang={lang} />
            {TIMETABLE_DAYS.map((day) => (
                <FilterItem key={day} value={String(day)}>
                    <DaySchedule day={day} lang={lang} />
                </FilterItem>
            ))}
        </FilterScope>
    </Part>
);

const PricingTable = ({ lang }: { lang: Locale }) => (
    <Part id="pricing-table" as="section" className="border-t border-[#14284b] px-5 py-10">
        <p className="mb-4 text-xl font-bold tracking-tight">{textFor(lang)("チケット", "Tickets")}</p>
        <ul className="border-t border-[#14284b]">
            {TICKETS.map((ticket) => (
                <li
                    key={ticket.name.en}
                    className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 border-b border-[#14284b]/25 py-3 sm:grid-cols-[12rem_1fr_6rem]"
                >
                    <p className="text-sm font-bold">{ticket.name[lang]}</p>
                    <p className="order-last col-span-2 text-xs text-[#14284b]/70 sm:order-none sm:col-span-1">{ticket.note[lang]}</p>
                    <p className="text-right text-lg font-black tabular-nums" style={{ fontFamily: NUMERALS }}>
                        {ticket.price}
                    </p>
                </li>
            ))}
        </ul>
    </Part>
);

const Accordion = ({ lang }: { lang: Locale }) => (
    <Part id="accordion" as="section" className="border-t border-[#14284b] px-5 py-10">
        <p className="mb-4 text-xl font-bold tracking-tight">{textFor(lang)("よくある質問", "FAQ")}</p>
        <div className="border-t border-[#14284b]">
            {FAQ.map((item) => (
                <details key={item.q.en} className="group border-b border-[#14284b]/25">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3 text-sm font-bold [&::-webkit-details-marker]:hidden">
                        {item.q[lang]}
                        <span aria-hidden className="transition-transform group-open:rotate-45 motion-reduce:transition-none">
                            ＋
                        </span>
                    </summary>
                    <p className="pb-4 text-sm leading-relaxed text-[#14284b]/80">{item.a[lang]}</p>
                </details>
            ))}
        </div>
    </Part>
);

const Footer = ({ lang }: { lang: Locale }) => (
    <Part id="footer" as="footer" className="bg-[#14284b] text-[#fbfaf6]">
        <FlagLine className="h-2" />
        <div className="px-5 py-8">
            <p className="text-base font-bold">{FESTIVAL_NAME[lang]}</p>
            <p className="mt-1 text-sm tabular-nums">{FESTIVAL_DATES[lang]}</p>
            <p className="mt-6 text-[10px] tracking-widest text-[#fbfaf6]/70">
                © {textFor(lang)("港まち演劇祭実行委員会（架空）", "Minato Stage Festival Committee (fictional)")}
            </p>
        </div>
    </Part>
);

const Page: ConceptView["Page"] = ({ lang }) => (
    <Frame>
        <GlobalNav lang={lang} />
        <Hero lang={lang} />
        <Timetable lang={lang} />
        <PricingTable lang={lang} />
        <Accordion lang={lang} />
        <Footer lang={lang} />
    </Frame>
);

export const festTimetable: ConceptView = {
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
                <Tag venue="kaze" lang={lang} />
            </div>
        ),
        timetable: Timetable,
        "pricing-table": PricingTable,
        accordion: Accordion,
        footer: Footer,
    },
};
