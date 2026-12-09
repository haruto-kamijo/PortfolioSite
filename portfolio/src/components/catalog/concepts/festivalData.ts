// src/components/catalog/concepts/festivalData.ts

import type { Localized } from "@/lib/i18n";

/**
 * 港まち演劇祭（架空）の内容。ポスター型（FestPoster）と番組表型（FestTimetable）で、同じ内容を使う。
 * 内容をそろえておくことで、見せ方の違いだけを比べられる。実在の劇団・会場・日程ではない
 */

export const FESTIVAL_NAME: Localized = { ja: "港まち演劇祭", en: "Minato Stage Festival" };
export const FESTIVAL_DATES: Localized = { ja: "2027.3.19 — 3.28", en: "Mar 19 — 28, 2027" };

export type VenueId = "warehouse" | "kaze" | "pier";

export const VENUES: Record<VenueId, { name: Localized }> = {
    warehouse: { name: { ja: "第一倉庫ホール", en: "Warehouse Hall" } },
    kaze: { name: { ja: "海風劇場", en: "Kaze Theatre" } },
    pier: { name: { ja: "桟橋ステージ", en: "Pier Stage" } },
};

export type GenreId = "drama" | "solo" | "reading" | "family";

export const GENRES: Record<GenreId, Localized> = {
    drama: { ja: "演劇", en: "Drama" },
    solo: { ja: "一人芝居", en: "Solo" },
    reading: { ja: "朗読", en: "Reading" },
    family: { ja: "親子向け", en: "Family" },
};

export const GENRE_IDS = Object.keys(GENRES) as GenreId[];

/** 公演。day は3月の日、seats は残席（0 は完売） */
export type Run = { day: number; time: string; seats: number };

export type Show = { id: string; title: Localized; company: Localized; venue: VenueId; genre: GenreId; runs: Run[] };

export const SHOWS: Show[] = [
    {
        id: "lighthouse",
        title: { ja: "灯台守の手紙", en: "Letters from the Lighthouse" },
        company: { ja: "劇団 水無月", en: "Minazuki Company" },
        venue: "warehouse",
        genre: "drama",
        runs: [
            { day: 19, time: "19:00", seats: 42 },
            { day: 20, time: "14:00", seats: 8 },
            { day: 21, time: "14:00", seats: 0 },
        ],
    },
    {
        id: "tide",
        title: { ja: "潮の満ち引き", en: "The Ebb and Flow" },
        company: { ja: "風待ち座", en: "Kazemachi-za" },
        venue: "kaze",
        genre: "drama",
        runs: [
            { day: 20, time: "17:00", seats: 31 },
            { day: 21, time: "11:00", seats: 24 },
            { day: 22, time: "19:00", seats: 5 },
        ],
    },
    {
        id: "whistle",
        title: { ja: "夜の汽笛", en: "Night Whistle" },
        company: { ja: "小春 日和（一人芝居）", en: "Koharu Hiyori (solo)" },
        venue: "pier",
        genre: "solo",
        runs: [
            { day: 20, time: "20:00", seats: 18 },
            { day: 22, time: "20:00", seats: 18 },
        ],
    },
    {
        id: "words",
        title: { ja: "ことばの港", en: "Harbor of Words" },
        company: { ja: "朗読の会 みなと", en: "Minato Reading Circle" },
        venue: "warehouse",
        genre: "reading",
        runs: [
            { day: 21, time: "17:30", seats: 40 },
            { day: 22, time: "14:00", seats: 36 },
            { day: 24, time: "14:00", seats: 60 },
            { day: 26, time: "14:00", seats: 60 },
        ],
    },
    {
        id: "anchor",
        title: { ja: "錨をあげる日", en: "The Day We Weigh Anchor" },
        company: { ja: "こども劇場 ぽっと", en: "Kodomo Theatre Pot" },
        venue: "kaze",
        genre: "family",
        runs: [
            { day: 21, time: "14:30", seats: 50 },
            { day: 22, time: "11:00", seats: 9 },
            { day: 27, time: "11:00", seats: 70 },
            { day: 28, time: "11:00", seats: 70 },
        ],
    },
    {
        id: "wharf",
        title: { ja: "波止場の三人", en: "Three on the Wharf" },
        company: { ja: "劇団 青い錨", en: "Blue Anchor Company" },
        venue: "pier",
        genre: "drama",
        runs: [
            { day: 21, time: "19:00", seats: 22 },
            { day: 26, time: "19:00", seats: 30 },
            { day: 28, time: "19:00", seats: 30 },
        ],
    },
];

const WEEKDAY_NAMES: Localized[] = [
    { ja: "日", en: "Sun" },
    { ja: "月", en: "Mon" },
    { ja: "火", en: "Tue" },
    { ja: "水", en: "Wed" },
    { ja: "木", en: "Thu" },
    { ja: "金", en: "Fri" },
    { ja: "土", en: "Sat" },
];

/** 2027年3月のその日の曜日 */
export const weekdayOf = (day: number): Localized => WEEKDAY_NAMES[new Date(Date.UTC(2027, 2, day)).getUTCDay()];

/** 番組表型で日付のタブにする日。公演のある日をすべて、日付の順に並べる（ポスター型と同じ内容を見せるため） */
export const TIMETABLE_DAYS: number[] = [...new Set(SHOWS.flatMap((show) => show.runs.map((run) => run.day)))].sort((a, b) => a - b);

/**
 * 演目の日程。続いている日は最初と最後をつなぎ（例：3.19–3.21）、飛んでいる日は「・」で分ける（例：3.20・3.22）。
 * 最初と最後だけをつなぐと、公演の無い日にも公演があるように読めるため
 */
export const dateRange = (show: Show) => {
    const days = [...new Set(show.runs.map((run) => run.day))].sort((a, b) => a - b);
    const groups: [number, number][] = [];
    for (const day of days) {
        const last = groups[groups.length - 1];
        if (last && day === last[1] + 1) last[1] = day;
        else groups.push([day, day]);
    }
    return groups.map(([first, last]) => (first === last ? `3.${first}` : `3.${first}–3.${last}`)).join("・");
};

/** その日の公演を時刻順に並べる */
export const runsOnDay = (day: number) =>
    SHOWS.flatMap((show) => show.runs.filter((run) => run.day === day).map((run) => ({ show, run }))).sort((a, b) =>
        a.run.time.localeCompare(b.run.time),
    );

export const TICKETS: { name: Localized; price: string; note: Localized; highlight?: boolean }[] = [
    { name: { ja: "一般", en: "General" }, price: "¥4,000", note: { ja: "当日は ¥4,500", en: "¥4,500 on the day" } },
    { name: { ja: "U-25", en: "Under 25" }, price: "¥2,000", note: { ja: "年齢の分かるものをご持参ください", en: "Please bring ID" } },
    {
        name: { ja: "高校生以下", en: "High school and under" },
        price: "¥1,000",
        note: { ja: "当日券も同額", en: "Same price on the day" },
    },
    {
        name: { ja: "3演目セット", en: "Three-show set" },
        price: "¥10,000",
        note: { ja: "好きな3演目を、あとから日にち指定", en: "Pick any three, choose dates later" },
        highlight: true,
    },
];

export const FAQ: { q: Localized; a: Localized }[] = [
    {
        q: { ja: "開場は何分前ですか？", en: "When do doors open?" },
        a: {
            ja: "開演の30分前です。全席指定なので、開演までは近くの港でお待ちいただけます。",
            en: "Thirty minutes before the show. All seats are reserved, so you can wait by the harbor until then.",
        },
    },
    {
        q: { ja: "車いすで観られますか？", en: "Can I attend in a wheelchair?" },
        a: {
            ja: "三つの会場すべてに車いす席があります。予約のときに、備考欄でお知らせください。",
            en: "All three venues have wheelchair spaces. Please mention it in the notes when you book.",
        },
    },
    {
        q: { ja: "払い戻しはできますか？", en: "Can I get a refund?" },
        a: {
            ja: "公演が中止になった場合に限り、全額をお返しします。",
            en: "Only if a performance is cancelled, in which case you are refunded in full.",
        },
    },
];
