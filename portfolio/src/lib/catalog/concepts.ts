// src/lib/catalog/concepts.ts

import type { Localized, LocalizedList } from "@/lib/i18n";

/**
 * デザインカタログの見本のページ。目的の違う架空のサイトを、それぞれターゲットとコンセプトを決めてから作っている。
 * ページの中身は components/catalog/concepts にあり、ここは一覧や見出しに出す説明だけを持つ。
 * どれも実在しないサイトで、URL には予約済みの .example を使う
 */
export const CATALOG_CONCEPT_IDS = ["kissa", "saas", "magazine", "studio", "fest-poster", "fest-timetable"] as const;

export type CatalogConceptId = (typeof CATALOG_CONCEPT_IDS)[number];

/**
 * 見本の解説。なぜこの形にしたかを、見本のページの下に出す。
 * 実例は、制作側の説明（原文）と、実物を見て確かめたことを分けて書く（確かめられなかったものは「未確認」と明記する）
 */
export type CatalogCommentary = {
    /** 誰が何を見て、何を判断する画面か */
    focus: Localized;
    /** 設計の要点。1項目は1〜2文 */
    points: LocalizedList;
    references: {
        label: Localized;
        href: string;
        /** 制作側の説明と、見て確かめたこと。使った点・使わなかった点 */
        note: Localized;
    }[];
    /** 同じ題材を別の見せ方で作った見本 */
    sibling?: CatalogConceptId;
};

/**
 * 見本の作り方の元になる、ターゲットとコンセプト。デザインシステムの考え方に合わせ、
 * 先に「誰に・何のために」と「どう感じてほしいか」を決め、そこから色・字の決まりを起こす（作り直した見本にだけ付ける）
 */
export type CatalogDirection = {
    /** 誰に・何のために */
    target: Localized;
    /** コンセプト（1つのたとえ） */
    concept: Localized;
    /** 受け取った人に感じてほしいこと */
    feeling: Localized;
    /** 色の役と配分（合計 100） */
    colors: { hex: string; name: Localized; share: number }[];
    /**
     * 選ぶ前に並べて比べたコンセプトの案。どれも同じ中身で、見せ方だけを変えている。
     * 画像は比べたときの画面（日本語）を public/catalog/options/ に書き出したもの（600×1240）
     */
    options?: CatalogConceptOption[];
    /** 案の画像のファイル名の頭。2つの見本で同じ案を比べたとき（演劇祭）に、画像を共有するために使う。無ければ見本の id */
    optionsImageId?: string;
};

export type CatalogConceptOption = {
    /** 画像のファイル名の一部（public/catalog/options/<見本の id か optionsImageId>-<id>.webp） */
    id: string;
    name: Localized;
    feeling: Localized;
    /** 採用した案 */
    chosen?: boolean;
};

export type CatalogConcept = {
    name: Localized;
    /** 見本の中のアドレスバーに出す架空のドメイン */
    domain: string;
    /** どんな目的のサイトか */
    purpose: Localized;
    /** コンセプト（見た目の方向） */
    style: Localized;
    summary: Localized;
    font: Localized;
    /** 背景・文字・差し色などの主な色 */
    palette: string[];
    /** ターゲットとコンセプト（作り直した見本にだけ付ける） */
    direction?: CatalogDirection;
    /** 解説（作り直した見本にだけ付ける） */
    commentary?: CatalogCommentary;
};

export const CATALOG_CONCEPTS: Record<CatalogConceptId, CatalogConcept> = {
    kissa: {
        name: { ja: "喫茶 ほしづき", en: "Kissa Hoshizuki" },
        domain: "hoshizuki.example",
        purpose: { ja: "喫茶店のサイト", en: "Café website" },
        style: { ja: "夜だけ灯る看板", en: "A sign lit only at night" },
        summary: {
            ja: "夜の藍の地に、灯りの橙で縁取った縦の看板を1枚。「いま開いているか」と「何時まで」を、看板の灯りとして最初に見せる。",
            en: "One vertical sign outlined in lamp orange on a night-indigo ground. Whether the shop is open, and until when, comes first, as the light of the sign.",
        },
        font: { ja: "太い明朝体とゴシック体", en: "Heavy serif with sans-serif" },
        palette: ["#161b26", "#ede3cf", "#f3a64b"],
        direction: {
            target: {
                ja: "近所に住む人・通勤で前を通る人のうち、まだ入ったことのない人。入る前に、どんな店か・今日は何時まで開いているかをスマホで確かめる。",
                en: "People who live nearby or pass by on their commute but have never been in. Before going, they check on their phone what kind of place it is and how late it is open today.",
            },
            concept: { ja: "夜だけ灯る看板", en: "A sign lit only at night" },
            feeling: {
                ja: "帰り道に「まだ開いている」と分かる安心。暗い通りで、そこだけ灯りがついている。",
                en: "The relief of seeing on the way home that it is still open: one lit window on a dark street.",
            },
            colors: [
                { hex: "#161b26", name: { ja: "夜の藍（地）", en: "Night indigo (ground)" }, share: 70 },
                { hex: "#ede3cf", name: { ja: "生成り（字）", en: "Unbleached (text)" }, share: 25 },
                { hex: "#f3a64b", name: { ja: "灯り（灯っているものだけ）", en: "Lamp (lit things only)" }, share: 5 },
            ],
            options: [
                {
                    id: "sign",
                    name: { ja: "夜だけ灯る看板", en: "A sign lit only at night" },
                    feeling: {
                        ja: "帰り道に「まだ開いている」と分かる安心。暗い通りで、そこだけ灯りがついている。",
                        en: "The relief of seeing on the way home that it is still open: one lit window on a dark street.",
                    },
                    chosen: true,
                },
                {
                    id: "matchbox",
                    name: { ja: "常連の机のマッチ箱", en: "A matchbox on a regular's table" },
                    feeling: {
                        ja: "昔からある店の、小さな愛着。帰りにひとつ持って帰りたくなる、刷り物の手ざわり。",
                        en: "Small affection for a long-standing shop: printed matter you would want to take home.",
                    },
                },
                {
                    id: "handwritten",
                    name: { ja: "手書きの品書き", en: "A handwritten menu" },
                    feeling: {
                        ja: "店主の人柄が見える気安さ。入る前から、カウンター越しに話しかけられている感じ。",
                        en: "The ease of seeing the owner's character, as if spoken to across the counter before you walk in.",
                    },
                },
                {
                    id: "window",
                    name: { ja: "窓辺の席から見た通り", en: "The street from a window seat" },
                    feeling: {
                        ja: "ここに座っている自分が想像できる。窓の外を眺めながら、ひと息つける場所。",
                        en: "Being able to picture yourself sitting there, catching your breath while watching the street.",
                    },
                },
            ],
        },
        commentary: {
            focus: {
                ja: "初めて行く人が、店の雰囲気と「きょう、いまから行けるか」を見て、寄るかどうかを決める。お品書きと場所は、そのあとに確かめる。",
                en: "First-time visitors look at the mood and whether they can go now, then decide whether to drop in. The menu and the way there come after.",
            },
            points: {
                ja: [
                    "最初の画面に、営業中の札・営業時間・定休日を置く。札は日本の時刻で「ただいま営業中・23時まで」「本日は閉店・あす10時から」と変わり、店に着いてから閉まっていた、をなくす。",
                    "灯りの橙は「灯っているもの」だけに使う：看板の縁、営業中の札、季節の印。字の色や広い面には使わず、画面の 5% ほどに抑える。",
                    "札は色だけに頼らない。開いているときは橙の地に塗った丸、閉まっているときは線の輪にし、文でも状態を書く。",
                    "地は純黒でなく夜の藍、字は純白でなく生成りにし、暗い地でも字がぎらつかないようにする。",
                    "主な行き先は予約でなく「道順を見る」。3名までは予約なしで入れる店なので、予約は 4 名からの欄として下に置く。",
                ],
                en: [
                    "The first screen holds the open sign, hours and closed day. The sign follows Japan time, switching between “Open now, until 11 p.m.” and “Closed for today, open tomorrow from 10 a.m.”, so nobody arrives to a closed door.",
                    "Lamp orange is used only for things that are lit: the sign's edge, the open badge and the seasonal mark. It is never used for text or large areas, and stays around 5% of the screen.",
                    "The sign does not rely on color alone: a filled dot on orange when open, an outlined ring when closed, and the state is written out.",
                    "The ground is night indigo rather than pure black, and text is unbleached white rather than pure white, so type does not glare on the dark ground.",
                    "The main action is “Get directions”, not booking. Up to three people can walk in, so reservations sit lower down, for groups of four or more.",
                ],
            },
            references: [
                {
                    label: {
                        ja: "Porchlight Coffee & Taps（Palmetto Pixel の作例）",
                        en: "Porchlight Coffee & Taps (Palmetto Pixel concept)",
                    },
                    href: "https://palmettopixel.com/work/porchlight-coffee/",
                    note: {
                        ja: "制作側の原文は、見た目を街の手描きの看板から取り、OPEN の札を実際の営業時間に合わせて「11時まで」「明日は6時半から」と出す、と説明している。架空の店で示した作例で、実在の店ではない（制作側がそう明記）。借りたのは、札が実際の時刻で「何時まで」を言う点と、見た目を店の前の看板から起こす点。昼と夜で画面を切り替える仕組みは使っていない。",
                        en: "The producer says the look comes from hand-painted street signage, and the OPEN sign follows the real hours, reading “till 11 pm” or “tomorrow at 6:30”. It is a concept for a fictional business, as the producer states. We borrowed the sign that tells real-time closing hours and the idea of taking the look from the shopfront sign. We did not borrow the day/night mode switch.",
                    },
                },
                {
                    label: { ja: "See-Scape（トロントのバー・カフェ）", en: "See-Scape (bar & café, Toronto)" },
                    href: "https://www.katiethecreative.com/see-scape",
                    note: {
                        ja: "制作側（Katie the Creative）の原文は、前のサイトでは営業時間と場所が見つけにくかったので、それを見つけやすくしたと説明している。実物（seescapeto.com、2026-12-09 に本文を取得）では、住所と電話がページの先頭にあり、営業時間は曜日ごとの一覧で下にあった。見た目は確かめていない（未確認）。借りたのは、場所と連絡先を探さずに済む所に置く点。時間を下に置く並びは使わず、ここでは最初の画面に上げた。",
                        en: "The producer (Katie the Creative) says hours and location were hard to find on the old site, so the redesign made them easy to find. On the live site (seescapeto.com, text fetched 2026-12-09) the address and phone come first and hours appear lower down as a per-day list; its appearance was not verified. We borrowed putting location and contact where nobody has to hunt. We did not keep the hours low on the page; here they move to the first screen.",
                    },
                },
            ],
        },
    },
    saas: {
        name: { ja: "Tasklane", en: "Tasklane" },
        domain: "tasklane.example",
        purpose: { ja: "タスク管理サービスの紹介ページ", en: "Landing page for a task app" },
        style: { ja: "走る車線", en: "Running lanes" },
        summary: {
            ja: "アスファルトの地に白線を引き、一人ひとりの仕事を自分の車線に置く。右端のゴールが期限で、札の位置が進み具合になる。",
            en: "White lines on an asphalt ground give each person a lane. The finish on the right is the deadline, and where a card sits shows how far along it is.",
        },
        font: { ja: "太いゴシック体（システムフォント）", en: "Heavy sans-serif (system font)" },
        palette: ["#2a2d33", "#f2f2ef", "#f5c518"],
        direction: {
            target: {
                ja: "5〜20人のチームのリーダー。いまは表計算でタスクを回していて、乗り換えを考えている。導入するには上司に説明して許可をもらう必要がある。",
                en: "Leads of teams of 5 to 20 who run tasks in a spreadsheet and are thinking of switching. To adopt a tool, they have to explain it to their manager and get approval.",
            },
            concept: { ja: "走る車線", en: "Running lanes" },
            feeling: {
                ja: "仕事が前に進んでいる手応え。一人ひとりが自分の車線で、ゴール（期限）に向かって走っている。",
                en: "The sense that work is moving forward: everyone running in their own lane towards the finish, the deadline.",
            },
            colors: [
                { hex: "#2a2d33", name: { ja: "アスファルト（地）", en: "Asphalt (ground)" }, share: 70 },
                { hex: "#f2f2ef", name: { ja: "白線（字・線）", en: "Road line (text, lines)" }, share: 25 },
                { hex: "#f5c518", name: { ja: "黄（今日動くもの・主な操作）", en: "Yellow (what moves today, main actions)" }, share: 5 },
            ],
            options: [
                {
                    id: "whiteboard",
                    name: { ja: "朝会のホワイトボード", en: "The stand-up whiteboard" },
                    feeling: {
                        ja: "朝の 5 分で、全員の「今日やること」がそろう手軽さ。ボードの前に集まる感じ。",
                        en: "How easily everyone's plan for the day lines up in five minutes, gathered around the board.",
                    },
                },
                {
                    id: "desk",
                    name: { ja: "片付いた机", en: "A tidy desk" },
                    feeling: {
                        ja: "散らかった表から解放される静けさ。必要なものだけが、決まった場所にある。",
                        en: "The calm of leaving a cluttered sheet behind: only what you need, where it belongs.",
                    },
                },
                {
                    id: "lanes",
                    name: { ja: "走る車線", en: "Running lanes" },
                    feeling: {
                        ja: "仕事が前に進んでいる手応え。一人ひとりが自分の車線で、ゴール（期限）に向かって走っている。",
                        en: "The sense that work is moving forward: everyone running in their own lane towards the deadline.",
                    },
                    chosen: true,
                },
                {
                    id: "departures",
                    name: { ja: "出発便の案内板", en: "The departures board" },
                    feeling: {
                        ja: "何が・いつ出るかが一目で分かる確かさ。遅れているものは、案内板がはっきり言ってくれる。",
                        en: "The certainty of seeing what leaves when at a glance, with delays called out plainly.",
                    },
                },
            ],
        },
        commentary: {
            focus: {
                ja: "表計算からの乗り換えを考えているチームのリーダーが、何が楽になるか・手間と費用はどれくらいか・上司に何を見せればよいかを確かめる画面。",
                en: "A team lead thinking of leaving spreadsheets checks what gets easier, how much effort and money it takes, and what to show their manager.",
            },
            points: {
                ja: [
                    "最初の画面に、人ごとの車線を置く。誰が・何を・期限までどこまで進んだかを、札の位置で見せる。表の行を読まなくても遅れが分かることを、説明より先に見せる。",
                    "黄は「今日動くもの」と主な操作にだけ使う：今日が期限の仕事、主な操作のボタン、おすすめの料金の枠と印、入力中の欄。画面の 5% ほどに抑える。",
                    "状態を色だけで伝えない。札に「今日まで」「金曜まで」「着」と書き、着いた仕事は線だけの札にする。進み具合は読み上げ用の文でも添える。",
                    "実績の数字は並べず、乗り換えの手間と値段を事実として並べる（取り込みは1回・通知は朝1通・1人 月500円）。上司に説明するとき、そのまま使える形にする。",
                    "2つ目の行き先は「上司への説明資料」。費用・乗り換えの手間・やめるときの書き出し方を1冊にまとめ、メールで受け取れるようにする。",
                ],
                en: [
                    "The first screen shows a lane per person. Who is doing what, and how close it is to the deadline, shows in where each card sits. It shows that delays are visible without reading rows before saying so.",
                    "Yellow is used only for what moves today and the main actions: work due today, the main button, the recommended plan's border and label, and the focused field. It stays around 5% of the screen.",
                    "State never relies on color alone. Cards say “due today”, “due Fri” or “arrived”, and arrived work becomes an outlined card. Progress is also given as text for screen readers.",
                    "Instead of usage figures, the page lists switching effort and price as facts (one import, one morning message, ¥500 per user a month), in a form the lead can repeat to their manager.",
                    "The second destination is “Business case for your manager”: cost, switching effort and how to export if you stop, in one document sent by email.",
                ],
            },
            references: [
                {
                    label: { ja: "Task Management App（Gr8r Studio の作例）", en: "Task Management App (Gr8r Studio case study)" },
                    href: "https://gr8rstudio.com/work/task-management-app",
                    note: {
                        ja: "制作側の原文は、一人ひとりの一覧から会社全体のタイムラインまでを1つの場所で見せ、タイムラインでは各プロジェクトが「今」と期限のあいだのどこにいるかを、期限を棒の端に置いて示す、と説明している。自社のポートフォリオ用の作例で、依頼を受けた仕事ではない（制作側がそう明記）。説明の本文は 2026-12-09 に取得したが、画面の見た目は確かめていない（未確認）。借りたのは、仕事を「今から期限まで」の線の上に置き、期限を端に置く点。ボード・カレンダーなど複数の見方の切り替えは使っていない。",
                        en: "The producer says the app shows everything from each person's list to the company timeline in one place, and the timeline shows where each project sits between now and its due date, with the due date at the end of the bar. It is a portfolio piece, not client work, as the producer states. The text was fetched on 2026-12-09; the screens were not verified. We borrowed placing work on a line from now to the deadline, with the deadline at the end. We did not borrow switching between board, calendar and other views.",
                    },
                },
                {
                    label: { ja: "Business case builder（fynk）", en: "Business case builder (fynk)" },
                    href: "https://fynk.com/en/tools/business-case/",
                    note: {
                        ja: "実物のページ（2026-12-09 に本文を取得）は、計算機では許可は取れないとして、社内で説明するための文書を作る道具を置いている。文書には、導入にかかる自分たちの側の手間、何もしないことの費用、前提にした数字が入る。また、売り手の宣伝に見える資料は割り引いて読まれる、と書いている。見た目は確かめていない（未確認）。借りたのは、リーダーが上司に渡す資料を用意し、そこに乗り換えの手間と前提を書く点。入力して数字を計算するフォームは使っていない。",
                        en: "The live page (text fetched 2026-12-09) says a calculator does not get you a yes, and offers a tool that writes the internal case instead. The document includes the effort on the buyer's side, the cost of doing nothing and the assumptions behind the figures, and the page notes that a case that looks like vendor marketing gets discounted. Its appearance was not verified. We borrowed giving the lead a document to pass to their manager, with switching effort and assumptions written out. We did not borrow the input-and-calculate form.",
                    },
                },
            ],
        },
    },
    magazine: {
        name: { ja: "THE GRID", en: "THE GRID" },
        domain: "thegrid.example",
        purpose: { ja: "カルチャー系のウェブマガジン", en: "Culture web magazine" },
        style: { ja: "切り貼りの ZINE", en: "A cut-and-paste zine" },
        summary: {
            ja: "わら半紙の地に、コピー機の黒で刷った紙片を貼る。見出しは明朝と太いゴシックの切り抜きを混ぜ、赤ペンで「何分で読めるか」に丸を付ける。",
            en: "Pieces printed in photocopier black, pasted on newsprint. Headlines mix cut-out serif and heavy sans, and a red pen circles how many minutes each story takes.",
        },
        font: { ja: "明朝体と太いゴシック体", en: "Serif with heavy sans-serif" },
        palette: ["#ebe4d3", "#1a1a1a", "#b82816"],
        direction: {
            target: {
                ja: "街のカルチャーが好きな 20 代の通勤者。行き帰りの電車でスマホを開き、数分で今週読む記事を選ぶ。",
                en: "Commuters in their twenties who love their city's culture. On the train they open their phone and pick this week's reads in a few minutes.",
            },
            concept: { ja: "切り貼りの ZINE", en: "A cut-and-paste zine" },
            feeling: {
                ja: "大きな雑誌にはない、誰かが手で作った近さ。コピー機の黒と、はみ出した赤ペン。",
                en: "The closeness of something made by hand, unlike a big glossy magazine: photocopier black and a red pen running over the edges.",
            },
            colors: [
                { hex: "#ebe4d3", name: { ja: "わら半紙（地）", en: "Newsprint (ground)" }, share: 70 },
                { hex: "#1a1a1a", name: { ja: "コピーの黒（字・紙片）", en: "Photocopy black (text, pieces)" }, share: 25 },
                { hex: "#b82816", name: { ja: "赤ペン（書き込みだけ）", en: "Red pen (markings only)" }, share: 5 },
            ],
            options: [
                {
                    id: "flyer",
                    name: { ja: "駅の掲示板のフライヤー", en: "Flyers on a station noticeboard" },
                    feeling: {
                        ja: "乗り換えの数分で、街の今週が目に飛び込んでくる。貼られたばかりの紙を見つける楽しさ。",
                        en: "The city's week jumping out during a transfer: the fun of spotting a freshly pinned flyer.",
                    },
                },
                {
                    id: "radio",
                    name: { ja: "深夜ラジオ", en: "Late-night radio" },
                    feeling: {
                        ja: "帰りの電車で、自分だけに話しかけられている近さ。今夜もやっている、という安心。",
                        en: "On the train home, the closeness of being spoken to directly, and the comfort that it is on again tonight.",
                    },
                },
                {
                    id: "zine",
                    name: { ja: "切り貼りの ZINE", en: "A cut-and-paste zine" },
                    feeling: {
                        ja: "大きな雑誌にはない、誰かが手で作った近さ。コピー機の黒と、はみ出した赤ペン。",
                        en: "The closeness of something made by hand: photocopier black and a red pen running over the edges.",
                    },
                    chosen: true,
                },
                {
                    id: "hanging",
                    name: { ja: "電車の中吊り広告", en: "Hanging train ads" },
                    feeling: {
                        ja: "見上げた一瞬で、今週号の中身がぜんぶ分かる。大きな見出しが競い合うにぎやかさ。",
                        en: "Seeing the whole issue in one upward glance: big headlines competing for attention.",
                    },
                },
            ],
        },
        commentary: {
            focus: {
                ja: "通勤の電車で数分だけ開いた人が、今週は何が載っているか・どれなら着くまでに読めるか・どれが広告かを見て、読む記事を選ぶ画面。",
                en: "Someone with a few minutes on the train checks what is in this week's issue, which story they can finish before their stop, and which ones are ads, then picks one.",
            },
            points: {
                ja: [
                    "見出しは明朝と太いゴシックの切り抜きを貼り合わせたように組む。紙片は少し傾けるが、本文と操作の部品は傾けず、読む・押すの邪魔をしない。",
                    "赤ペンは書き込みだけに使う：特集の「8分で読めます」の丸、見出しの下線、今のページの丸。読む時間を写真より先に目に入れ、降りるまでに読めるかを決めやすくする。",
                    "記事の一覧は目次の1行のように組む。ページ番号・見出し・分野・分数を横に並べ、写真は小さくして、スクロールせずに見える見出しの数を増やす。",
                    "広告の記事は「広告 PR」と字で書き、地も少し白くして、ほかの記事と色以外でも見分けられるようにする。",
                    "赤は地のわら半紙の上で 4.5:1 を超える濃さにし、灰の写真の上には字を置かない。",
                ],
                en: [
                    "Headlines are set as if cut-out serif and heavy sans pieces were pasted together. Paper pieces tilt slightly, but body text and controls stay straight so reading and tapping are not disturbed.",
                    "The red pen is used only for markings: the “8-min read” circle on the feature, the headline underline and the circle on the current page. Reading time comes before the photo, so readers can tell whether they will finish before their stop.",
                    "The story list is set like lines in a table of contents: page number, headline, section and minutes in a row, with a small photo, so more headlines fit before scrolling.",
                    "The sponsored story says “Ad · PR” in words and sits on a slightly whiter ground, so it differs from the others in more than color.",
                    "The red is dark enough for over 4.5:1 on the newsprint ground, and no text sits on the grey photos.",
                ],
            },
            references: [
                {
                    label: { ja: "Falter.at のサイト刷新（Christoph Rauscher）", en: "Falter.at relaunch (Christoph Rauscher)" },
                    href: "https://christophrauscher.de/projects/falter-relaunch/",
                    note: {
                        ja: "ウィーンの週刊紙のサイト。制作側の原文は、紙の時代のアンダーグラウンドな気風を残すため、1980年代の紙面から取ったマーキー、波線や星の小さな絵で、手作りの、ほとんど zine のような性格を出したと説明している。あわせて、速く読みやすくすることと、話題と記事の種類で探せる目次を作ることを目標にしたと書いている。実物（falter.at、2026-12-09 に本文を取得）では、記事と並んで、住所付きの店や時刻付きの催しが出ていた。見た目は確かめていない（未確認）。借りたのは、手作りの気配は小さな印と流れる帯に留め、記事の探しやすさは崩さない点。黄色の地は使っていない。",
                        en: "The site of a Vienna weekly. The designer says that to keep the paper's underground spirit, a marquee taken from 1980s print layouts, wiggly lines and small stars give it a handmade, almost zine-like character, while the goals were a faster, more accessible site and navigation by topic and content type. On the live site (falter.at, text fetched 2026-12-09), venues with addresses and events with times appear next to articles; its appearance was not verified. We borrowed keeping the handmade feel to small marks and a running band without making stories harder to find. We did not use the yellow ground.",
                    },
                },
                {
                    label: {
                        ja: "Bullet Points Monthly のサイト（dannnn による制作記）",
                        en: "Bullet Points Monthly site (write-up by its designer)",
                    },
                    href: "https://medium.com/@dwfries/designing-a-zine-for-the-web-3b5b9fb6b1ba",
                    note: {
                        ja: "月に4本の記事を出すゲーム批評の zine。制作者の原文（2020年）は、2色の画面写真がコピーした zine のページのように見える点を残したかったこと、スマホでは見出しを詰めてスクロール前に見える見出しの数を増やしたことを説明している。実物（bulletpointsmonthly.com、2026-12-09 に本文を取得）では、今月号の記事が並び、まだ出ていない記事は「Coming Soon」と出ていた。見た目は確かめていない（未確認）。借りたのは、写真をコピーの風合いにそろえることと、スマホで見える見出しの数を増やす並べ方。毎月の号を1ページに固定する作りは使っていない。",
                        en: "A games criticism zine publishing four articles a month. The designer (2020) says he wanted to keep the two-tone screenshots that look like pages of a photocopied zine, and on mobile tightened the titles so more headlines show before scrolling. On the live site (bulletpointsmonthly.com, text fetched 2026-12-09) this month's articles are listed and unpublished ones read “Coming Soon”; its appearance was not verified. We borrowed giving photos a photocopy texture and fitting more headlines on a phone screen. We did not borrow fixing each monthly issue to one page.",
                    },
                },
            ],
        },
    },
    studio: {
        name: { ja: "Studio Kasumi", en: "Studio Kasumi" },
        domain: "studio-kasumi.example",
        purpose: { ja: "写真家のポートフォリオ", en: "Photographer's portfolio" },
        style: { ja: "朝もや", en: "Morning mist" },
        summary: {
            ja: "霧の白の地に、鈍色の細い明朝。写真は上の方ほど霧に溶けるように淡くし、朝日の橙は日の光だけに使う。",
            en: "Thin slate-grey serif on a mist-white ground. Photos fade into fog towards the top, and dawn orange is used only for the light of the sun.",
        },
        font: { ja: "細い明朝体とゴシック体", en: "Light serif with sans-serif" },
        palette: ["#e6ebee", "#3d4752", "#e3a477"],
        direction: {
            target: {
                ja: "雑誌・書籍・広告の編集者やアートディレクター。撮影を頼むかどうかを、数分で決めたい。",
                en: "Magazine, book and advertising editors and art directors who want to decide in a few minutes whether to commission a shoot.",
            },
            concept: { ja: "朝もや", en: "Morning mist" },
            feeling: {
                ja: "輪郭がほどける、明け方の柔らかさ。この人の目で見た海を、少しずつ見せてもらう。",
                en: "The softness of dawn as outlines dissolve, being shown the sea through the photographer's eyes, little by little.",
            },
            colors: [
                { hex: "#e6ebee", name: { ja: "霧の白（地）", en: "Mist white (ground)" }, share: 70 },
                { hex: "#3d4752", name: { ja: "鈍色（字・線）", en: "Slate grey (text, lines)" }, share: 25 },
                { hex: "#e3a477", name: { ja: "朝日の橙（日の光だけ）", en: "Dawn orange (sunlight only)" }, share: 5 },
            ],
            options: [
                {
                    id: "gallery",
                    name: { ja: "白い壁のギャラリー", en: "A white-walled gallery" },
                    feeling: {
                        ja: "展示室を歩くような静けさ。1 枚ずつ、作品とだけ向き合える。",
                        en: "The quiet of walking through a gallery, facing one work at a time.",
                    },
                },
                {
                    id: "contact",
                    name: { ja: "コンタクトシート", en: "A contact sheet" },
                    feeling: {
                        ja: "現場の手つきが見える信頼。何を撮って、どの 1 枚を選んだかまで見せてくれる。",
                        en: "Trust from seeing how the work is done: what was shot, and which frame was chosen.",
                    },
                },
                {
                    id: "mist",
                    name: { ja: "朝もや", en: "Morning mist" },
                    feeling: {
                        ja: "輪郭がほどける、明け方の柔らかさ。この人の目で見た海を、少しずつ見せてもらう。",
                        en: "The softness of dawn as outlines dissolve, being shown the sea through the photographer's eyes, little by little.",
                    },
                    chosen: true,
                },
                {
                    id: "tide",
                    name: { ja: "潮見表", en: "A tide table" },
                    feeling: {
                        ja: "撮る時刻まで読んで動く、職人の確かさ。この人なら段取りを任せられる。",
                        en: "The reliability of a craftsperson who plans down to the hour, someone you can trust with the schedule.",
                    },
                },
                {
                    id: "hybrid",
                    name: { ja: "霞のベタ焼き（B と C を合わせた案）", en: "Contact sheet in the mist (B and C combined)" },
                    feeling: {
                        ja: "霞のように柔らかい写真を、どう撮って、どの 1 枚を選んだかまで見せてくれる誠実さ。",
                        en: "Soft, misty photos, shown honestly down to how they were shot and which frame was chosen.",
                    },
                },
            ],
        },
        commentary: {
            focus: {
                ja: "撮影を頼むかを決める編集者やアートディレクターが、作風が企画に合うか・どの分野の仕事を受けるか・納品までの期間・どう連絡するかを確かめる画面。",
                en: "An editor or art director deciding on a commission checks whether the style fits the project, which kinds of work are taken on, how long delivery takes and how to get in touch.",
            },
            points: {
                ja: [
                    "名前の「霞」から、霧の朝の海をコンセプトにした。写真の上の方を霧の白に溶かし、ページの地と写真の境目をぼかす。",
                    "見出しは写真の明るい上の方に置き、字が写真の濃いところにかからないようにする。字は純黒でなく鈍色にして、霧の地から浮きすぎないようにする。",
                    "朝日の橙は「日の光」だけに使う：写真の中の光。字や印の色には使わず、選んでいるタブは鈍色の下線と太字で示す（霧の白の上では橙の線が見えにくいため）。",
                    "作品は風景・人物・広告で絞り込めるようにし、依頼する人が自分の企画に近い分野だけを見られるようにする。",
                    "「お受けしている仕事」に分野ごとの進め方と期間（下見から納品まで約三週間など）を書き、連絡のフォームまで同じ柔らかい調子のまま続ける。",
                ],
                en: [
                    "From the name Kasumi (mist), the concept is the sea on a foggy morning. The top of each photo dissolves into mist white, blurring the edge between page and photo.",
                    "The headline sits in the light upper part of the photo so text never crosses its darker areas. Text is slate grey rather than black, so it does not jump off the misty ground.",
                    "Dawn orange is used only for sunlight: the light inside the photos. It is never used for text or markers; the selected tab gets a slate underline and bold type, because an orange line is hard to see on mist white.",
                    "Work can be filtered into landscape, portrait and commercial, so commissioners see only the kind closest to their project.",
                    "“What we shoot” gives the process and timing for each kind of work (about three weeks from scouting to delivery, for example), and the contact form keeps the same soft tone.",
                ],
            },
            references: [
                {
                    label: {
                        ja: "Byron Slater Photography（Puzzle Creative の制作）",
                        en: "Byron Slater Photography (by Puzzle Creative)",
                    },
                    href: "https://www.puzzle-creative.co.uk/post/case-study-a-gallery-first-website-for-byron-slater-photography",
                    note: {
                        ja: "制作側の原文は、写真を先に見せ、仕事を4つの分野（物・人・場所・空間）に分けて、依頼を考える人が自分の企画に合うかをすぐ見分けられるようにした、文章は短く案内に徹した、と説明している。実物（byronslater.photography、2026-12-10 に本文を取得）では、分野の名前と、20年以上の経験・拠点・依頼を受ける範囲を書いた短い文があった。見た目は確かめていない（未確認）。借りたのは、作品を分野で分けて、依頼する人が自分の企画に近いものだけを見られるようにする点。分野ごとのページを分ける作りは使っていない。",
                        en: "The producer says the site puts the photography first and organizes the work into four areas (objects, people, places, spaces) so prospective clients can quickly tell whether his style fits their project, with short copy that only guides. On the live site (byronslater.photography, text fetched 2026-12-10) there are the area names and a short text on his two decades of experience, base and the range of clients he works with; its appearance was not verified. We borrowed sorting work by kind so commissioners see only what is close to their project. We did not borrow separate pages per area.",
                    },
                },
                {
                    label: { ja: "Emily Riskas Film & Media（Echo Studios の制作）", en: "Emily Riskas Film & Media (by Echo Studios)" },
                    href: "https://echostudios.au/work/emily-riskas",
                    note: {
                        ja: "撮影監督のポートフォリオ。制作側の原文は、このサイトを「依頼のための選定の道具」とし、作品の邪魔をしないよう抑えることそのものを設計にした、問い合わせの道筋も雰囲気を壊さず、ポップアップや追いかけてくる帯は使わない、問い合わせでは企画・目的・日程を聞く、と説明している。実物のサイトは開いていない（未確認）。借りたのは、作品の調子を保ったまま連絡まで続け、相談の入口で企画の中身を書いてもらう点。動画を主役にする作りは使っていない。",
                        en: "A cinematographer's portfolio. The producer calls it a selection tool for a creative commission, where restraint is the design; the enquiry path lives inside the mood with no modals or sticky bars, and the enquiry asks about the project, goals and timeline. The live site was not opened (not verified). We borrowed keeping the tone all the way to contact and asking about the project at the enquiry. We did not borrow building the page around video.",
                    },
                },
            ],
        },
    },
    "fest-poster": {
        name: { ja: "港まち演劇祭（ポスター型）", en: "Minato Stage Festival (poster type)" },
        domain: "minato-stage.example",
        purpose: { ja: "演劇祭の公式サイト", en: "Theatre festival website" },
        style: { ja: "港の旗・演目が主役", en: "Harbor flags, shows first" },
        summary: {
            ja: "帆の白の地に紺の極太ゴシック、旗の赤を差し色に。上端に信号旗の帯を張り、演目カードには会場の旗を掲げる。",
            en: "Heavy navy sans-serif on sail white with a flag-red accent. A strip of signal flags runs along the top, and each show card flies its venue's flag.",
        },
        font: { ja: "極太のゴシック体と欧文の数字", en: "Heavy sans-serif with Latin numerals" },
        palette: ["#fbfaf6", "#14284b", "#d23a2e", "#f2c230"],
        direction: {
            target: {
                ja: "港まちと近くに住む人。演劇を年に数回観る人も、初めての人もいる。どんな演目があり、いつどの会場で、席が残っていて、いくらかを知りたい。",
                en: "People who live in or near the harbor town, from occasional theatregoers to first-timers, who want to know what is on, when and where, whether seats are left and how much it costs.",
            },
            concept: { ja: "港の旗", en: "Harbor flags" },
            feeling: {
                ja: "船が信号旗で飾られる日のような、港まちの晴れやかさ。町じゅうがお祭りになる。",
                en: "The brightness of a harbor town on a day when ships are dressed in signal flags: the whole town becomes a festival.",
            },
            colors: [
                { hex: "#fbfaf6", name: { ja: "帆の白（地）", en: "Sail white (ground)" }, share: 70 },
                { hex: "#14284b", name: { ja: "紺（字・罫線）", en: "Navy (text, rules)" }, share: 23 },
                { hex: "#d23a2e", name: { ja: "旗の赤（主な操作・選択の印）", en: "Flag red (main actions, selection)" }, share: 5 },
                { hex: "#f2c230", name: { ja: "旗の黄（旗と帯の飾りだけ）", en: "Flag yellow (flags and strip only)" }, share: 2 },
            ],
            options: [
                {
                    id: "flags",
                    name: { ja: "港の旗", en: "Harbor flags" },
                    feeling: {
                        ja: "船が信号旗で飾られる日のような、港まちの晴れやかさ。町じゅうがお祭りになる。",
                        en: "The brightness of a harbor town on a day when ships are dressed in signal flags: the whole town becomes a festival.",
                    },
                    chosen: true,
                },
                {
                    id: "warehouse",
                    name: { ja: "倉庫のステンシル", en: "Warehouse stencils" },
                    feeling: {
                        ja: "港の倉庫を劇場に変える、手づくりの熱気。荷札を書くように、公演の情報が刷られている。",
                        en: "The handmade energy of turning harbor warehouses into theatres, with show details stenciled like cargo labels.",
                    },
                },
                {
                    id: "blackout",
                    name: { ja: "開演前の暗転", en: "Blackout before curtain" },
                    feeling: {
                        ja: "客席が暗くなり、幕が上がる直前の静かな期待。暗がりの中で、題名だけに明かりが当たる。",
                        en: "The quiet anticipation as the house lights go down, with light falling only on the titles.",
                    },
                },
                {
                    id: "ticket",
                    name: { ja: "乗船券", en: "Ferry tickets" },
                    feeling: {
                        ja: "切符を手に、港へ出かけるわくわく。どの演目も 1 枚の券として、日時と乗り場（会場）がひと目で分かる。",
                        en: "The excitement of heading to the harbor ticket in hand. Each show is a ticket with its date, time and pier (venue) at a glance.",
                    },
                },
            ],
            optionsImageId: "fest",
        },
        commentary: {
            focus: {
                ja: "観に行く人が、まず演目の名前と雰囲気を見て、気になる1本を選ぶ。日程と会場は、選んだあとに確かめる。",
                en: "Visitors first look at titles and mood to pick a show that catches their eye, then check the dates and venue.",
            },
            points: {
                ja: [
                    "港の祭りを、船を信号旗で飾る「満船飾」にたとえた。錨や波の絵は使わず、旗の色と形だけで港らしさを出す。",
                    "旗の赤は、「演目を見る」のボタン・選んでいるタブとナビの下線・前売の札だけに使う（会場の旗の柄は別）。旗の黄は旗と帯の飾りだけにし、字の色にはしない（白い地では字の対比が足りないため）。",
                    "演目カードは、上端に会場の旗を掲げ、ジャンル・題名・出演団体の順に置き、会場と日程を下端にそろえる。並べて見比べるときに、目が動く場所が決まる。",
                    "会場の旗は色だけでなく柄（無地・縦の二分・斜めの二分）も変え、会場名の文字も必ず添える。白黒で見ても会場が分かる。",
                    "指す（フォーカスする）とカードが紺の地に反転する。色だけに頼らないよう、反転中も文字の太さと下線は変えない。",
                ],
                en: [
                    "The festival is likened to dressing ships overall with signal flags. No anchors or waves: the harbor feel comes from flag colors and shapes alone.",
                    "Flag red is used only for the “See the shows” button, the underlines of the selected tab and nav item, and the on-sale badge (venue flag patterns aside). Flag yellow appears only in flags and the strip, never as text, because it lacks contrast on white.",
                    "Cards fly the venue's flag at the top, then run genre, title and company, with venue and dates aligned at the bottom so the eye knows where to land.",
                    "Venue flags differ in pattern (solid, vertical split, diagonal split) as well as color, and the venue name is always written, so venues read in grayscale too.",
                    "On hover or focus the card flips to navy. Weight and underline stay the same so the state is not carried by color alone.",
                ],
            },
            references: [
                {
                    label: { ja: "Royal William Yard Festival（Studiose の制作）", en: "Royal William Yard Festival (by Studiose)" },
                    href: "https://studiose.co.uk/work/royal-william-yard-festival/",
                    note: {
                        ja: "制作側（Studiose）の原文は、会場の港の歴史に合わせて国際信号旗を使い、錨や舵輪のようなありふれた記号を避けた、1 色でも使える図形の言葉にした、と説明している。会場のステージを色分けした柵で示したともある。実物のサイトとステージの写真は開いていない（未確認）。借りたのは、港の祭りを信号旗で表し、錨のような記号に頼らない点。旗の文字（アルファベット）を組み替えてロゴにする作りは使っていない。",
                        en: "The producers (Studiose) say they used the International Code of Signals to stay true to the site's naval history, avoided clichéd anchors and ship's wheels, and made a graphic language that works in a single color; stages were identified with color-coded fencing. The live site and stage photos were not opened (not verified). We borrowed expressing a harbor festival through signal flags rather than anchor-type symbols. We did not borrow building a logo from flag letters.",
                    },
                },
                {
                    label: { ja: "Dublin Theatre Festival", en: "Dublin Theatre Festival" },
                    href: "https://www.100archive.com/projects/dublin-theatre-festival-website-2",
                    note: {
                        ja: "制作側（Bureau Bonanza）の原文は、色や画像を開催期だけに使い、通年は白黒の文字中心にした、と説明している。実物（dublintheatrefestival.ie の 2026 年版、2026-12-01 に開いて確認）では、青1色で、番組カードが「劇場名・題名・クレジット・会場と日程」の順に並び、日程が下端にそろっていた（制作記録の2023年版とは別の版）。ここから借りたのは、色を1色に絞って文字の強弱で階層を作る点と、日程を下端にそろえる点。開催期ごとに色を替える仕組みは使っていない。",
                        en: "The producers (Bureau Bonanza) say color and imagery are used only during the festival, with a black-and-white type-led scheme year-round. The live 2026 site (dublintheatrefestival.ie, viewed 2026-12-01; a different edition from the 2023 write-up) uses one blue, with cards ordered theatre, title, credit, then venue and dates aligned at the bottom. We borrowed the single-color hierarchy and the bottom-aligned dates. We did not borrow the per-season color swap.",
                    },
                },
            ],
            sibling: "fest-timetable",
        },
    },
    "fest-timetable": {
        name: { ja: "港まち演劇祭（番組表型）", en: "Minato Stage Festival (timetable type)" },
        domain: "minato-stage.example",
        purpose: { ja: "演劇祭の公式サイト", en: "Theatre festival website" },
        style: { ja: "港の旗・日時が主役", en: "Harbor flags, times first" },
        summary: {
            ja: "ポスター型と同じ「港の旗」で、日付ごとに時刻順の表を組む。会場は旗の色と柄と名前で示し、時刻は太い欧文の数字でそろえる。",
            en: "The same harbor-flag concept as the poster type, with one time-ordered table per day. Venues are shown by flag color, pattern and name, and times are set in bold, aligned Latin numerals.",
        },
        font: { ja: "ゴシック体と等幅の欧文数字", en: "Sans-serif with tabular Latin numerals" },
        palette: ["#fbfaf6", "#14284b", "#d23a2e", "#f2c230"],
        direction: {
            target: {
                ja: "港まちと近くに住む人。演劇を年に数回観る人も、初めての人もいる。どんな演目があり、いつどの会場で、席が残っていて、いくらかを知りたい。",
                en: "People who live in or near the harbor town, from occasional theatregoers to first-timers, who want to know what is on, when and where, whether seats are left and how much it costs.",
            },
            concept: { ja: "港の旗", en: "Harbor flags" },
            feeling: {
                ja: "船が信号旗で飾られる日のような、港まちの晴れやかさ。町じゅうがお祭りになる。",
                en: "The brightness of a harbor town on a day when ships are dressed in signal flags: the whole town becomes a festival.",
            },
            colors: [
                { hex: "#fbfaf6", name: { ja: "帆の白（地）", en: "Sail white (ground)" }, share: 70 },
                { hex: "#14284b", name: { ja: "紺（字・罫線）", en: "Navy (text, rules)" }, share: 23 },
                { hex: "#d23a2e", name: { ja: "旗の赤（主な操作・選択の印）", en: "Flag red (main actions, selection)" }, share: 5 },
                { hex: "#f2c230", name: { ja: "旗の黄（旗と帯の飾りだけ）", en: "Flag yellow (flags and strip only)" }, share: 2 },
            ],
            options: [
                {
                    id: "flags",
                    name: { ja: "港の旗", en: "Harbor flags" },
                    feeling: {
                        ja: "船が信号旗で飾られる日のような、港まちの晴れやかさ。町じゅうがお祭りになる。",
                        en: "The brightness of a harbor town on a day when ships are dressed in signal flags: the whole town becomes a festival.",
                    },
                    chosen: true,
                },
                {
                    id: "warehouse",
                    name: { ja: "倉庫のステンシル", en: "Warehouse stencils" },
                    feeling: {
                        ja: "港の倉庫を劇場に変える、手づくりの熱気。荷札を書くように、公演の情報が刷られている。",
                        en: "The handmade energy of turning harbor warehouses into theatres, with show details stenciled like cargo labels.",
                    },
                },
                {
                    id: "blackout",
                    name: { ja: "開演前の暗転", en: "Blackout before curtain" },
                    feeling: {
                        ja: "客席が暗くなり、幕が上がる直前の静かな期待。暗がりの中で、題名だけに明かりが当たる。",
                        en: "The quiet anticipation as the house lights go down, with light falling only on the titles.",
                    },
                },
                {
                    id: "ticket",
                    name: { ja: "乗船券", en: "Ferry tickets" },
                    feeling: {
                        ja: "切符を手に、港へ出かけるわくわく。どの演目も 1 枚の券として、日時と乗り場（会場）がひと目で分かる。",
                        en: "The excitement of heading to the harbor ticket in hand. Each show is a ticket with its date, time and pier (venue) at a glance.",
                    },
                },
            ],
            optionsImageId: "fest",
        },
        commentary: {
            focus: {
                ja: "予定を決めている人が、日付を選んで、その日に観られる公演を時刻順に見比べ、行ける組み合わせを決める。",
                en: "Visitors who are planning pick a day, compare the shows on it in time order, and decide on a combination they can attend.",
            },
            points: {
                ja: [
                    "日付のタブを最初に置き、選んだ日の公演だけを時刻順の行で見せる。演目名より先に「何時から」が目に入る。",
                    "行は「時刻・会場・演目と団体・残席」の順に固定し、時刻と残席は等幅の数字でそろえる。縦に目を動かすだけで比べられる。",
                    "会場は旗で区別する。色だけでなく柄（無地・縦の二分・斜めの二分）も変え、会場名の文字も必ず添える。白黒で見ても、どの会場か読める。",
                    "狭い画面では、1行を縦に積み替え、時刻を各行の先頭に残す。",
                ],
                en: [
                    "Day tabs come first and only the chosen day's shows appear, in time order, so “what time” is seen before the title.",
                    "Each row runs time, venue, title and company, then seats left, with time and seats in tabular numerals so the eye can scan down the columns.",
                    "Venues are marked by flags that differ in pattern as well as color, and the venue name is always written out, so it still reads in grayscale.",
                    "On narrow screens each row stacks, keeping the time at the head of the row.",
                ],
            },
            references: [
                {
                    label: { ja: "Royal William Yard Festival（Studiose の制作）", en: "Royal William Yard Festival (by Studiose)" },
                    href: "https://studiose.co.uk/work/royal-william-yard-festival/",
                    note: {
                        ja: "制作側（Studiose）の原文は、会場の港の歴史に合わせて国際信号旗を使い、錨や舵輪のようなありふれた記号を避けた、1 色でも使える図形の言葉にした、と説明している。会場のステージを色分けした柵で示したともある。実物のサイトとステージの写真は開いていない（未確認）。借りたのは、会場ごとに旗の色を決めて、会場を見分けやすくする点。ここでは色に加えて旗の柄も変え、会場名の文字も添えている。",
                        en: "The producers (Studiose) say they used the International Code of Signals to stay true to the site's naval history, avoided clichéd anchors and ship's wheels, and made a graphic language that works in a single color; stages were identified with color-coded fencing. The live site and stage photos were not opened (not verified). We borrowed giving each venue its own flag color so venues are easy to tell apart. Here the flags also differ in pattern, and the venue name is always written out.",
                    },
                },
                {
                    label: { ja: "Landestheater Detmold", en: "Landestheater Detmold" },
                    href: "https://www.red-dot.org/de/project/landestheater-detmold-41181",
                    note: {
                        ja: "Red Dot の紹介文（制作は m.i.r. media）は、利用者の関心が公演カレンダーに集まっているという調査結果から、カレンダーを中心のナビゲーションにして、メニューを減らした、と説明している。実物の画面は、開いても描画が固まって取得できず、確かめられていない（未確認）。ここでは、原文の「カレンダーを主役にする」という判断だけを使い、見た目は参考にしていない。",
                        en: "Red Dot's project page (design by m.i.r. media) says research showed visitors focus on the event calendar, so the calendar became the central navigation with a reduced menu. We could not capture the live site (it froze when opened), so its appearance is unverified. Only the decision to make the calendar the lead is used; its look is not referenced.",
                    },
                },
            ],
            sibling: "fest-poster",
        },
    },
};

export const isCatalogConceptId = (value: string): value is CatalogConceptId =>
    (CATALOG_CONCEPT_IDS as readonly string[]).includes(value);
