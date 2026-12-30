'use client';

import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Languages,
  Leaf,
  MapPin,
  Radio,
  RotateCcw,
  Send,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { crops } from '@/data/crops';
import { diseases } from '@/data/diseases';

export default function HomePage() {
  const t = useTranslations('home');
  const tNav = useTranslations('nav');
  const tBrand = useTranslations('brand');
  const tCrops = useTranslations('crops');
  const locale = useLocale();

  const localizedHref = (href: string) =>
    href === '/' ? `/${locale}` : `/${locale}${href}`;

  const modules = [
    {
      number: '01',
      icon: Stethoscope,
      title: t('module1Title'),
      description: t('module1Desc'),
      cta: t('module1Cta'),
      href: localizedHref('/wizard'),
    },
    {
      number: '02',
      icon: Radio,
      title: t('module2Title'),
      description: t('module2Desc'),
      cta: t('module2Cta'),
      href: localizedHref('/traps'),
    },
    {
      number: '03',
      icon: MapPin,
      title: t('module3Title'),
      description: t('module3Desc'),
      cta: t('module3Cta'),
      href: localizedHref('/map'),
    },
    {
      number: '04',
      icon: ShieldCheck,
      title: t('module4Title'),
      description: t('module4Desc'),
      cta: t('module4Cta'),
      href: localizedHref('/expert'),
    },
    {
      number: '05',
      icon: Send,
      title: t('module5Title'),
      description: t('module5Desc'),
      cta: t('module5Cta'),
      href: localizedHref('/officials'),
    },
    {
      number: '06',
      icon: RotateCcw,
      title: t('module6Title'),
      description: t('module6Desc'),
      cta: t('module6Cta'),
      href: localizedHref('/monitoring'),
    },
  ];

  const stats = [
    { value: crops.length, label: t('statsCrops'), note: 'Offline-ready' },
    { value: diseases.length, label: t('statsDiseases'), note: 'Pathogens & pests' },
    { value: '23', label: t('statsLanguages'), note: 'Scheduled languages' },
    { value: 'Free', label: t('statsFree'), note: 'Farmers & staff' },
  ];

  return (
    <>
      {/* Context strip */}
      <div className="border-b border-slate-200 bg-white">
        <div className="container-narrow flex h-9 items-center justify-between gap-3 text-[11px] text-slate-500">
          <div className="flex min-w-0 items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
            <span className="truncate">{t('greeting')}</span>
          </div>
          <span className="hidden shrink-0 items-center gap-1.5 uppercase tracking-[0.12em] sm:flex">
            <Languages className="h-3.5 w-3.5" />
            {locale}
          </span>
        </div>
      </div>

      {/* Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="container-narrow grid gap-10 py-12 sm:py-16 lg:grid-cols-[1.35fr_0.65fr] lg:items-center lg:py-20">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t('heroBadge')}
            </span>

            <h1 className="mt-5 max-w-3xl font-display text-3xl font-semibold leading-[1.14] tracking-tight text-slate-950 sm:text-4xl lg:text-[2.9rem]">
              {t('heroTitle')}
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {t('heroSubtitle')}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={localizedHref('/wizard')}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
              >
                {t('heroCta')}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={localizedHref('/library')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <BookOpen className="h-4 w-4 text-slate-500" />
                {t('heroSecondary')}
              </Link>
            </div>

            <dl className="mt-9 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-4 border-t border-slate-200 pt-6 sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-slate-500">
                    {stat.label}
                  </dt>
                  <dd className="mt-1 text-xl font-semibold tracking-tight text-slate-950 tabular-nums">
                    {stat.value}
                  </dd>
                  <dd className="text-[11px] text-slate-500">{stat.note}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Surveillance snapshot */}
          <aside className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-slate-900">
                  Statewide surveillance
                </h2>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Live
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Karnataka crop-health overview
              </p>
            </div>

            <dl className="divide-y divide-slate-100">
              {[
                {
                  label: 'Active outbreak zones',
                  value: '8',
                  note: '2 under containment',
                  dot: 'bg-rose-500',
                },
                {
                  label: 'District coverage',
                  value: '94.2%',
                  note: '30 of 31 districts reporting',
                  dot: 'bg-emerald-500',
                },
                {
                  label: 'Field officers active',
                  value: '1,480',
                  note: 'Across all agro-climatic zones',
                  dot: 'bg-slate-400',
                },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${item.dot}`} />
                    <div>
                      <dt className="text-xs font-medium text-slate-700">{item.label}</dt>
                      <dd className="text-[11px] text-slate-500">{item.note}</dd>
                    </div>
                  </div>
                  <span className="shrink-0 text-lg font-semibold tracking-tight text-slate-950 tabular-nums">
                    {item.value}
                  </span>
                </div>
              ))}
            </dl>

            <div className="border-t border-slate-200 px-5 py-3">
              <Link
                href={localizedHref('/officials')}
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800"
              >
                Open government dashboard
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* Capabilities */}
      <section className="container-narrow py-14 sm:py-20">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            <Cpu className="h-3.5 w-3.5" />
            Platform capabilities
          </span>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
            {t('modulesTitle')}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {t('modulesSubtitle')}
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {modules.map((module) => {
            const Icon = module.icon;
            return (
              <Link
                key={module.number}
                href={module.href}
                className="group flex flex-col rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 hover:bg-slate-50/60"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-9 w-9 place-items-center rounded-md border border-slate-200 bg-slate-50 text-slate-600 transition-colors group-hover:border-emerald-200 group-hover:bg-emerald-50 group-hover:text-emerald-700">
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">{module.number}</span>
                </div>
                <h3 className="mt-4 text-[15px] font-semibold text-slate-900">
                  {module.title}
                </h3>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-600">
                  {module.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                  {module.cta}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Safety and compliance */}
      <section className="border-y border-slate-200 bg-white">
        <div className="container-narrow grid gap-8 py-10 sm:py-12 lg:grid-cols-[1.5fr_1fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t('safeBadge')}
            </span>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
              {t('safeTitle')}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
              {t('safeSubtitle')}
            </p>
          </div>

          <ul className="space-y-2">
            {[t('safeBio'), t('safePhi')].map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-700"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Crops library */}
      <section className="container-narrow py-14 sm:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              <Leaf className="h-3.5 w-3.5" />
              {tBrand('name')}
            </span>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
              {t('cropsTitle')}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {t('cropsSubtitle')}
            </p>
          </div>
          <Link
            href={localizedHref('/library')}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            {tNav('library')}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {crops.map((crop) => {
            const count = diseases.filter((disease) => disease.crop === crop.id).length;
            return (
              <Link
                key={crop.id}
                href={`${localizedHref('/crops')}/${crop.id}`}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-slate-300"
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                  <div
                    className="h-full w-full bg-cover bg-center transition-transform duration-300 group-hover:scale-[1.03]"
                    style={{ backgroundImage: `url(${crop.image})` }}
                  />
                </div>
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      {tCrops(crop.id)}
                    </h3>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                      <Leaf className="h-3 w-3 text-emerald-600" />
                      {count} disease profiles
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-slate-600" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-slate-200 bg-white">
        <div className="container-narrow py-12 sm:py-16">
          <div className="flex flex-col gap-6 rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                {t('ctaTitle')}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t('ctaSubtitle')}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Link
                href={localizedHref('/wizard')}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
              >
                <Stethoscope className="h-4 w-4" />
                {t('ctaButton')}
              </Link>
              <Link
                href={localizedHref('/traps')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-white"
              >
                <Radio className="h-4 w-4 text-slate-500" />
                {t('btnTraps')}
              </Link>
            </div>
          </div>

          <p className="mt-4 flex items-center gap-2 text-[11px] text-slate-500">
            <Building2 className="h-3.5 w-3.5" />
            An initiative of Team Bitheads for the Government of Karnataka, KSInS Challenge #26131.
          </p>
        </div>
      </section>
    </>
  );
}
