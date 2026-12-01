import { Panel } from "@/components/ui/Panel";
import type { CodexUsage } from "@/lib/content/codexUsage";
import type { Locale } from "@/lib/i18n";

export function CodexUsagePanel({ usage, lang }: {usage: CodexUsage; lang: Locale}) {
    const ja = lang === "ja";
    const number = (n: number | null) => n === null ? (ja ? "未取得" : "Unavailable") : new Intl.NumberFormat(lang).format(n);
    const date = (s: string) => new Intl.DateTimeFormat(lang, {dateStyle:"medium", timeStyle:"short", timeZone:"Asia/Tokyo"}).format(new Date(s));
    const labels = ja ? ["合計トークン", "入力", "出力", "キャッシュ入力（入力の内数）"] : ["Total tokens", "Input", "Output", "Cached input (included in input)"];
    const values = [usage.totals.totalTokens, usage.totals.inputTokens, usage.totals.outputTokens, usage.totals.cacheReadTokens];
    return <Panel className="p-6 sm:col-span-2">
        <h2 className="text-sm tracking-[0.24em] text-cyan-200/80">{ja ? "Codex の利用状況" : "CODEX ACTIVITY"}</h2>
        <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {labels.map((label,i) => <div key={label}><dt className="text-xs text-slate-400">{label}</dt><dd className="mt-1 text-xl tabular-nums text-white">{number(values[i])}</dd></div>)}
        </dl>
        <div className="mt-5 overflow-x-auto"><table className="w-full text-right text-xs tabular-nums text-slate-300">
            <caption className="mb-2 text-left text-slate-400">{ja ? "直近の記録日（日本時間）" : "Recent recorded days (JST)"}</caption>
            <thead><tr>{(ja ? ["日付", "合計", "入力", "出力"] : ["Date", "Total", "Input", "Output"]).map(s => <th key={s} className="px-2 py-1 font-normal">{s}</th>)}</tr></thead>
            <tbody>{usage.daily.slice(-7).reverse().map(d => <tr key={d.date}><th scope="row" className="px-2 py-1 font-normal">{d.date}</th>{[d.totalTokens,d.inputTokens,d.outputTokens].map((v,i) => <td key={i} className="px-2 py-1">{number(v)}</td>)}</tr>)}</tbody>
        </table></div>
        <p className="mt-4 text-xs text-slate-400">{usage.sources.map(s => `${s.machine === "mac" ? "Mac" : "Windows"}: ${date(s.updated)} JST${s.coverageEstablished && !s.incompleteRequestCount ? "" : (ja ? "（集計範囲に未確認・欠損あり）" : " (incomplete coverage)")}`).join(" / ")}</p>
        <p className="mt-3 text-[11px] leading-relaxed text-slate-500">{ja ? "各 PC に残る Codex の記録を集計しています。キャッシュ入力は入力に含まれます。クラウド実行や失われた記録は含まれず、端末間で複製したログの重複排除はしていません。" : "Totals from available Codex records on each PC. Cached input is included in input. Cloud runs and missing records are excluded; copied logs across machines are not deduplicated."}</p>
    </Panel>;
}
