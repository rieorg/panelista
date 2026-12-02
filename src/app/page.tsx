"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useApp } from "@/components/app-provider";
import { Pany } from "@/components/pany";
import { Avatar, VerifiedBadge } from "@/components/ui";
import { CATEGORY_LABELS } from "@/lib/i18n";
import type { Profile } from "@/lib/types";

// Where the three cards float on the stage (lg and up), and their rank badge colors (gold, silver, bronze).
const SPOTS = ["lg:top-16 lg:-left-7", "lg:top-[236px] lg:-right-8", "lg:bottom-9 lg:left-3"];
const MEDALS = ["bg-star", "bg-line", "bg-[#f0d9c8]"];

type Top = Pick<Profile, "uid" | "name" | "photoURL" | "verified" | "evalRatingAvg" | "evalRatingCount" | "completedCount" | "categories">;

export default function Home() {
  const { t, user } = useApp();
  // The same CDN-cached list /evaluators uses, already sorted by rank: the first three that have ratings.
  // If it fails, the stage shows only the scene and Pany.
  const [top, setTop] = useState<Top[]>([]);
  useEffect(() => {
    fetch("/api/evaluators")
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: Top[]) => setTop(rows.filter((p) => p.evalRatingCount > 0).slice(0, 3)))
      .catch(() => {});
  }, []);
  // Pany walks through the three steps: a tip, a hello, then the certificate.
  const steps = [
    ["how1T", "how1", "tip"],
    ["how2T", "how2", "wave"],
    ["how3T", "how3", "certificate"],
  ] as const;
  const beHref = user ? "/me?tab=profile&role=evaluator" : "/login?next=%2Fme%3Ftab%3Dprofile%26role%3Devaluator";
  return (
    <div className="flex flex-col gap-14 py-4 sm:gap-20 sm:py-8">
      {/* grid-cols-1 (minmax(0, 1fr)): an implicit auto column would grow to the cards' full width on phones. */}
      <section className="grid grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-12">
        <div className="flex flex-col gap-5">
          <p className="text-sm font-medium text-brand-dark">{t("freeNote")}</p>
          <h1 className="text-4xl leading-[1.1] font-bold tracking-tight sm:text-5xl">{t("heroTitle")}</h1>
          <p className="max-w-xl text-lg text-muted">{t("heroSub")}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/evaluators" className="btn-primary min-h-12 px-5 text-base">
              {t("ctaFind")}
            </Link>
            <Link href={beHref} className="btn-ghost min-h-12 px-5 text-base">
              {t("ctaBe")}
            </Link>
          </div>
        </div>
        {/* Pany presents the top three Panelistas over the scene (design board "Home").
            Wide screens float the cards over the stage; below lg they stack beside a smaller Pany.
            lg:contents lets the wrappers drop out so each card positions against the stage. */}
        <div className="relative rounded-3xl bg-brand-soft p-5 sm:p-8 lg:min-h-[500px] lg:px-10 lg:py-14">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/scene.svg" alt={t("heroArt")} width={560} height={420} className="mx-auto block w-full max-w-[470px] lg:mt-7" />
          {top.length > 0 && (
            <div className="mt-4 flex items-end gap-3 lg:contents">
              <Pany pose="present" size={112} className="lg:hidden" />
              <div className="flex min-w-0 flex-1 flex-col gap-2 lg:contents">
                <p className="inline-flex items-center gap-2 self-start rounded-full bg-ink py-1 pr-3.5 pl-1 text-[13px] font-medium text-white lg:absolute lg:top-5 lg:right-5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/brand/pany/avatar.webp" alt="" width={28} height={28} className="h-7 w-7 rounded-full bg-surface" />
                  {t("topPanelistas")}
                </p>
                {top.map((p, i) => (
                  <Link
                    key={p.uid}
                    href={`/e/${p.uid}`}
                    className={`flex min-w-0 items-center gap-2.5 rounded-[14px] border border-line bg-white py-2.5 pr-3.5 pl-2.5 text-ink shadow-[0_2px_4px_rgba(23,47,43,.05),0_12px_32px_rgba(23,47,43,.1)] transition hover:-translate-y-0.5 lg:absolute lg:max-w-72 ${SPOTS[i]}`}
                  >
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold ${MEDALS[i]}`}>{i + 1}</span>
                    <Avatar src={p.photoURL} name={p.name} size={40} />
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="flex items-center gap-1 text-sm font-semibold">
                        <span className="truncate">{p.name}</span>
                        {p.verified && <VerifiedBadge size={14} />}
                      </span>
                      <span className="truncate font-mono text-xs text-muted tabular-nums">
                        <span className="text-star">★</span> {p.evalRatingAvg.toFixed(1)} · {t("heroEvals", { n: p.completedCount })}
                        {p.categories[0] && ` · ${CATEGORY_LABELS[p.categories[0]] ?? p.categories[0]}`}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
          <Pany pose="present" size={210} alt="" className="absolute right-4 bottom-0 hidden lg:block" />
        </div>
      </section>

      <section aria-labelledby="how" className="flex flex-col gap-6">
        <h2 id="how" className="text-2xl font-bold tracking-tight sm:text-[28px]">
          {t("howTitle")}
        </h2>
        <ol className="grid border-t border-line md:grid-cols-3">
          {steps.map(([title, body, pose], i) => (
            <li key={title} className="flex items-start gap-4 border-b border-line py-5 md:flex-col md:gap-3 md:border-r md:border-b-0 md:px-6 md:py-6 md:first:pl-0 md:last:border-r-0 md:last:pr-0">
              {/* One fixed cell on phones, so the three titles line up whatever the pose's width. */}
              <span className="flex w-[82px] shrink-0 justify-center md:w-auto">
                <Pany pose={pose} size={96} />
              </span>
              <div className="flex min-w-0 flex-col gap-1.5">
                <span className="font-mono text-sm text-brand tabular-nums">0{i + 1}</span>
                <h3 className="text-lg font-bold">{t(title)}</h3>
                <p className="text-[15px] leading-relaxed text-muted">{t(body)}</p>
              </div>
            </li>
          ))}
        </ol>
        <div>
          <Link href={user ? "/me/projects/new" : "/login?next=%2Fme%2Fprojects%2Fnew"} className="btn-primary min-h-12 px-5 text-base">
            {t("ctaPost")}
          </Link>
        </div>
      </section>

      <section className="grid items-center gap-6 rounded-3xl bg-ink p-6 text-white sm:p-10 md:grid-cols-[1fr_auto] md:gap-10">
        <div className="flex flex-col gap-3">
          <h2 className="text-2xl font-bold tracking-tight sm:text-[28px]">{t("proTitle")}</h2>
          <p className="max-w-2xl text-white/80">{t("proSub")}</p>
        </div>
        <div className="flex items-end justify-between gap-5">
          <Link href={beHref} className="btn min-h-12 bg-surface px-5 text-base text-ink hover:bg-brand-soft">
            {t("ctaBe")}
          </Link>
          <span className="flex h-28 w-28 shrink-0 items-end justify-center overflow-hidden rounded-2xl bg-surface">
            <Pany pose="cheer" size={104} />
          </span>
        </div>
      </section>
    </div>
  );
}
