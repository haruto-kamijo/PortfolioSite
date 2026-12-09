/** @type {import('next').NextConfig} */
const nextConfig = {
    // remotePatterns は置かない。作品のカバー画像（Cloud Storage）は next/image の unoptimized で表示しているので不要で、
    // 置くと外部の誰でも /_next/image に他人のバケットの画像を処理させられる（Next の画像最適化には、外の画像を処理させる脆弱性がくり返し見つかっている）

    // Next 15.2 からは、動的に描くページ（/portfolio・管理画面）の title や OGP を、決まったボットにだけ <head> に入れ、
    // それ以外には <body> の後ろへ流すようになった。一覧に無いクローラー（はてなブックマーク・Mastodon・Bluesky など）は <head> しか見ないので、
    // カードのタイトルや画像が出なくなる。Next 14 と同じく、誰にでも <head> に入れて返す
    htmlLimitedBots: /.*/,

    // すべてのルートのトレースに public/ のファイルを足し、Next の standalone 出力に入れる（"/*" は全ルートに当たる）。
    // OGP 画像（app/og.png）が public/logo.png を読むので、standalone の public/ には logo.png だけが先に入る。
    // App Hosting のアダプタ 14.0.21 は、public/ がすでにあると残りをコピーしないため、ほかの画像（写真・カタログの案の画像など）が
    // 本番で 404 になっていた（firebase/apphosting-adapters#499、修正は #683 で 14.0.22 から）。
    // App Hosting が使うアダプタが 14.0.22 以降になったら（本番の応答ヘッダー x-fah-adapter で分かる）外してよい。残しても害はない
    outputFileTracingIncludes: { "/*": ["public/**/*"] },
};

export default nextConfig;
