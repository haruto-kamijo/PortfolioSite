export const CODEX_USAGE_DOC_ID = "codexUsage";
const keys = ["inputTokens", "outputTokens", "cacheReadTokens", "reasoningTokens", "totalTokens"] as const;
type Counts = Record<(typeof keys)[number], number | null>;
export type CodexUsage = {
    version: 1;
    provider: "codex";
    timezone: "Asia/Tokyo";
    generated_at: string;
    scope: "available-native-local-history";
    crossMachineDeduplication: false;
    sources: { machine: string; updated: string; coverageEstablished: boolean; incompleteRequestCount: number }[];
    daily: (Counts & { date: string })[];
    totals: Counts;
};
const object = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const count = (v: unknown) => Number.isSafeInteger(v) && (v as number) >= 0;
const timestamp = (v: unknown) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}T/.test(v) && Number.isFinite(Date.parse(v));
const counts = (v: unknown): v is Counts & Record<string, unknown> => object(v) && keys.every(k => v[k] === null || count(v[k])) &&
    count(v.inputTokens) && count(v.outputTokens) && v.totalTokens === (v.inputTokens as number) + (v.outputTokens as number) &&
    (v.cacheReadTokens === null || (v.cacheReadTokens as number) <= (v.inputTokens as number)) &&
    (v.reasoningTokens === null || (v.reasoningTokens as number) <= (v.outputTokens as number));

export function parseCodexUsage(value: unknown): CodexUsage | null {
    if (!object(value) || value.version !== 1 || value.provider !== "codex" || value.timezone !== "Asia/Tokyo" ||
        value.scope !== "available-native-local-history" || value.crossMachineDeduplication !== false || !timestamp(value.generated_at) ||
        !counts(value.totals) || !Array.isArray(value.daily) || !Array.isArray(value.sources) || !value.sources.length) return null;
    if (!value.sources.every(s => object(s) && ["mac", "windows"].includes(s.machine as string) && timestamp(s.updated) &&
        typeof s.coverageEstablished === "boolean" && count(s.incompleteRequestCount))) return null;
    if (new Set(value.sources.map(s => s.machine)).size !== value.sources.length) return null;
    if (!value.daily.every(d => counts(d) && object(d) && typeof d.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d.date) &&
        Number.isFinite(Date.parse(d.date)) && new Date(d.date).toISOString().slice(0, 10) === d.date)) return null;
    if (new Set(value.daily.map(d => d.date)).size !== value.daily.length) return null;
    for (const k of keys) {
        const expected = value.daily.some(d => d[k] === null) ? null : value.daily.reduce((sum, d) => sum + d[k], 0);
        if (value.totals[k] !== expected) return null;
    }
    // Explicit allow-list: discard unknown fields before publication.
    const select = (v: Counts): Counts => Object.fromEntries(keys.map(k => [k, v[k]])) as Counts;
    return { version: 1, provider: "codex", timezone: "Asia/Tokyo", generated_at: value.generated_at as string,
        scope: "available-native-local-history", crossMachineDeduplication: false,
        sources: value.sources.map(s => ({machine:s.machine, updated:s.updated, coverageEstablished:s.coverageEstablished, incompleteRequestCount:s.incompleteRequestCount})),
        daily: value.daily.map(d => ({date:d.date, ...select(d)})).sort((a,b) => a.date.localeCompare(b.date)), totals: select(value.totals) };
}
