// src/lib/content/feeds.test.ts
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { parseFeed, parseQiitaItems } from "./feeds";

/** ブログのタブに並べる記事の読み取り。`npm test` で動かす */

describe("parseFeed", () => {
    test("RSS 2.0（Zenn）の item から、題・URL・日付・画像を読む", () => {
        const xml = `<?xml version="1.0"?><rss><channel><link>https://zenn.dev/kamijoharuto</link>
<item><title><![CDATA[Zenn の記事]]></title><description><![CDATA[<p>要約</p>]]></description>
<link>https://zenn.dev/kamijoharuto/articles/a</link><pubDate>Tue, 08 Dec 2026 15:13:00 GMT</pubDate>
<enclosure url="https://res.cloudinary.com/zenn/a.png" length="0" type="image/png"/></item>
</channel></rss>`;
        assert.deepEqual(parseFeed(xml, "zenn.dev"), [
            {
                title: "Zenn の記事",
                description: "要約",
                link: "https://zenn.dev/kamijoharuto/articles/a",
                publishedAt: "2026-12-08T15:13:00.000Z",
                imageUrl: "https://res.cloudinary.com/zenn/a.png",
            },
        ]);
    });
});

describe("parseQiitaItems", () => {
    const item = (over: Record<string, unknown> = {}) => ({
        title: "デザインシステムはルールでしかない",
        url: "https://qiita.com/haruto-kamijo/items/c154ef319ee36f319600",
        created_at: "2026-12-09T01:15:14+09:00",
        private: false,
        rendered_body:
            '<h1 data-sourcepos="1:1-1:20"><span id="a" class="fragment"></span><a href="#a"><i class="fa fa-link"></i></a>はじめに</h1>\n<p>みなさん、<strong>こんにちは</strong>。&amp; 続き</p>',
        body: "# はじめに",
        ...over,
    });

    test("題・URL・投稿日を読み、要約は HTML の本文からタグを外して作る", () => {
        assert.deepEqual(parseQiitaItems(JSON.stringify([item()]), "qiita.com"), [
            {
                title: "デザインシステムはルールでしかない",
                description: "はじめに みなさん、こんにちは。& 続き",
                link: "https://qiita.com/haruto-kamijo/items/c154ef319ee36f319600",
                publishedAt: "2026-12-08T16:15:14.000Z",
                imageUrl: null,
            },
        ]);
    });

    test("限定共有・host の外・形の合わない項目は飛ばす", () => {
        const json = JSON.stringify([
            item({ private: true }),
            item({ url: "https://evil.example/items/b" }),
            item({ title: 1 }),
            null,
            item({ url: "https://qiita.com/haruto-kamijo/items/ok" }),
        ]);
        assert.deepEqual(
            parseQiitaItems(json, "qiita.com").map((e) => e.link),
            ["https://qiita.com/haruto-kamijo/items/ok"]
        );
    });

    test("配列でない応答（エラーの JSON など）は読めなかった扱いにする", () => {
        assert.throws(() => parseQiitaItems(JSON.stringify({ message: "Rate limit exceeded" }), "qiita.com"));
    });
});
