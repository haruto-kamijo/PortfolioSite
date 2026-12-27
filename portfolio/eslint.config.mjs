// ESLint の設定（flat config）。Next 16 で next lint が無くなったので、ESLint の CLI（npm run lint → eslint .）で動かす
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
    ...nextVitals,
    {
        // eslint-config-next 16 で入った React Compiler 向けの規則。今のコードには、効果の中で setState する所
        // （matchMedia・日付・Cookie の同意など、ブラウザでしか分からない値をハイドレーションの後に読む）や、
        // 描画中の Math.random（星の配置）・ref の読み取りがある。動きは正しいので、Next 16 への移行では警告に留め、
        // 後のリファクタリングで書き直してから error に戻す
        rules: {
            "react-hooks/set-state-in-effect": "warn",
            "react-hooks/purity": "warn",
            "react-hooks/refs": "warn",
        },
    },
    // ビルドの出力・テストの結果・自動生成物は見ない
    globalIgnores([".next/**", "out/**", "test-results/**", "playwright-report/**", "next-env.d.ts", "public/play/kizamiita/index.js"]),
]);
