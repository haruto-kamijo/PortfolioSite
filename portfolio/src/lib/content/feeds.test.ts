// src/lib/content/feeds.test.ts
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { parseFeed, parseOgImage, parseQiitaItems, readHead } from "./feeds";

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

    test("note のアイキャッチは media:thumbnail から読む", () => {
        const xml = `<rss><channel><item><title>note の記事</title><description>要約</description>
<link>https://note.com/pon20020929/n/n1</link><pubDate>Tue, 08 Dec 2026 15:13:00 GMT</pubDate>
<media:thumbnail>https://assets.st-note.com/a.png</media:thumbnail></item></channel></rss>`;
        assert.equal(parseFeed(xml, "note.com")[0].imageUrl, "https://assets.st-note.com/a.png");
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

    test("配列でない応答（エラーの JSON・HTML のエラーページ）は読めなかった扱いにする", () => {
        assert.throws(() => parseQiitaItems(JSON.stringify({ message: "Rate limit exceeded" }), "qiita.com"));
        assert.throws(() => parseQiitaItems("<!DOCTYPE html><html></html>", "qiita.com"));
    });

    test("private の無い項目は飛ばす。21 本以上は 20 本までにする", () => {
        const { private: _omit, ...noPrivate } = item();
        assert.equal(parseQiitaItems(JSON.stringify([noPrivate]), "qiita.com").length, 0);
        const many = Array.from({ length: 25 }, (_, i) => item({ url: `https://qiita.com/haruto-kamijo/items/${i}` }));
        assert.equal(parseQiitaItems(JSON.stringify(many), "qiita.com").length, 20);
    });

    test("コードのブロックとファイル名は要約に入れない", () => {
        const rendered_body =
            '<div class="code-frame" data-lang="ts"><div class="code-lang"><span class="bold">feeds.ts</span></div><div class="highlight"><pre><code>const a = 1;</code></pre></div></div>\n<p>本文の書き出し</p>';
        assert.equal(parseQiitaItems(JSON.stringify([item({ rendered_body })]), "qiita.com")[0].description, "本文の書き出し");
    });

    test("長い本文でも、タグの途中で切れた文字が要約に残らない", () => {
        const img = '<a href="https://qiita-user-contents.imgix.net/x.png"><img src="https://qiita-user-contents.imgix.net/x.png" alt="x"></a>';
        const rendered_body = `${img.repeat(40)}<p>${"あ".repeat(500)}</p>`;
        const { description } = parseQiitaItems(JSON.stringify([item({ rendered_body })]), "qiita.com")[0];
        assert.equal(description, "あ".repeat(300));
    });
});

describe("parseOgImage", () => {
    const HOSTS = ["qiita-user-contents.imgix.net", "qiita.com"];

    test("&amp; や数値の実体参照を & に戻す（Qiita の画像の URL は、&amp; のままでは 403 になる）", () => {
        const html = '<head><meta property="og:image" content="https://qiita-user-contents.imgix.net/x?ixlib=rb-4.1.1&amp;w=1200&#38;s=abc"></head>';
        assert.equal(parseOgImage(html, HOSTS), "https://qiita-user-contents.imgix.net/x?ixlib=rb-4.1.1&w=1200&s=abc");
    });

    test("content が先でも読み、og:image:width や data-property とは取り違えない", () => {
        const html = [
            '<meta property="og:image:width" content="1200">',
            '<meta data-property="og:image" content="https://qiita.com/wrong.png">',
            "<meta content='https://cdn.qiita.com/a.png' property='og:image'>",
        ].join("");
        assert.equal(parseOgImage(html, HOSTS), "https://cdn.qiita.com/a.png");
    });

    test("無いとき・https でないとき・許したホストの外のときは null", () => {
        assert.equal(parseOgImage("<head><title>x</title></head>", HOSTS), null);
        assert.equal(parseOgImage('<meta property="og:image" content="http://qiita.com/a.png">', HOSTS), null);
        assert.equal(parseOgImage('<meta property="og:image" content="javascript:alert(1)">', HOSTS), null);
        assert.equal(parseOgImage('<meta property="og:image" content="https://tracker.example/a.png">', HOSTS), null);
    });
});

describe("readHead", () => {
    const streamOf = (chunks: string[]) =>
        new Response(
            new ReadableStream({
                start(controller) {
                    for (const c of chunks) controller.enqueue(new TextEncoder().encode(c));
                    controller.close();
                },
            })
        );

    test("</head> がチャンクの境目で分かれても、そこで読むのをやめる", async () => {
        const text = await readHead(streamOf(["<html><head><title>x</title></he", "ad><body>", "本文はここから"]));
        assert.ok(text.includes("</head>"));
        assert.ok(!text.includes("本文はここから"));
    });

    test("上限を超えたら打ち切る", async () => {
        const text = await readHead(streamOf(["<head>", "a".repeat(100), "b".repeat(100), "c".repeat(100)]), 150);
        assert.ok(!text.includes("c"));
    });

    test("1 回のチャンクが上限をまたいでも、上限より多くは返さない", async () => {
        const text = await readHead(streamOf(["a".repeat(1000)]), 150);
        assert.equal(text.length, 150);
    });

    test("最後まで </head> が無ければ全部を返す（末尾の多バイト文字も欠けない）", async () => {
        const bytes = new TextEncoder().encode("<meta>日本");
        const res = new Response(
            new ReadableStream({
                start(controller) {
                    controller.enqueue(bytes.slice(0, bytes.length - 1));
                    controller.enqueue(bytes.slice(bytes.length - 1));
                    controller.close();
                },
            })
        );
        assert.equal(await readHead(res), "<meta>日本");
    });
});
