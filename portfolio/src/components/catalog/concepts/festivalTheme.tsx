// src/components/catalog/concepts/festivalTheme.tsx
import React from "react";
import type { VenueId } from "./festivalData";

/**
 * 港まち演劇祭のコンセプト「港の旗」。ポスター型と番組表型で共通に使う色・字・旗。
 * 船が信号旗で飾られる日のように、帆の白の地に紺の字、旗の赤を差し色にする（70:25:5）。
 * 旗の黄は会場の旗と飾りの帯だけに使い、字には使わない（白地では字の対比が足りないため）
 */
export const SAIL = "#fbfaf6";
export const NAVY = "#14284b";
export const FLAG_RED = "#d23a2e";
export const FLAG_YELLOW = "#f2c230";

export const GOTHIC = '"Hiragino Kaku Gothic ProN", "Hiragino Sans", "Yu Gothic", "Noto Sans JP", system-ui, sans-serif';
/** 日付と時刻の数字。欧文の太い書体で、等幅にそろえて使う */
export const NUMERALS = '"Helvetica Neue", Arial, "Hiragino Sans", "Yu Gothic", sans-serif';

/** 会場ごとの旗の柄。色に加えて柄も変え、色だけに頼らずに見分けられるようにする */
const FLAG_PATTERNS: Record<VenueId, string> = {
    warehouse: NAVY,
    kaze: `linear-gradient(90deg, ${FLAG_RED} 0 50%, ${SAIL} 50% 100%)`,
    pier: `linear-gradient(135deg, ${FLAG_YELLOW} 0 50%, ${NAVY} 50% 100%)`,
};

/** 会場の小さな旗。会場名の文字と必ず一緒に使う（旗は飾りなので読み上げない） */
export const VenueFlag = ({ venue, className = "h-3.5 w-5 border border-[#14284b]" }: { venue: VenueId; className?: string }) => (
    <span aria-hidden className={`inline-block shrink-0 ${className}`} style={{ background: FLAG_PATTERNS[venue] }} />
);

/** 上端に張る旗の帯。満船飾のように、色の違う旗を並べる */
export const FlagLine = ({ className = "h-3" }: { className?: string }) => {
    const flags = [FLAG_RED, SAIL, NAVY, FLAG_YELLOW, NAVY, SAIL, FLAG_RED, FLAG_YELLOW];
    return (
        <div aria-hidden className={`flex ${className}`}>
            {[...flags, ...flags].map((color, i) => (
                <span key={i} className="flex-1" style={{ background: color }} />
            ))}
        </div>
    );
};
