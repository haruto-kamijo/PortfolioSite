import { getAdminDb } from "@/lib/firebase/admin";
import { CODEX_USAGE_DOC_ID, parseCodexUsage, type CodexUsage } from "./codexUsage";
import { isBuildPhase } from "./isBuildPhase";

export async function getCodexUsage(): Promise<CodexUsage | null> {
    const db = getAdminDb();
    if (!db) return null;
    try {
        const snap = await db.collection("stats").doc(CODEX_USAGE_DOC_ID).get();
        return snap.exists ? parseCodexUsage(snap.data()) : null;
    } catch (error) {
        if (isBuildPhase()) return null;
        throw error;
    }
}
