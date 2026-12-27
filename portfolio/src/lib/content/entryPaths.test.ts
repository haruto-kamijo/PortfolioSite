// src/lib/content/entryPaths.test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import { findEntryDirs } from "./entryPaths";

const blob = (name: string) => ({ name, type: "blob", object: {} });
const tree = (name: string, entries: unknown[]) => ({ name, type: "tree", object: { entries } });
const response = (entries: unknown[]) => ({ data: { repository: { object: { entries } } } });

test("<分類>/<名前>/ にある登録ファイルのフォルダを返す", () => {
    const res = response([
        blob("README.md"),
        tree("pocs", [
            blob("README.md"),
            tree("with-entry", [{ name: "portfolio.json", type: "blob" }, { name: "cover.png", type: "blob" }]),
            tree("without-entry", [{ name: "main.py", type: "blob" }]),
        ]),
        tree("portfolio", [tree("inshu", [{ name: "portfolio.json", type: "blob" }])]),
    ]);
    assert.deepEqual(findEntryDirs(res, "portfolio.json"), ["pocs/with-entry", "portfolio/inshu"]);
});

test("同じ名前のフォルダや、違う深さのファイルは拾わない", () => {
    const res = response([
        blob("portfolio.json"),
        tree("pocs", [blob("portfolio.json"), tree("a", [{ name: "portfolio.json", type: "tree" }])]),
    ]);
    assert.deepEqual(findEntryDirs(res, "portfolio.json"), []);
});

test("登録ファイルが無ければ空、一覧を読めなければエラーにする", () => {
    assert.deepEqual(findEntryDirs(response([]), "portfolio.json"), []);
    for (const bad of [null, {}, { data: { repository: null } }, { data: { repository: { object: null } } }]) {
        assert.throws(() => findEntryDirs(bad, "portfolio.json"), /読めませんでした/);
    }
});
