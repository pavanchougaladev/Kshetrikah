'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bug,
  CloudRain,
  Droplets,
  Info,
  ShieldAlert,
  Sliders,
  Thermometer,
} from 'lucide-react';
import {
  trapSpecifications,
  evaluatePestTrapStatus,
} from '@/data/pestTraps';
import type { SensorInput } from '@/data/types';
import { cn } from '@/lib/utils';

export default function TrapsPage() {
  const t = useTranslations('traps');
  const tNav = useTranslations('nav');
  const locale = useLocale();

  const [activeTab, setActiveTab] = useState<'traps' | 'sensors' | 'etl'>('traps');

  const [trapCounts, setTrapCounts] = useState<Record<string, number>>({
    'cotton-pbw': 14,
    'maize-faw': 6,
    'tomato-fruit-borer': 3,
    'cotton-sucking-pests': 24,
    'chili-thrips': 8,
    'sugarcane-top-borer': 2,
  });

  const [sensorData, setSensorData] = useState<SensorInput>({
    leafWetnessHours: 7.5,
    relativeHumidity: 88,
    ambientTemp: 24.5,
    soilMoisture: 72,
    sporeGerminationRisk: 'high',
  });

  const [simulationMode, setSimulationMode] = useState<'custom' | 'normal' | 'spore' | 'pest'>(
    'spore'
  );

  const applyPreset = (mode: 'normal' | 'spore' | 'pest') => {
    setSimulationMode(mode);
    if (mode === 'normal') {
      setSensorData({
        leafWetnessHours: 1.5,
        relativeHumidity: 62,
        ambientTemp: 29.0,
        soilMoisture: 48,
        sporeGerminationRisk: 'low',
      });
      setTrapCounts({
        'cotton-pbw': 2,
        'maize-faw': 3,
        'tomato-fruit-borer': 1,
        'cotton-sucking-pests': 6,
        'chili-thrips': 4,
        'sugarcane-top-borer': 1,
      });
    } else if (mode === 'spore') {
      setSensorData({
        leafWetnessHours: 8.5,
        relativeHumidity: 94,
        ambientTemp: 22.0,
        soilMoisture: 86,
        sporeGerminationRisk: 'critical',
      });
      setTrapCounts({
        'cotton-pbw': 6,
        'maize-faw': 7,
        'tomato-fruit-borer': 4,
        'cotton-sucking-pests': 18,
        'chili-thrips': 9,
        'sugarcane-top-borer': 3,
      });
    } else if (mode === 'pest') {
      setSensorData({
        leafWetnessHours: 3.0,
        relativeHumidity: 70,
        ambientTemp: 31.5,
        soilMoisture: 52,
        sporeGerminationRisk: 'moderate',
      });
      setTrapCounts({
        'cotton-pbw': 18,
        'maize-faw': 15,
        'tomato-fruit-borer': 8,
        'cotton-sucking-pests': 35,
        'chili-thrips': 22,
        'sugarcane-top-borer': 7,
      });
    }
  };

  const updateCount = (id: string, delta: number) => {
    setSimulationMode('custom');
    setTrapCounts((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] ?? 0) + delta),
    }));
  };

  const localizedHref = (path: string) => `/${locale}${path}`;

  const trapEvaluations = trapSpecifications.map((spec) => ({
    spec,
    evaluation: evaluatePestTrapStatus(spec.id, trapCounts[spec.id] ?? 0, 3),
  }));
  const breaches = trapEvaluations.filter(
    ({ evaluation }) => evaluation.status === 'critical'
  ).length;
  const warnings = trapEvaluations.filter(
    ({ evaluation }) => evaluation.status === 'warning'
  ).length;

  const tabs = [
    { id: 'traps' as const, label: t('tabTraps'), icon: Bug },
    { id: 'sensors' as const, label: t('tabSensors'), icon: Activity },
    { id: 'etl' as const, label: t('tabEtl'), icon: Info },
  ];

  const riskTone =
    sensorData.sporeGerminationRisk === 'critical'
      ? { dot: 'bg-rose-500', text: 'text-rose-700' }
      : sensorData.sporeGerminationRisk === 'high'
      ? { dot: 'bg-amber-500', text: 'text-amber-700' }
      : { dot: 'bg-emerald-500', text: 'text-emerald-700' };

  return (
    <div className="container-narrow space-y-6 py-8 sm:py-10 animate-fade-in">
      {/* Page header */}
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            <span>Agro-IoT telemetry grid</span>
            <span className="h-1 w-1 rounded-full bg-slate-300" />
            <span>LoRaWAN gateway KA-KVK-902</span>
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-950 sm:text-[2rem]">
            {t('title')}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
            {t('subtitle')}
          </p>
        </div>

        <div className="w-full rounded-lg border border-slate-200 bg-white p-2 lg:w-[264px]">
          <div className="flex items-center gap-1.5 px-2 pb-1.5 pt-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500">
            <Sliders className="h-3 w-3" />
            {t('simulateTitle')}
          </div>
          <div className="space-y-0.5">
            {[
              { id: 'normal' as const, label: t('simulateNormal') },
              { id: 'spore' as const, label: t('simulateSpore') },
              { id: 'pest' as const, label: t('simulatePest') },
            ].map((preset) => {
              const active = simulationMode === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.id)}
                  aria-pressed={active}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors',
                    active
                      ? 'bg-slate-100 text-slate-900'
                      : 'text-slate-600 hover:bg-slate-50'
                  )}
                >
                  {preset.label}
                  <span
                    className={cn(
                      'h-1.5 w-1.5 shrink-0 rounded-full',
                      active ? 'bg-emerald-600' : 'bg-slate-300'
                    )}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-6 border-b border-slate-200">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={active}
              className={cn(
                '-mb-px inline-flex items-center gap-2 border-b-2 px-0.5 pb-3 pt-1 text-sm font-medium transition-colors',
                active
                  ? 'border-emerald-700 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              )}
            >
              <Icon className="h-4 w-4" strokeWidth={1.75} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Traps */}
      {activeTab === 'traps' && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs">
            <span className="inline-flex items-center gap-2 text-slate-600">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
              {trapSpecifications.length} traps monitored
            </span>
            <span className="inline-flex items-center gap-2 text-slate-600">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
              {breaches} ETL breach{breaches === 1 ? '' : 'es'}
            </span>
            <span className="inline-flex items-center gap-2 text-slate-600">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              {warnings} warning{warnings === 1 ? '' : 's'}
            </span>
            <span className="ml-auto hidden text-[11px] text-slate-500 sm:inline">
              Scout window: 3 consecutive nights
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {trapEvaluations.map(({ spec, evaluation }) => {
              const currentCount = trapCounts[spec.id] ?? 0;
              const isBreached = evaluation.status === 'critical';
              const isWarning = evaluation.status === 'warning';
              const ratio = Math.min(
                100,
                Math.round((currentCount / Math.max(1, spec.thresholdEtl)) * 100)
              );
              const status = isBreached
                ? { label: t('etlBreach'), dot: 'bg-rose-500', text: 'text-rose-700', bar: 'bg-rose-500' }
                : isWarning
                ? { label: t('etlWarning'), dot: 'bg-amber-500', text: 'text-amber-700', bar: 'bg-amber-500' }
                : { label: t('etlSafe'), dot: 'bg-emerald-500', text: 'text-emerald-700', bar: 'bg-emerald-500' };

              return (
                <div
                  key={spec.id}
                  className="flex flex-col rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                      {spec.crop}
                    </span>
                    <span className={cn('inline-flex items-center gap-1.5 text-[11px] font-medium', status.text)}>
                      <span className={cn('h-1.5 w-1.5 rounded-full', status.dot)} />
                      {status.label}
                    </span>
                  </div>

                  <h3 className="mt-3 text-base font-semibold text-slate-900">
                    {locale === 'mr' ? spec.targetPestMr : spec.targetPest}
                  </h3>
                  <p className="mt-0.5 text-[11px] italic text-slate-500">
                    {spec.targetPestScientific} · {spec.lureType}
                  </p>

                  <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                          Observed catch
                        </p>
                        <p className="mt-0.5 flex items-baseline gap-1 text-slate-950">
                          <span className="text-2xl font-semibold leading-none tabular-nums">
                            {currentCount}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            / {spec.thresholdEtl} {spec.thresholdUnit}
                          </span>
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateCount(spec.id, -1)}
                          className="grid h-7 w-7 place-items-center rounded-md border border-slate-300 bg-white text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100"
                          aria-label={`Decrease ${spec.targetPest} count`}
                        >
                          −
                        </button>
                        <button
                          type="button"
                          onClick={() => updateCount(spec.id, 1)}
                          className="grid h-7 w-7 place-items-center rounded-md border border-slate-300 bg-white text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100"
                          aria-label={`Increase ${spec.targetPest} count`}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={cn('h-full rounded-full', status.bar)}
                        style={{ width: `${ratio}%` }}
                      />
                    </div>
                  </div>

                  <div
                    className={cn(
                      'mt-3 flex-1 border-l-2 py-1 pl-3 text-xs leading-relaxed text-slate-600',
                      isBreached
                        ? 'border-rose-400'
                        : isWarning
                        ? 'border-amber-400'
                        : 'border-emerald-400'
                    )}
                  >
                    {locale === 'mr' ? spec.actionGuidanceMr : spec.actionGuidanceEn}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                    <span>
                      {t('trapDensity')}: {spec.recommendedDensityPerAcre} {t('perAcre')}
                    </span>
                    <span>Lure life: {spec.lureLifeDays}d</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Spotted unusual insect counts or larval entry holes?
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Photograph the affected leaf or boll to run a multi-factor diagnosis.
              </p>
            </div>
            <Link
              href={localizedHref('/wizard')}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              {tNav('wizard')}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* TAB 2: Sensors */}
      {activeTab === 'sensors' && (
        <div className="space-y-6 animate-fade-in">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="grid gap-px bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: t('leafWetness'),
                  value: `${sensorData.leafWetnessHours} hrs`,
                  icon: Droplets,
                  note:
                    sensorData.leafWetnessHours >= 6
                      ? 'Critical: more than 6h promotes spore germination'
                      : 'Within the normal range (<4 hours)',
                  alert: sensorData.leafWetnessHours >= 6,
                },
                {
                  label: t('relativeHumidity'),
                  value: `${sensorData.relativeHumidity}%`,
                  icon: CloudRain,
                  note:
                    sensorData.relativeHumidity >= 85
                      ? 'High humidity: blight alert active'
                      : 'Optimal canopy aeration',
                  alert: sensorData.relativeHumidity >= 85,
                },
                {
                  label: t('ambientTemp'),
                  value: `${sensorData.ambientTemp}°C`,
                  icon: Thermometer,
                  note: 'Fungal growth window: 20–26°C',
                  alert: false,
                },
                {
                  label: t('soilMoisture'),
                  value: `${sensorData.soilMoisture}%`,
                  icon: Activity,
                  note:
                    sensorData.soilMoisture > 80
                      ? 'Waterlogging: root rot / wilt risk'
                      : 'Field capacity optimal',
                  alert: sensorData.soilMoisture > 80,
                },
              ].map((metric) => {
                const Icon = metric.icon;
                return (
                  <div key={metric.label} className="bg-white p-5">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                        {metric.label}
                      </p>
                      <Icon className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={1.75} />
                    </div>
                    <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 tabular-nums">
                      {metric.value}
                    </p>
                    <p
                      className={cn(
                        'mt-1.5 flex items-start gap-1.5 text-[11px] leading-relaxed',
                        metric.alert ? 'text-amber-700' : 'text-slate-500'
                      )}
                    >
                      {metric.alert && (
                        <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                      )}
                      {metric.note}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                  <ShieldAlert className="h-4 w-4 text-slate-500" strokeWidth={1.75} />
                  Microclimate spore &amp; disease forecast
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Based on continuous canopy sensor readings over the past 24 hours.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 self-start text-xs font-medium text-slate-700">
                <span className={cn('h-1.5 w-1.5 rounded-full', riskTone.dot)} />
                Spore risk: <span className={riskTone.text}>{sensorData.sporeGerminationRisk}</span>
              </span>
            </div>

            <div className="space-y-4 px-5 py-5">
              <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
                Fungal pathogens such as <em>Phytophthora infestans</em> in tomato and
                potato, <em>Magnaporthe oryzae</em> in rice, and <em>Colletotrichum</em> in
                chili have experienced {sensorData.leafWetnessHours} hours of free moisture
                at {sensorData.ambientTemp}°C.
              </p>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-600">
                  Preventive action window · next 36 hours
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600">
                  <li className="flex gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                    Withhold overhead sprinkler or flood irrigation to allow the canopy to
                    aerate.
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                    Apply a preventive bio-fungicide (<em>Trichoderma harzianum</em> at 5 g/L
                    or <em>Pseudomonas fluorescens</em> at 10 g/L) before the next rain event.
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                    Inspect low-lying patches with black cotton soil for water stagnation.
                  </li>
                </ul>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: ETL matrix */}
      {activeTab === 'etl' && (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white animate-fade-in">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              Economic Threshold Level (ETL) decision matrix
            </h2>
            <p className="mt-0.5 max-w-3xl text-xs leading-relaxed text-slate-500">
              ETL defines the pest density at which control measures should begin, preventing
              unnecessary spraying and delaying pesticide resistance.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                  <th scope="col" className="px-5 py-2.5 font-semibold">Crop</th>
                  <th scope="col" className="px-5 py-2.5 font-semibold">Major pest</th>
                  <th scope="col" className="px-5 py-2.5 font-semibold">Monitoring tool</th>
                  <th scope="col" className="px-5 py-2.5 font-semibold">Economic threshold</th>
                  <th scope="col" className="px-5 py-2.5 font-semibold">Hold · no spray</th>
                  <th scope="col" className="px-5 py-2.5 font-semibold">Intervene</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  {
                    crop: 'Cotton',
                    pest: 'Pink bollworm (Pectinophora)',
                    tool: 'Gossyplure pheromone trap',
                    etl: '8 moths/trap/night for 3 nights or 10% rosette flowers',
                    hold: '<5 moths/trap; beneficial predators present',
                    act: 'Trichogramma egg parasitoids + neem oil spray',
                  },
                  {
                    crop: 'Maize',
                    pest: 'Fall armyworm (Spodoptera)',
                    tool: 'Funnel pheromone trap',
                    etl: '10 moths/trap or 5% whorl damage at seedling stage',
                    hold: 'Minor leaf scraping on older leaves only',
                    act: 'Sand + lime mix (9:1) or Metarhizium in whorls',
                  },
                  {
                    crop: 'Tomato',
                    pest: 'Fruit borer (Helicoverpa)',
                    tool: 'Helilure sleeve trap',
                    etl: '5 moths/trap or 1 egg/plant on flower buds',
                    hold: 'Occasional moths (<2/trap)',
                    act: 'HaNPV 250 LE/acre with jaggery at dusk',
                  },
                  {
                    crop: 'Chili / vegetables',
                    pest: 'Thrips and whiteflies',
                    tool: 'Blue and yellow sticky cards',
                    etl: '15–20 insects/card/day',
                    hold: '<8 insects/card',
                    act: 'Lecanicillium lecanii 5 g/L bio-spray',
                  },
                  {
                    crop: 'Sugarcane',
                    pest: 'Top shoot borer',
                    tool: 'Water pan pheromone trap',
                    etl: '6 moths/trap or 10% dead hearts',
                    hold: 'Low moth counts early in season',
                    act: 'Trichogramma cards (50,000/ha)',
                  },
                ].map((row) => (
                  <tr key={row.crop} className="align-top transition-colors hover:bg-slate-50/80">
                    <td className="px-5 py-3.5 font-medium text-slate-900">{row.crop}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{row.pest}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{row.tool}</td>
                    <td className="px-5 py-3.5 text-xs font-medium text-rose-700">{row.etl}</td>
                    <td className="px-5 py-3.5 text-xs text-emerald-700">{row.hold}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{row.act}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center gap-2 border-t border-slate-200 px-5 py-3 text-[11px] text-slate-500">
            <Info className="h-3.5 w-3.5 shrink-0" />
            Threshold values follow CIBRC and state agriculture department IPM guidance.
          </div>
        </section>
      )}
    </div>
  );
}
