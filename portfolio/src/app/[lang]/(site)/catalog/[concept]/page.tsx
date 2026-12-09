// src/app/[lang]/(site)/catalog/[concept]/page.tsx
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogNav } from "@/components/catalog/CatalogNav";
import { CatalogViewer } from "@/components/catalog/CatalogViewer";
import { CONCEPT_VIEWS } from "@/components/catalog/concepts";
import { CATALOG_CONCEPTS, CATALOG_CONCEPT_IDS, isCatalogConceptId } from "@/lib/catalog/concepts";
import { CATALOG_PARTS, CatalogPartId } from "@/lib/catalog/parts";
import { catalogFramePath } from "@/lib/catalog/widths";
import { getDictionary } from "@/lib/dictionary";
import { DEFAULT_LOCALE, alternatesFor, isLocale, localizePath, pick, pickList } from "@/lib/i18n";
import { openGraphFor } from "@/lib/metadata";

type Props = { params: Promise<{ lang: string; concept: string }> };

const langOf = (params: Awaited<Props["params"]>) => (isLocale(params.lang) ? params.lang : DEFAULT_LOCALE);

/** 見本のページは決まった4つだけ。それ以外の名前は 404 にする */
export const dynamicParams = false;

export const generateStaticParams = () => CATALOG_CONCEPT_IDS.map((concept) => ({ concept }));

export const generateMetadata = async (props: Props): Promise<Metadata> => {
    const params = await props.params;
    if (!isCatalogConceptId(params.concept)) return {};
    const lang = langOf(params);
    const concept = CATALOG_CONCEPTS[params.concept];
    const path = `/catalog/${params.concept}`;
    return {
        title: `${pick(concept.name, lang)}${lang === "ja" ? `（${pick(concept.style, lang)}）` : ` (${pick(concept.style, lang)})`} | ${getDictionary(lang).meta.catalog}`,
        description: pick(concept.summary, lang),
        alternates: alternatesFor(path, lang),
        openGraph: openGraphFor(path, lang),
    };
};

export default async function CatalogConceptPage(props: Props) {
    const params = await props.params;
    if (!isCatalogConceptId(params.concept)) notFound();
    const id = params.concept;
    const lang = langOf(params);
    const t = getDictionary(lang).catalog;
    const concept = CATALOG_CONCEPTS[id];
    const { samples } = CONCEPT_VIEWS[id];

    // 横の一覧と、ページの中の名前の吹き出しに出す文言。英語のページでは英語名だけにする
    const parts = (Object.keys(samples) as CatalogPartId[]).map((partId) => ({
        id: partId,
        name: pick(CATALOG_PARTS[partId].name, lang),
        sub: lang === "ja" ? CATALOG_PARTS[partId].name.en : "",
        href: localizePath(`/catalog/parts#${partId}`, lang),
    }));

    const index = CATALOG_CONCEPT_IDS.indexOf(id);
    const prev = CATALOG_CONCEPT_IDS[(index - 1 + CATALOG_CONCEPT_IDS.length) % CATALOG_CONCEPT_IDS.length];
    const next = CATALOG_CONCEPT_IDS[(index + 1) % CATALOG_CONCEPT_IDS.length];

    // コンセプトから作り直した見本では、流派の代わりにターゲットとコンセプトを出す（下の direction）
    const facts = [
        { label: t.purpose, value: pick(concept.purpose, lang) },
        ...(concept.direction ? [] : [{ label: t.style, value: pick(concept.style, lang) }]),
        { label: t.font, value: pick(concept.font, lang) },
    ];
    const direction = concept.direction;

    return (
        <div className="mx-auto max-w-6xl px-5 py-12 sm:py-24">
            <CatalogNav lang={lang} active="pages" />

            <Link href={localizePath("/catalog", lang)} className="text-xs tracking-wider text-white/50 hover:text-cyan-200">
                ← {t.back}
            </Link>
            <h1 className="mt-4 text-2xl text-white sm:text-3xl">{pick(concept.name, lang)}</h1>
            <p className="mt-1 text-[11px] tracking-wider text-white/40">{t.fictional}</p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300">{pick(concept.summary, lang)}</p>

            {direction && (
                <dl className="mt-8 grid max-w-4xl gap-x-10 gap-y-5 text-sm sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                    <div className="sm:col-span-2">
                        <dt className="text-[11px] tracking-[0.2em] text-cyan-100/60">{t.directionTarget}</dt>
                        <dd className="mt-1 leading-relaxed text-slate-200">{pick(direction.target, lang)}</dd>
                    </div>
                    <div>
                        <dt className="text-[11px] tracking-[0.2em] text-cyan-100/60">{t.directionConcept}</dt>
                        <dd className="mt-1 text-lg text-white">{pick(direction.concept, lang)}</dd>
                    </div>
                    <div>
                        <dt className="text-[11px] tracking-[0.2em] text-cyan-100/60">{t.directionFeeling}</dt>
                        <dd className="mt-1 leading-relaxed text-slate-200">{pick(direction.feeling, lang)}</dd>
                    </div>
                    <div className="sm:col-span-2">
                        <dt className="text-[11px] tracking-[0.2em] text-cyan-100/60">{t.directionColors}</dt>
                        <dd className="mt-2">
                            <div aria-hidden="true" className="flex h-3 max-w-md overflow-hidden rounded-sm border border-white/15">
                                {direction.colors.map((c) => (
                                    <span key={c.hex} style={{ background: c.hex, width: `${c.share}%` }} />
                                ))}
                            </div>
                            <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-300">
                                {direction.colors.map((c) => (
                                    <li key={c.hex} className="flex items-center gap-1.5">
                                        <span className="h-3 w-3 rounded-full border border-white/20" style={{ background: c.hex }} />
                                        {pick(c.name, lang)} {c.share}%<span className="font-mono text-[10px] text-slate-500">{c.hex}</span>
                                    </li>
                                ))}
                            </ul>
                        </dd>
                    </div>
                </dl>
            )}

            <dl className="mb-10 mt-6 flex flex-wrap gap-x-8 gap-y-3 text-xs">
                {facts.map((f) => (
                    <div key={f.label}>
                        <dt className="tracking-[0.2em] text-cyan-100/60">{f.label}</dt>
                        <dd className="mt-1 text-slate-200">{f.value}</dd>
                    </div>
                ))}
                {!direction && (
                    <div>
                        <dt className="tracking-[0.2em] text-cyan-100/60">{t.palette}</dt>
                        <dd className="mt-1 flex gap-2">
                            {concept.palette.map((color) => (
                                <span key={color} className="flex items-center gap-1 font-mono text-[10px] text-slate-400">
                                    <span className="h-3.5 w-3.5 rounded-full border border-white/20" style={{ background: color }} />
                                    {color}
                                </span>
                            ))}
                        </dd>
                    </div>
                )}
            </dl>

            <CatalogViewer
                concept={id}
                domain={concept.domain}
                parts={parts}
                frameSrc={localizePath(catalogFramePath(id), lang)}
                texts={{
                    previewLabel: t.previewLabel.replace("{name}", pick(concept.name, lang)),
                    frameTitle: t.frameTitle.replace("{name}", pick(concept.name, lang)),
                    modeLabel: t.modeLabel,
                    modePage: t.modePage,
                    modeParts: t.modeParts,
                    hintPage: t.hintPage,
                    hintPointer: t.hintPointer,
                    hintTouch: t.hintTouch,
                    partsOnPage: t.partsOnPage,
                    openInParts: t.openInParts,
                    widthLabel: t.widthLabel,
                    widths: { fit: t.widthFit, pc: t.widthPc, tablet: t.widthTablet, phone: t.widthPhone },
                    widthScaled: t.widthScaled,
                }}
            />

            {direction?.options && (
                <section aria-labelledby="catalog-options" className="mt-12">
                    <h2 id="catalog-options" className="text-lg text-white">
                        {t.optionsHeading}
                    </h2>
                    <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
                        {t.optionsLead}
                        {t.optionsImageNote && <span className="text-slate-400"> {t.optionsImageNote}</span>}
                    </p>
                    <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                        {direction.options.map((option) => {
                            const src = `/catalog/options/${direction.optionsImageId ?? id}-${option.id}.webp`;
                            return (
                                <li key={option.id}>
                                    {/* 縮めると字が読めないので、押すと元の大きさの画像を開く */}
                                    <a
                                        href={src}
                                        target="_blank"
                                        rel="noopener"
                                        className={`block overflow-hidden rounded-md border ${option.chosen ? "border-cyan-200" : "border-white/15 hover:border-white/40"}`}
                                    >
                                        <Image
                                            src={src}
                                            alt={`${pick(option.name, lang)}${option.chosen ? `（${t.optionChosen}）` : ""}`}
                                            width={600}
                                            height={1240}
                                            sizes="(min-width: 640px) 25vw, 50vw"
                                            unoptimized
                                            className="h-auto w-full"
                                        />
                                    </a>
                                    <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-white">
                                        {pick(option.name, lang)}
                                        {option.chosen && (
                                            <span className="rounded-full border border-cyan-200 px-2 py-0.5 text-[10px] tracking-wider text-cyan-100">
                                                {t.optionChosen}
                                            </span>
                                        )}
                                    </p>
                                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{pick(option.feeling, lang)}</p>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            )}

            {concept.commentary && (
                <section aria-labelledby="catalog-commentary" className="mt-12 max-w-3xl">
                    <h2 id="catalog-commentary" className="text-lg text-white">
                        {t.commentaryHeading}
                    </h2>
                    <h3 className="mt-6 text-[11px] tracking-[0.2em] text-cyan-100/60">{t.commentaryFocus}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-200">{pick(concept.commentary.focus, lang)}</p>

                    <h3 className="mt-8 text-[11px] tracking-[0.2em] text-cyan-100/60">{t.commentaryPoints}</h3>
                    <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-300">
                        {pickList(concept.commentary.points, lang).map((point) => (
                            <li key={point}>{point}</li>
                        ))}
                    </ul>

                    <h3 className="mt-8 text-[11px] tracking-[0.2em] text-cyan-100/60">{t.commentaryReferences}</h3>
                    <ul className="mt-2 space-y-4">
                        {concept.commentary.references.map((ref) => (
                            <li key={ref.href} className="text-sm leading-relaxed text-slate-300">
                                <a
                                    href={ref.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-cyan-200 underline-offset-4 hover:underline"
                                >
                                    {pick(ref.label, lang)} ↗
                                </a>
                                <p className="mt-1">{pick(ref.note, lang)}</p>
                            </li>
                        ))}
                    </ul>

                    {concept.commentary.sibling && (
                        <p className="mt-8 text-sm text-slate-300">
                            {t.commentarySibling}
                            <Link
                                href={localizePath(`/catalog/${concept.commentary.sibling}`, lang)}
                                className="text-cyan-200 underline-offset-4 hover:underline"
                            >
                                {pick(CATALOG_CONCEPTS[concept.commentary.sibling].name, lang)} →
                            </Link>
                        </p>
                    )}
                </section>
            )}

            <nav className="mt-12 flex justify-between gap-4 text-xs tracking-wider">
                <Link href={localizePath(`/catalog/${prev}`, lang)} className="text-white/60 hover:text-cyan-200">
                    ← {t.prev}
                    {pick(CATALOG_CONCEPTS[prev].name, lang)}
                </Link>
                <Link href={localizePath(`/catalog/${next}`, lang)} className="text-right text-white/60 hover:text-cyan-200">
                    {t.next}
                    {pick(CATALOG_CONCEPTS[next].name, lang)} →
                </Link>
            </nav>
        </div>
    );
}
