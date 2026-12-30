'use client';

import { useState, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import {
  Building2,
  CheckCircle2,
  Clock,
  Mail,
  Microscope,
  Phone,
  Send,
  UserCheck,
  Volume2,
} from 'lucide-react';
import {
  karnatakaKvkNetwork,
  initialExpertReferrals,
} from '@/data/expertCases';
import type { ExpertReferral, CropId, CropStage } from '@/data/types';
import { crops } from '@/data/crops';
import { cn } from '@/lib/utils';

const inputClass =
  'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20';
const labelClass =
  'text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500';

const statusMeta: Record<
  ExpertReferral['status'],
  { label: string; dot: string; text: string }
> = {
  pending: { label: 'Pending triage', dot: 'bg-amber-500', text: 'text-amber-700' },
  reviewed: { label: 'Reviewed', dot: 'bg-emerald-500', text: 'text-emerald-700' },
  lab_referred: { label: 'Lab referred', dot: 'bg-violet-500', text: 'text-violet-700' },
  resolved: { label: 'Resolved', dot: 'bg-blue-500', text: 'text-blue-700' },
};

export default function ExpertPortalPage() {
  const t = useTranslations('expert');
  const tCrops = useTranslations('crops');
  const locale = useLocale();

  const [activeTab, setActiveTab] = useState<'farmer' | 'agronomist' | 'directory'>('farmer');
  const [referrals, setReferrals] = useState<ExpertReferral[]>(initialExpertReferrals);
  const [selectedReferralId, setSelectedReferralId] = useState<string>(initialExpertReferrals[0].id);

  // Hydrate pending triage tickets dynamically from the WAL persistence database
  useEffect(() => {
    fetch('/api/scans?kvkStatus=pending_triage')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.ok && Array.isArray(data.scans) && data.scans.length > 0) {
          const dynamicTickets: ExpertReferral[] = data.scans.map((s: {
            id: string;
            farmerName?: string;
            farmerContact?: string;
            district?: string;
            taluka?: string;
            crop: CropId;
            cropStage?: CropStage;
            diseaseId: string;
            diseaseName: string;
            confidence?: number;
            disputeReason?: string;
            timestamp?: string;
          }) => ({
            id: s.id,
            farmerName: s.farmerName || 'Kisan Bandhu (Field Scan)',
            contactNumber: s.farmerContact || '+91 98000 00000',
            district: s.district || 'Raichur',
            taluka: s.taluka || 'Field Block',
            village: 'Karnataka Farm',
            crop: s.crop,
            cropStage: s.cropStage || 'vegetative',
            soilType: 'black_cotton',
            suspectedDiseaseId: s.diseaseId,
            imageUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800&q=80',
            notes:
              s.disputeReason ||
              `Foliar scan triage: AI diagnosed ${s.diseaseName} with ${Math.round((s.confidence || 0.6) * 100)}% confidence. Escalated for specialist verification.`,
            status: 'pending',
            assignedKvk: `kvk-${(s.district || 'raichur').toLowerCase()}`,
            submittedAt: s.timestamp
              ? s.timestamp.slice(0, 16).replace('T', ' ')
              : new Date().toISOString().slice(0, 16).replace('T', ' '),
          }));

          setReferrals((prev) => {
            const existingIds = new Set(prev.map((r) => r.id));
            const newOnes = dynamicTickets.filter((t) => !existingIds.has(t.id));
            if (newOnes.length === 0) return prev;
            return [...newOnes, ...prev];
          });
        }
      })
      .catch(() => {});
  }, []);


  // New ticket form state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [newFarmerName, setNewFarmerName] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newDistrict, setNewDistrict] = useState('Raichur');
  const [newTaluka, setNewTaluka] = useState('');
  const [newCrop, setNewCrop] = useState<CropId>('cotton');
  const [newCropStage, setNewCropStage] = useState<CropStage>('flowering');
  const [newNotes, setNewNotes] = useState('');

  // Agronomist review form state
  const [agronomistAdviceInput, setAgronomistAdviceInput] = useState('');
  const [audioPlaying, setAudioPlaying] = useState(false);

  const activeReferral = referrals.find((r) => r.id === selectedReferralId) || referrals[0];
  const activeStatus = statusMeta[activeReferral.status];
  const assignedKvk = karnatakaKvkNetwork.find((k) => k.id === activeReferral.assignedKvk);

  const handleCreateReferral = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      const newId = `KSH-KA-2026-${Math.floor(100 + Math.random() * 900)}`;
      const newTicket: ExpertReferral = {
        id: newId,
        farmerName: newFarmerName || 'Kisan Bandhu',
        contactNumber: newContact || '+91 98000 00000',
        district: newDistrict,
        taluka: newTaluka || 'HQ Taluka',
        village: 'Farmer Field',
        crop: newCrop,
        cropStage: newCropStage,
        soilType: 'black_cotton',
        suspectedDiseaseId: `${newCrop}-blight`,
        imageUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800&q=80',
        notes: newNotes || 'Unusual spots and leaf curling observed over past 48 hours.',
        status: 'pending',
        assignedKvk: 'kvk-raichur',
        submittedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      };

      setReferrals([newTicket, ...referrals]);
      setSelectedReferralId(newId);
      setIsSubmitting(false);
      setFormSubmitted(true);
      setNewNotes('');
    }, 800);
  };

  const handleAgronomistVerify = (status: 'reviewed' | 'lab_referred') => {
    setReferrals((prev) =>
      prev.map((r) => {
        if (r.id === activeReferral.id) {
          return {
            ...r,
            status,
            agronomistName: 'Dr. Basavaraj Patil (KVK Agronomist)',
            agronomistAdvice:
              agronomistAdviceInput ||
              'Confirmed pathogen identification. Apply recommended bio-control formulation and maintain 15cm row drainage.',
            labTestReport:
              status === 'lab_referred'
                ? 'Sample registered at the UAS Bengaluru Pathology Lab. Sporangia culture test in progress.'
                : r.labTestReport,
            reviewedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
          };
        }
        return r;
      })
    );
    setAgronomistAdviceInput('');
  };

  const tabs = [
    { id: 'farmer' as const, label: t('tabFarmer'), icon: UserCheck },
    { id: 'agronomist' as const, label: t('tabAgronomist'), icon: Microscope },
    { id: 'directory' as const, label: t('tabDirectory'), icon: Building2 },
  ];

  return (
    <div className="container-narrow space-y-6 py-8 sm:py-10 animate-fade-in">
      {/* Page header */}
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            <span>ICAR-KVK network</span>
            <span className="h-1 w-1 rounded-full bg-slate-300" />
            <span>Agronomist escalation</span>
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-950 sm:text-[2rem]">
            {t('title')}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
            {t('subtitle')}
          </p>
        </div>

        <div className="grid w-full grid-cols-3 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 sm:w-auto sm:min-w-[380px]">
          {[
            { label: 'KVKs linked', value: karnatakaKvkNetwork.length },
            { label: 'Active tickets', value: referrals.length },
            { label: 'Avg response', value: '2.4h' },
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

      {/* TAB 1: Farmer ticket tracker */}
      {activeTab === 'farmer' && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Case list */}
            <div className="lg:col-span-4">
              <div className="flex items-center justify-between px-1 pb-2">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  Submitted cases
                </h2>
                <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium tabular-nums text-slate-600">
                  {referrals.length}
                </span>
              </div>

              <div className="max-h-[520px] space-y-2 overflow-y-auto pr-1">
                {referrals.map((r) => {
                  const isSelected = r.id === activeReferral.id;
                  const status = statusMeta[r.status];
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedReferralId(r.id)}
                      className={cn(
                        'w-full rounded-lg border bg-white p-3.5 text-left transition-colors',
                        isSelected
                          ? 'border-emerald-300 bg-emerald-50/40'
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] text-slate-500">{r.id}</span>
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 text-[11px] font-medium',
                            status.text
                          )}
                        >
                          <span className={cn('h-1.5 w-1.5 rounded-full', status.dot)} />
                          {status.label}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-medium capitalize text-slate-900">
                        {r.crop} · {r.suspectedDiseaseId.replace(`${r.crop}-`, '')}
                      </p>
                      <p className="mt-0.5 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                        <span>
                          {r.village}, {r.district}
                        </span>
                        <span className="tabular-nums">{r.submittedAt.slice(0, 10)}</span>
                      </p>
                    </button>
                  );
                })}
              </div>

              <a
                href="#referral-form"
                className="mt-3 block rounded-lg border border-slate-300 bg-white px-3 py-2 text-center text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                + Create new expert referral
              </a>
            </div>

            {/* Case dossier */}
            <div className="lg:col-span-8">
              <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="font-mono text-[11px] text-slate-500">
                      {activeReferral.id} · Submitted {activeReferral.submittedAt}
                    </p>
                    <h2 className="mt-1 text-base font-semibold capitalize text-slate-900">
                      {activeReferral.crop} disease consultation
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Assigned to {assignedKvk?.nameEn || 'Karnataka KVK Central Hub'}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'inline-flex shrink-0 items-center gap-1.5 self-start text-[11px] font-medium',
                      activeStatus.text
                    )}
                  >
                    <span className={cn('h-1.5 w-1.5 rounded-full', activeStatus.dot)} />
                    {activeStatus.label}
                  </span>
                </div>

                <div className="grid gap-5 px-5 py-5 sm:grid-cols-2">
                  <div className="space-y-3">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                      <img
                        src={activeReferral.imageUrl}
                        alt="Crop disease sample"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute bottom-2 left-2 rounded bg-slate-950/70 px-2 py-0.5 text-[10px] text-white">
                        Geo-tagged field capture
                      </span>
                    </div>

                    <dl className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                      {[
                        { label: 'Farmer', value: activeReferral.farmerName },
                        {
                          label: 'Location',
                          value: `${activeReferral.village}, ${activeReferral.taluka}, ${activeReferral.district}`,
                        },
                        { label: 'Crop stage', value: activeReferral.cropStage, capitalize: true },
                        {
                          label: 'Soil type',
                          value: activeReferral.soilType?.replace('_', ' ') || 'Black cotton',
                          capitalize: true,
                        },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="flex items-start justify-between gap-3 px-3 py-2 text-xs"
                        >
                          <dt className="shrink-0 text-slate-500">{row.label}</dt>
                          <dd
                            className={cn(
                              'text-right font-medium text-slate-900',
                              row.capitalize && 'capitalize'
                            )}
                          >
                            {row.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                        Reported symptoms &amp; trap observation
                      </p>
                      <p className="mt-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                        “{activeReferral.notes}”
                      </p>
                    </div>

                    {activeReferral.agronomistAdvice ? (
                      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-emerald-800">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Agronomist prescription
                          </p>
                          <span className="shrink-0 text-[10px] font-medium text-emerald-700">
                            {activeReferral.agronomistName}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-emerald-950">
                          {activeReferral.agronomistAdvice}
                        </p>
                        <button
                          type="button"
                          onClick={() => setAudioPlaying(!audioPlaying)}
                          className="mt-2.5 inline-flex items-center gap-1.5 rounded-md border border-emerald-300 bg-white px-2.5 py-1.5 text-[11px] font-medium text-emerald-800 transition-colors hover:bg-emerald-50"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          {audioPlaying
                            ? 'Playing scientist voice advisory…'
                            : 'Listen to audio advisory (Marathi)'}
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                        Assigned scientist is reviewing this specimen. Estimated turnaround
                        under 3 hours.
                      </div>
                    )}

                    {activeReferral.labTestReport && (
                      <div className="rounded-lg border border-violet-200 bg-violet-50 p-3.5">
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-violet-800">
                          <Microscope className="h-3.5 w-3.5" />
                          State pathology lab analysis
                        </p>
                        <p className="mt-1.5 font-mono text-xs leading-relaxed text-violet-950">
                          {activeReferral.labTestReport}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* New referral form */}
          <section
            id="referral-form"
            className="overflow-hidden rounded-xl border border-slate-200 bg-white"
          >
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                <Send className="h-4 w-4 text-slate-500" strokeWidth={1.75} />
                {t('submitReferral')}
              </h2>
              <p className="mt-0.5 max-w-3xl text-xs leading-relaxed text-slate-500">
                Unable to identify symptoms from an AI scan? Send high-resolution images
                directly to the nearest Krishi Vigyan Kendra specialist in Karnataka.
              </p>
            </div>

            {formSubmitted && (
              <div className="mx-5 mt-5 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                Case registered and forwarded to the district KVK agronomist. Ticket ID:{' '}
                {activeReferral.id}.
              </div>
            )}

            <form onSubmit={handleCreateReferral} className="grid gap-4 px-5 py-5 sm:grid-cols-3">
              <div>
                <label htmlFor="farmer-name" className={labelClass}>
                  Farmer full name
                </label>
                <input
                  id="farmer-name"
                  type="text"
                  required
                  value={newFarmerName}
                  onChange={(e) => setNewFarmerName(e.target.value)}
                  placeholder="e.g. Dnyaneshwar Patil"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="farmer-contact" className={labelClass}>
                  Mobile contact
                </label>
                <input
                  id="farmer-contact"
                  type="tel"
                  required
                  value={newContact}
                  onChange={(e) => setNewContact(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="district" className={labelClass}>
                  District
                </label>
                <select
                  id="district"
                  value={newDistrict}
                  onChange={(e) => setNewDistrict(e.target.value)}
                  className={inputClass}
                >
                  <option value="Raichur">Raichur (North Eastern Dry Zone)</option>
                  <option value="Kolar">Kolar (Eastern Dry Zone)</option>
                  <option value="Belagavi">Belagavi (Northern Transition Zone)</option>
                  <option value="Davanagere">
                    Davanagere (Central Dry Zone)
                  </option>
                  <option value="Bengaluru Urban">Bengaluru Urban (Eastern Dry Zone)</option>
                </select>
              </div>

              <div>
                <label htmlFor="taluka" className={labelClass}>
                  Taluka &amp; village
                </label>
                <input
                  id="taluka"
                  type="text"
                  required
                  value={newTaluka}
                  onChange={(e) => setNewTaluka(e.target.value)}
                  placeholder="e.g. Sindhanur / Gorebal"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="crop" className={labelClass}>
                  Crop
                </label>
                <select
                  id="crop"
                  value={newCrop}
                  onChange={(e) => setNewCrop(e.target.value as CropId)}
                  className={inputClass}
                >
                  {crops.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.emoji} {tCrops(c.id)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="crop-stage" className={labelClass}>
                  Crop stage
                </label>
                <select
                  id="crop-stage"
                  value={newCropStage}
                  onChange={(e) => setNewCropStage(e.target.value as CropStage)}
                  className={inputClass}
                >
                  <option value="nursery">Nursery / seedling</option>
                  <option value="vegetative">Vegetative</option>
                  <option value="flowering">Flowering</option>
                  <option value="fruiting">Fruiting / boll formation</option>
                  <option value="maturity">Harvest maturity</option>
                </select>
              </div>

              <div className="sm:col-span-3">
                <label htmlFor="notes" className={labelClass}>
                  Observed symptoms, pheromone catch, or chemical history
                </label>
                <textarea
                  id="notes"
                  rows={3}
                  required
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Describe leaf spots, wilting, moth catch in traps, recent weather (rain/fog), or previous pesticide sprays…"
                  className={cn(inputClass, 'resize-y leading-relaxed')}
                />
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4 sm:col-span-3">
                <p className="hidden text-[11px] text-slate-500 sm:block">
                  Tickets are triaged within 3 working hours by the assigned KVK.
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? 'Registering ticket…' : 'Dispatch sample to KVK agronomist'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* TAB 2: Agronomist console */}
      {activeTab === 'agronomist' && (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white animate-fade-in">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Microscope className="h-4 w-4 text-slate-500" strokeWidth={1.75} />
              Agronomist review &amp; diagnostic validation
            </h2>
            <p className="mt-0.5 max-w-3xl text-xs leading-relaxed text-slate-500">
              Authorised interface for KVK scientists, SAU plant pathologists, and Gram
              Krishi Sahayak extension officers to evaluate farmer sample tickets.
            </p>
          </div>

          <div className="grid gap-5 px-5 py-5 lg:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  Current selected case
                </span>
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 text-[11px] font-medium',
                    activeStatus.text
                  )}
                >
                  <span className={cn('h-1.5 w-1.5 rounded-full', activeStatus.dot)} />
                  {activeStatus.label}
                </span>
              </div>
              <p className="mt-2 font-mono text-sm text-slate-800">
                {activeReferral.id} · {activeReferral.farmerName}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {activeReferral.village}, {activeReferral.district} · Crop:{' '}
                <span className="capitalize">{activeReferral.crop}</span>
              </p>
              <p className="mt-2.5 border-l-2 border-slate-300 pl-3 text-xs italic leading-relaxed text-slate-600">
                “{activeReferral.notes}”
              </p>
            </div>

            <div>
              <label htmlFor="advice" className={labelClass}>
                Clinical advice &amp; CIBRC treatment order
              </label>
              <textarea
                id="advice"
                rows={4}
                value={agronomistAdviceInput}
                onChange={(e) => setAgronomistAdviceInput(e.target.value)}
                placeholder="Enter scientific recommendation, biocontrol protocol, water volume, and pre-harvest interval (PHI)…"
                className={cn(inputClass, 'resize-y leading-relaxed')}
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleAgronomistVerify('reviewed')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
                >
                  Confirm diagnosis &amp; issue advisory
                </button>
                <button
                  type="button"
                  onClick={() => handleAgronomistVerify('lab_referred')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  Refer to SAU pathology lab
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: KVK directory */}
      {activeTab === 'directory' && (
        <div className="animate-fade-in">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {karnatakaKvkNetwork.map((kvk) => (
              <article
                key={kvk.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <span className="inline-flex items-center rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-600">
                    {kvk.district}
                  </span>
                  <h3 className="mt-2.5 text-sm font-semibold text-slate-900">
                    {locale === 'mr' ? kvk.nameMr : kvk.nameEn}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-slate-500">{kvk.university}</p>
                  <p className="mt-2.5 text-xs text-slate-600">
                    <span className="font-medium text-slate-800">Lead scientist:</span>{' '}
                    {kvk.leadScientist}
                  </p>
                </div>

                <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <p className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {kvk.phone}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    {kvk.email}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
