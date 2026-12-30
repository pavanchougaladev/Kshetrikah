'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  CheckCircle2,
  ClipboardList,
  History,
  MessageSquare,
  Send,
} from 'lucide-react';
import { initialFollowUpRecords } from '@/data/expertCases';
import type { FollowUpRecord, CropId } from '@/data/types';
import { crops } from '@/data/crops';
import { cn } from '@/lib/utils';

const inputClass =
  'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20';
const labelClass =
  'text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500';

export default function MonitoringPage() {
  const t = useTranslations('monitoring');
  const tCrops = useTranslations('crops');

  const [records, setRecords] = useState<FollowUpRecord[]>(initialFollowUpRecords);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const [farmerName, setFarmerName] = useState('');
  const [village, setVillage] = useState('');
  const [district, setDistrict] = useState('Raichur');
  const [crop, setCrop] = useState<CropId>('cotton');
  const [treatmentUsed, setTreatmentUsed] = useState('');
  const [treatmentType, setTreatmentType] = useState<'organic' | 'chemical' | 'integrated'>(
    'integrated'
  );
  const [dayInterval, setDayInterval] = useState<3 | 7 | 14>(7);
  const [outcome, setOutcome] = useState<'cured' | 'improved' | 'no_change' | 'worsened'>(
    'cured'
  );
  const [farmerFeedback, setFarmerFeedback] = useState('');

  const positiveRate = Math.round(
    (records.filter(
      (record) => record.outcome === 'cured' || record.outcome === 'improved'
    ).length /
      records.length) *
      100
  );
  const needsFollowUp = records.filter(
    (record) => record.outcome === 'no_change' || record.outcome === 'worsened'
  ).length;

  const outcomeMeta = {
    cured: { label: t('cured'), dot: 'bg-emerald-500', text: 'text-emerald-700' },
    improved: { label: t('improved'), dot: 'bg-blue-500', text: 'text-blue-700' },
    no_change: { label: t('noChange'), dot: 'bg-amber-500', text: 'text-amber-700' },
    worsened: { label: t('worsened'), dot: 'bg-rose-500', text: 'text-rose-700' },
  } as const;

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    const newRecord: FollowUpRecord = {
      id: `FU-KA-${Math.floor(200 + Math.random() * 800)}`,
      farmerName: farmerName || 'Prabhakarrao Deshmukh',
      village: village || 'Taluka Gaon',
      district,
      crop,
      diseaseId: `${crop}-treatment-followup`,
      treatmentUsed: treatmentUsed || 'Recommended IPM schedule',
      treatmentType,
      dayInterval,
      outcome,
      farmerFeedback:
        farmerFeedback ||
        'Treatment followed according to KVK instructions with positive crop recovery.',
      followUpDate: new Date().toISOString().slice(0, 10),
    };

    setRecords([newRecord, ...records]);
    setSubmittedSuccess(true);
    setFarmerName('');
    setVillage('');
    setTreatmentUsed('');
    setFarmerFeedback('');
  };

  return (
    <div className="container-narrow space-y-6 py-8 sm:py-10 animate-fade-in">
      {/* Page header */}
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            <span>Field monitoring</span>
            <span className="h-1 w-1 rounded-full bg-slate-300" />
            <span>Treatment outcome loop</span>
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-950 sm:text-[2rem]">
            {t('title')}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
            {t('subtitle')}
          </p>
        </div>

        <div className="grid w-full grid-cols-3 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 sm:w-auto sm:min-w-[400px]">
          {[
            { label: t('accuracyImprovement'), value: `${positiveRate}%` },
            { label: 'Confirmations', value: records.length },
            { label: 'Needs follow-up', value: needsFollowUp },
          ].map((metric) => (
            <div key={metric.label} className="bg-white px-3 py-3 text-center">
              <p className="flex min-h-[2.2rem] items-end justify-center text-[10px] font-semibold uppercase leading-tight tracking-[0.08em] text-slate-500">
                {metric.label}
              </p>
              <p className="mt-1.5 text-lg font-semibold tracking-tight text-slate-950 tabular-nums">
                {metric.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Progression timeline */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <ClipboardList className="h-4 w-4 text-slate-500" strokeWidth={1.75} />
              {t('timeline')}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Recommended inspection schedule after treatment application.
            </p>
          </div>
          <span className="hidden rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 sm:inline">
            Day 3 · 7 · 14
          </span>
        </div>

        <div className="grid gap-px bg-slate-200 sm:grid-cols-3">
          {[
            {
              day: 'Day 3',
              title: 'Early check',
              description:
                'Check whether lesion expansion has halted. Water-soaked rims should desiccate; adult moth catches in pheromone traps should begin dropping.',
            },
            {
              day: 'Day 7',
              title: 'Key milestone',
              description:
                'Inspect new leaf flush for absence of symptoms. In biocontrol treatments, confirm presence of fungal mycelia on target larvae or parasitized eggs.',
            },
            {
              day: 'Day 14',
              title: 'Resolution',
              description:
                'Verify complete foliage recovery or flower/fruit set. If symptoms persist or flare, escalate directly to the KVK pathology laboratory.',
            },
          ].map((step) => (
            <div key={step.day} className="bg-white p-5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-slate-950">{step.day}</span>
                <span className="text-[11px] font-medium text-slate-500">{step.title}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Field confirmation form */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <MessageSquare className="h-4 w-4 text-slate-500" strokeWidth={1.75} />
            {t('confirmOutcome')}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Submit field results to validate treatment efficacy and improve regional advisories.
          </p>
        </div>

        <form onSubmit={handleSubmitFeedback} className="space-y-5 px-5 py-5">
          {submittedSuccess && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-900"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              Your field confirmation has been logged and added to the regional disease
              intelligence index.
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="farmer-name" className={labelClass}>
                Farmer name
              </label>
              <input
                id="farmer-name"
                type="text"
                required
                value={farmerName}
                onChange={(e) => setFarmerName(e.target.value)}
                placeholder="e.g. Tukaram Shinde"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="village" className={labelClass}>
                Village & district
              </label>
              <input
                id="village"
                type="text"
                required
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                placeholder="e.g. Gorebal, Raichur"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="district" className={labelClass}>
                District
              </label>
              <select
                id="district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className={inputClass}
              >
                {['Raichur', 'Kolar', 'Belagavi', 'Davanagere', 'Haveri', 'Udupi'].map(
                  (name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  )
                )}
              </select>
            </div>

            <div>
              <label htmlFor="crop" className={labelClass}>
                Crop
              </label>
              <select
                id="crop"
                value={crop}
                onChange={(e) => setCrop(e.target.value as CropId)}
                className={inputClass}
              >
                {crops.map((c) => (
                  <option key={c.id} value={c.id}>
                    {tCrops(c.id)}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="treatment" className={labelClass}>
                {t('treatmentApplied')}
              </label>
              <input
                id="treatment"
                type="text"
                required
                value={treatmentUsed}
                onChange={(e) => setTreatmentUsed(e.target.value)}
                placeholder="e.g. Trichocards + 5% neem oil"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="treatment-type" className={labelClass}>
                Treatment category
              </label>
              <select
                id="treatment-type"
                value={treatmentType}
                onChange={(e) =>
                  setTreatmentType(
                    e.target.value as 'organic' | 'chemical' | 'integrated'
                  )
                }
                className={inputClass}
              >
                <option value="integrated">Integrated pest management (IPM)</option>
                <option value="organic">Organic / biocontrol</option>
                <option value="chemical">CIBRC chemical</option>
              </select>
            </div>

            <div>
              <label htmlFor="interval" className={labelClass}>
                Observation interval
              </label>
              <select
                id="interval"
                value={dayInterval}
                onChange={(e) => setDayInterval(Number(e.target.value) as 3 | 7 | 14)}
                className={inputClass}
              >
                <option value={3}>Day 3 post-treatment</option>
                <option value={7}>Day 7 post-treatment</option>
                <option value={14}>Day 14 post-treatment</option>
              </select>
            </div>
          </div>

          <fieldset>
            <legend className={labelClass}>{t('outcomeQuestion')}</legend>
            <div className="mt-1.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {(
                Object.keys(outcomeMeta) as (keyof typeof outcomeMeta)[]
              ).map((key) => {
                const meta = outcomeMeta[key];
                const active = outcome === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setOutcome(key)}
                    aria-pressed={active}
                    className={cn(
                      'flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors',
                      active
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    )}
                  >
                    <span className={cn('h-2 w-2 shrink-0 rounded-full', meta.dot)} />
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label htmlFor="observations" className={labelClass}>
              {t('feedbackNotes')}
            </label>
            <textarea
              id="observations"
              rows={3}
              value={farmerFeedback}
              onChange={(e) => setFarmerFeedback(e.target.value)}
              placeholder="What changes did you observe in insect numbers or leaf health? Note any spray phytotoxicity."
              className={cn(inputClass, 'resize-y leading-relaxed')}
            />
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="hidden text-[11px] text-slate-500 sm:block">
              Confirmations are reviewed by the nearest KVK before model retraining.
            </p>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
            >
              <Send className="h-3.5 w-3.5" />
              {t('submitFeedback')}
            </button>
          </div>
        </form>
      </section>

      {/* Confirmation records */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <History className="h-4 w-4 text-slate-500" strokeWidth={1.75} />
              Recent field confirmation records
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Latest treatment outcomes reported by farmers and field officers.
            </p>
          </div>
          <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
            {records.length} records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                <th scope="col" className="px-5 py-2.5 font-semibold">Farmer / location</th>
                <th scope="col" className="px-5 py-2.5 font-semibold">Crop</th>
                <th scope="col" className="px-5 py-2.5 font-semibold">Treatment</th>
                <th scope="col" className="px-5 py-2.5 font-semibold">Check</th>
                <th scope="col" className="px-5 py-2.5 font-semibold">Outcome</th>
                <th scope="col" className="px-5 py-2.5 text-right font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((record) => {
                const meta = outcomeMeta[record.outcome];
                return (
                  <tr key={record.id} className="align-top transition-colors hover:bg-slate-50/80">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900">{record.farmerName}</p>
                      <p className="text-xs text-slate-500">
                        {record.village}, {record.district}
                      </p>
                      <p className="mt-1 max-w-[280px] text-[11px] italic leading-relaxed text-slate-500">
                        “{record.farmerFeedback}”
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs capitalize text-slate-600">
                      {record.crop}
                    </td>
                    <td className="max-w-[220px] px-5 py-3.5 text-xs text-slate-600">
                      {record.treatmentUsed}
                    </td>
                    <td className="px-5 py-3.5 text-xs tabular-nums text-slate-600">
                      Day {record.dayInterval}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 text-xs font-medium',
                          meta.text
                        )}
                      >
                        <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} />
                        {meta.label}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs tabular-nums text-slate-500">
                      {record.followUpDate}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
