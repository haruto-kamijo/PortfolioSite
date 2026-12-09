// src/lib/content/feeds.ts

import { createHash } from "node:crypto";
import { unstable_cache } from "next/cache";
import { blogFeeds } from "@/lib/site";
import { PORTFOLIO_LIMITS } from "./portfolioItem";
import type { PortfolioItem } from "./types";

/**
 * Zenn・note の RSS と Qiita の API から、ブログのタブに並べる記事を作る（サーバー専用）。
 * Qiita の RSS（Atom）は直近の 4 本ほどしか載らない（2026-12 に確かめた）ので、Qiita は API（/api/v2/users/:id/items）から読む
 *
 * 記事を出すたびに登録しなくても載るようにするためのもの。
 * 配信元（RSS・API）は1時間ごとに読み直す。読めなかった配信元は飛ばし、ほかの記事だけで表示する
 * 失敗した結果はキャッシュしないが、読めなかった RSS は数分のあいだ読みに行かない
 * （落ちている RSS のタイムアウトを、リクエストのたびに待たないようにするため）。
 */

const REVALIDATE_SECONDS = 60 * 60;
const FETCH_TIMEOUT_MS = 3000;
/** 読めなかった RSS を読み直さない時間 */
const RETRY_AFTER_MS = 5 * 60 * 1000;
/** これより大きい応答は読まない。Qiita の API は本文ごと返すので、20 本で 1MB ほどになる */
const MAX_FEED_BYTES = 4 * 1024 * 1024;
/** 記事のページ（og:image を読むため）は、この大きさまでで打ち切る。og:image は <head> にあるので、頭だけ読めば足りる */
const MAX_PAGE_BYTES = 1024 * 1024;
/** 記事の画像を読み直す間隔。記事の画像はほとんど変わらないので、一覧より長くする */
const OG_IMAGE_REVALIDATE_SECONDS = 24 * 60 * 60;
/** 1つの RSS から載せる記事の数 */
const MAX_ITEMS_PER_FEED = 20;

type Feed = (typeof blogFeeds)[number];

type FeedEntry = { title: string; description: string; link: string; publishedAt: string | null; imageUrl: string | null };

/** 範囲外の値（&#x110000; など）は置き換え文字にする。例外にすると RSS 全体が読めなくなるため */
const fromCodePoint = (code: number) => (code <= 0x10ffff ? String.fromCodePoint(code) : "\uFFFD");

const decodeEntities = (s: string) =>
    s
        .replace(/&#x([0-9a-f]{1,8});/gi, (_, hex) => fromCodePoint(parseInt(hex, 16)))
        .replace(/&#(\d{1,10});/g, (_, dec) => fromCodePoint(Number(dec)))
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&amp;/g, "&");

/** 要素の中身。CDATA を外し、HTML のタグを取り除いた文字列にする */
const textOf = (xml: string, tag: string) => {
    const m = xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`));
    if (!m) return "";
    const raw = m[1].replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, "$1");
    // 段落や改行のタグは空白に、<b> などの文中のタグは何も入れずに外す（日本語の文の途中に空白が入らないように）
    const plain = raw.replace(/<\/?(?:p|br|div|li|h[1-6])\b[^>]*>/gi, " ").replace(/<[^>]*>/g, "");
    return decodeEntities(plain)
        .replace(/\s+/g, " ")
        .trim();
};

const attrOf = (xml: string, tag: string, attr: string) => {
    const m = xml.match(new RegExp(`<${tag}\\s[^>]*${attr}="([^"]*)"`));
    return m ? decodeEntities(m[1]) : "";
};

/** https の URL だけを通す。host を渡したときは、そのドメインかサブドメインのものだけ */
const safeUrl = (value: string, host?: string) => {
    try {
        const url = new URL(value);
        if (url.protocol !== "https:") return null;
        if (host && url.hostname !== host && !url.hostname.endsWith(`.${host}`)) return null;
        return url.href;
    } catch {
        return null;
    }
};

export const parseFeed = (xml: string, host: string): FeedEntry[] =>
    Array.from(xml.matchAll(/<item>([\s\S]*?)<\/item>/g))
        .map(([, item]) => {
            const link = safeUrl(textOf(item, "link"), host);
            const date = new Date(textOf(item, "pubDate"));
            // Zenn は enclosure、note は media:thumbnail にアイキャッチ画像がある
            const image = attrOf(item, "enclosure", "url") || textOf(item, "media:thumbnail");
            return {
                title: textOf(item, "title"),
                description: textOf(item, "description"),
                link,
                publishedAt: Number.isNaN(date.getTime()) ? null : date.toISOString(),
                imageUrl: image ? safeUrl(image) : null,
            };
        })
        .filter((e): e is FeedEntry => !!e.title && !!e.link)
        .slice(0, MAX_ITEMS_PER_FEED);

/** 記事の画像として通すホスト。Qiita の og:image は imgix（qiita-user-contents.imgix.net）か、qiita.com とそのサブドメインにある */
const QIITA_IMAGE_HOSTS = ["qiita-user-contents.imgix.net", "qiita.com"];

/**
 * 記事のページの HTML から og:image の URL を取る。property と content の順はどちらでもよい。
 * content の &amp; などは & に戻す（Qiita の画像の URL は署名付きで、&amp; のまま取りに行くと 403 になる）。
 * https で、hosts のどれか（そのサブドメインを含む）にあるものだけを返す。無ければ null
 */
export const parseOgImage = (html: string, hosts: string[]): string | null => {
    for (const tag of html.match(/<meta\s[^>]*>/gi) ?? []) {
        // 属性名の前は空白に限る（data-property などに当たらないように）
        if (!/\s(?:property|name)\s*=\s*["']og:image["']/i.test(tag)) continue;
        const m = tag.match(/\scontent\s*=\s*"([^"]*)"/i) ?? tag.match(/\scontent\s*=\s*'([^']*)'/i);
        if (!m) continue;
        for (const host of hosts) {
            const url = safeUrl(decodeEntities(m[1]), host);
            if (url) return url;
        }
        return null;
    }
    return null;
};

/**
 * Qiita の API（記事の一覧の JSON）から記事を作る。要約は、HTML にした本文の頭から取る。
 * 形の合わない項目・限定共有の記事・host の外を指す記事は飛ばす
 */
export const parseQiitaItems = (json: string, host: string): FeedEntry[] => {
    const data: unknown = JSON.parse(json);
    if (!Array.isArray(data)) throw new Error("Qiita の応答が配列ではありません");
    return data
        .map((raw): FeedEntry | null => {
            if (typeof raw !== "object" || raw === null) return null;
            const item = raw as Record<string, unknown>;
            if (item.private !== false || typeof item.title !== "string" || typeof item.url !== "string") return null;
            const link = safeUrl(item.url, host);
            const date = new Date(typeof item.created_at === "string" ? item.created_at : "");
            // コード（<pre> とファイル名の欄）が要約にならないよう除き、タグを外してから縮める（HTML のまま切るとタグの途中で切れる）
            const html = typeof item.rendered_body === "string" ? item.rendered_body
                      .replace(/<pre[\s>][\s\S]*?<\/pre>/gi, " ")
                      .replace(/<div class="code-lang">[\s\S]*?<\/div>/gi, " ") : "";
            return {
                title: item.title.trim(),
                description: textOf(`<body>${html}</body>`, "body").slice(0, 300),
                link: link ?? "",
                publishedAt: Number.isNaN(date.getTime()) ? null : date.toISOString(),
                imageUrl: null,
            };
        })
        .filter((e): e is FeedEntry => !!e && !!e.title && !!e.link)
        .slice(0, MAX_ITEMS_PER_FEED);
};

/** 本文を少しずつ読み、上限を超えたらそこで打ち切る（content-length が無い・偽りの応答でも読みすぎないように） */
const readLimited = async (res: Response) => {
    if (!res.body) return "";
    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > MAX_FEED_BYTES) {
            await reader.cancel();
            throw new Error("応答が大きすぎます");
        }
        chunks.push(value);
    }
    return new TextDecoder().decode(Buffer.concat(chunks));
};

/** 本文を、</head> が来るか上限（maxBytes）に達するまで読む（og:image を探すだけなので、残りは読まない） */
export const readHead = async (res: Response, maxBytes = MAX_PAGE_BYTES) => {
    if (!res.body) return "";
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let text = "";
    let total = 0;
    for (;;) {
        const { done, value } = await reader.read();
        if (done) return text + decoder.decode();
        // 1 回のチャンクが上限をまたぐときは、上限までで切る（大きなチャンクでも maxBytes より多くは持たない）
        const chunk = value.byteLength > maxBytes - total ? value.subarray(0, maxBytes - total) : value;
        total += chunk.byteLength;
        // 前のチャンクとの境目で </head> が分かれても見つかるよう、少し手前から探す
        const from = Math.max(0, text.length - "</head>".length);
        text += decoder.decode(chunk, { stream: true });
        if (/<\/head>/i.test(text.slice(from)) || total >= maxBytes) {
            await reader.cancel();
            return text;
        }
    }
};

/** 記事ごとの、最後に画像を読めなかった時刻（このサーバーのインスタンスの中だけで覚える） */
const ogImageFailedAt = new Map<string, number>();

/**
 * 記事の画像（og:image）を、記事のページから読む。Qiita の API は記事の画像を返さないため。
 * 読めたものは記事ごとにキャッシュする。og:image が無いページ（メンテナンスの画面など）は失敗として扱い、
 * 前に読めた画像を消さない（unstable_cache は、作り直しに失敗すると前の値を使い続ける）。
 * 読めなかったときは画像なしにし、しばらくはその記事を読みに行かない（失敗が続くと、表示のたびに待たされるため）
 */
const fetchOgImage = async (link: string): Promise<string | null> => {
    const last = ogImageFailedAt.get(link);
    if (last !== undefined && Date.now() - last < RETRY_AFTER_MS) return null;
    try {
        return await unstable_cache(
            async () => {
                // 転送は追わない（記事の URL は qiita.com に絞ってあり、その外へは取りに行かない）
                const res = await fetch(link, { redirect: "error", signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
                if (!res.ok) {
                    await res.body?.cancel();
                    throw new Error(`HTTP ${res.status}`);
                }
                const image = parseOgImage(await readHead(res), QIITA_IMAGE_HOSTS);
                if (!image) throw new Error("og:image がありません");
                return image;
            },
            ["blog-og-image", link],
            { revalidate: OG_IMAGE_REVALIDATE_SECONDS }
        )();
    } catch (err) {
        ogImageFailedAt.set(link, Date.now());
        console.warn("[content] 記事の画像を読めなかったため、画像なしにします:", link, err);
        return null;
    }
};

/**
 * Qiita のアクセストークン（読み取りだけの read_qiita）があれば付ける。認証なしの上限は IP ごとに 1 時間 60 回で、
 * App Hosting の出口の IP をほかの利用者と共有していると使い切られることがあるため（付けると 1 時間 1000 回）。
 * 無いとき（手元・ビルド中）は認証なしで読む
 */
const authHeaders = (feed: Feed): HeadersInit | undefined => {
    const token = feed.format === "qiita" ? process.env.QIITA_TOKEN : undefined;
    return token ? { Authorization: `Bearer ${token}` } : undefined;
};

/** RSS ごとの、最後に読めなかった時刻（このサーバーのインスタンスの中だけで覚える） */
const failedAt = new Map<string, number>();

/**
 * fetch に cache の指定は付けない。unstable_cache の中の fetch は自動でキャッシュされない扱いになる。
 * cache: "no-store" を付けると、ホーム（ISR）を静的に作るときに Next が例外にして、RSS が読めなくなる
 */
const fetchFeed = async (feed: Feed, withImages: boolean) => {
    const last = failedAt.get(feed.url);
    if (last !== undefined && Date.now() - last < RETRY_AFTER_MS) throw new Error("少し前に読めなかったので飛ばします");
    try {
        const entries = await unstable_cache(
            async () => {
                const res = await fetch(feed.url, { headers: authHeaders(feed), signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
                if (!res.ok) {
                    await res.body?.cancel();
                    throw new Error(`HTTP ${res.status}`);
                }
                if (Number(res.headers.get("content-length") ?? 0) > MAX_FEED_BYTES) {
                    await res.body?.cancel();
                    throw new Error("応答が大きすぎます");
                }
                const text = await readLimited(res);
                return feed.format === "qiita" ? parseQiitaItems(text, feed.host) : parseFeed(text, feed.host);
            },
            ["blog-feed", feed.url],
            { revalidate: REVALIDATE_SECONDS }
        )();
        if (feed.format !== "qiita" || !withImages) return entries;
        return await Promise.all(entries.map(async (e) => ({ ...e, imageUrl: e.imageUrl ?? (await fetchOgImage(e.link)) })));
    } catch (err) {
        failedAt.set(feed.url, Date.now());
        throw err;
    }
};

const truncate = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);

/** 同じ記事かどうかを比べるための形（クエリ・末尾の / を外す） */
export const articleKey = (href: string) => {
    try {
        const url = new URL(href);
        return `${url.hostname.replace(/^www\./, "")}${url.pathname.replace(/\/+$/, "")}`;
    } catch {
        return href;
    }
};

/**
 * RSS の記事を、ブログのタブのカードにして新しい順に返す。
 * registered（公開中の作品）のリンク先と同じ記事は除く。PoC のカードに付けた検証記事が二重に並ばないようにするため
 * withImages を false にすると、Qiita の記事の画像を読みに行かない（記事の URL だけが要るとき。アクセス解析など）
 */
export const getFeedItems = async (registered: PortfolioItem[], { withImages = true }: { withImages?: boolean } = {}): Promise<PortfolioItem[]> => {
    // E2E テストでは外の RSS を読まない（届くかどうかや記事の有無で、結果や時間が変わらないように）
    if (process.env.BLOG_FEEDS_DISABLED === "true") return [];

    const known = new Set(
        registered.flatMap((item) => [item.href, ...item.links.map((l) => l.href)]).filter(Boolean).map((h) => articleKey(h!))
    );

    const results = await Promise.allSettled(blogFeeds.map(async (feed) => ({ feed, entries: await fetchFeed(feed, withImages) })));

    const items: PortfolioItem[] = [];
    for (const r of results) {
        if (r.status === "rejected") {
            console.warn("[content] RSS を読めなかったため飛ばします:", r.reason);
            continue;
        }
        for (const e of r.value.entries) {
            if (known.has(articleKey(e.link))) continue;
            known.add(articleKey(e.link));
            items.push({
                id: `feed-${createHash("sha1").update(e.link).digest("hex").slice(0, 16)}`,
                category: "blog",
                title: { ja: truncate(e.title, PORTFOLIO_LIMITS.title), en: "" },
                caption: { ja: truncate(e.description, 120), en: "" },
                href: e.link,
                links: [],
                tags: [],
                source: r.value.feed.name,
                order: 0,
                coverUrl: e.imageUrl,
                ready: true,
                createdAt: e.publishedAt,
            });
        }
    }

    return items.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
};
