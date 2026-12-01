// Default dry-run. Publish only explicit, validated, project-free aggregates.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { CODEX_USAGE_DOC_ID, parseCodexUsage } from "../src/lib/content/codexUsage";

async function main() {
    const args = process.argv.slice(2);
    const from = args.indexOf("--from");
    for (let i = 0; i < args.length; i++) {
        if (args[i] === "--run") continue;
        if (args[i] === "--from" && args[i+1] && !args[i+1].startsWith("--")) { i++; continue; }
        throw new Error("Usage: --from file [--run]");
    }
    if (args.filter(a => a === "--from").length > 1) throw new Error("Duplicate --from");
    const raw = from >= 0 ? readFileSync(args[from+1], "utf8") : execFileSync(process.env.PYTHON ?? "python", ["-I", join(homedir(), "Documents", "Programming", "claude-usage-log", "codex_usage.py")], {encoding:"utf8"});
    const doc = parseCodexUsage(JSON.parse(raw));
    if (!doc || !doc.daily.length) throw new Error("Invalid or empty Codex export");
    if (!doc.sources.some(s => s.machine === "mac") || !doc.sources.some(s => s.machine === "windows")) throw new Error("Both machine snapshots are required");
    console.log(JSON.stringify(doc, null, 2));
    if (!args.includes("--run")) { console.log("dry-run: stats/codexUsage is unchanged"); return; }
    if (existsSync(".env.local")) process.loadEnvFile(".env.local");
    process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR = "false";
    process.env.FIREBASE_PROJECT_ID ??= "portfoliosite-b12da";
    if (!process.env.GOOGLE_APPLICATION_CREDENTIALS && !process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
        const adc = process.env.APPDATA ? join(process.env.APPDATA,"gcloud","application_default_credentials.json") : join(homedir(),".config","gcloud","application_default_credentials.json");
        if (!existsSync(adc)) throw new Error("No existing ADC credentials");
        process.env.GOOGLE_APPLICATION_CREDENTIALS = adc;
    }
    const { getAdminDb } = await import("../src/lib/firebase/admin");
    const db = getAdminDb();
    if (!db) throw new Error("Firestore unavailable");
    await db.collection("stats").doc(CODEX_USAGE_DOC_ID).set(doc);
    console.log("Updated stats/codexUsage");
}
main().catch(err => { console.error(err instanceof Error ? err.message : err); process.exitCode=1; });
