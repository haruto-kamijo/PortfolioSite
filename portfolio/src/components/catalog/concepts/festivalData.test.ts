import assert from "node:assert/strict";
import { test } from "node:test";
import { TIMETABLE_DAYS, dateRange, weekdayOf, type Show } from "./festivalData";

const show = (days: number[]): Show => ({
    id: "x",
    title: { ja: "x", en: "x" },
    company: { ja: "x", en: "x" },
    venue: "pier",
    genre: "drama",
    runs: days.map((day) => ({ day, time: "19:00", seats: 10 })),
});

test("dateRange：続いている日はつなぎ、飛んでいる日は分ける", () => {
    assert.equal(dateRange(show([19, 20, 21])), "3.19–3.21");
    assert.equal(dateRange(show([22, 20])), "3.20・3.22");
    assert.equal(dateRange(show([21, 22, 27, 28])), "3.21–3.22・3.27–3.28");
    assert.equal(dateRange(show([24, 24])), "3.24");
});

test("番組表の日付は、公演のある日をすべて順に並べ、曜日は 2027 年 3 月の暦に合う", () => {
    assert.deepEqual(TIMETABLE_DAYS, [19, 20, 21, 22, 24, 26, 27, 28]);
    assert.equal(weekdayOf(19).ja, "金");
    assert.equal(weekdayOf(28).en, "Sun");
});
