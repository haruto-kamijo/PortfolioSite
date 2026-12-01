import test from "node:test";
import assert from "node:assert/strict";
import { parseCodexUsage } from "./codexUsage";
const sample = () => ({version:1,provider:"codex",timezone:"Asia/Tokyo",generated_at:"2026-12-01T12:00:00Z",scope:"available-native-local-history",crossMachineDeduplication:false,
    sources:[{machine:"mac",updated:"2026-12-01T12:00:00Z",coverageEstablished:true,incompleteRequestCount:0}],
    daily:[{date:"2026-12-01",inputTokens:100,outputTokens:20,cacheReadTokens:80,reasoningTokens:null,totalTokens:120}],
    totals:{inputTokens:100,outputTokens:20,cacheReadTokens:80,reasoningTokens:null,totalTokens:120}});
test("preserves unknowns and filters private fields",()=>{
    const parsed=parseCodexUsage({...sample(),projects:["private"]});
    assert.equal(parsed?.totals.reasoningTokens,null);
    assert.ok(!JSON.stringify(parsed).includes("private"));
});
test("rejects duplicate days, invalid dates, and unreconciled totals",()=>{
    const a=sample();a.daily.push({...a.daily[0]});assert.equal(parseCodexUsage(a),null);
    const b=sample();b.daily[0].date="2026-02-30";assert.equal(parseCodexUsage(b),null);
    const c=sample();c.totals.totalTokens++;assert.equal(parseCodexUsage(c),null);
});
test("rejects cache double-counting and duplicate sources",()=>{
    const a=sample();a.totals.cacheReadTokens=200;assert.equal(parseCodexUsage(a),null);
    const b=sample();b.sources.push({...b.sources[0]});assert.equal(parseCodexUsage(b),null);
});
