'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import {
  Building2,
  Radio,
  Send,
  ShieldAlert,
  Users,
  Clock,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  BellRing,
  Plane,
  Cpu,
  Award,
  Download,
  RefreshCw,
  MessageSquare,
  MessageCircle,
  Phone,
  AlertTriangle,
  ChevronRight,
} from 'lucide-react';
import { talukaRiskProfiles, type TalukaRiskProfile } from '@/data/geospatialData';
import { DL_BENCHMARK_SPECS } from '@/lib/plantVillageBridge';
import { cn } from '@/lib/utils';

type Channel = 'sms' | 'whatsapp' | 'voice';

const STATUS_META: Record<
  TalukaRiskProfile['surveillanceStatus'],
  { label: string; dot: string; bar: string; soft: string; text: string }
> = {
  red_alert: {
    label: 'Red alert',
    dot: 'bg-rose-500',
    bar: 'bg-rose-500',
    soft: 'bg-rose-50 border-rose-200',
    text: 'text-rose-700',
  },
  orange_warning: {
    label: 'Orange warning',
    dot: 'bg-amber-500',
    bar: 'bg-amber-500',
    soft: 'bg-amber-50 border-amber-200',
    text: 'text-amber-700',
  },
  yellow_watch: {
    label: 'Yellow watch',
    dot: 'bg-yellow-400',
    bar: 'bg-yellow-400',
    soft: 'bg-yellow-50 border-yellow-200',
    text: 'text-yellow-700',
  },
  green_safe: {
    label: 'Normal',
    dot: 'bg-emerald-500',
    bar: 'bg-emerald-500',
    soft: 'bg-emerald-50 border-emerald-200',
    text: 'text-emerald-700',
  },
};

const DISTRICT_REACH: Record<string, { farmers: number; talukas: string }> = {
  Raichur: { farmers: 14820, talukas: 'Sindhanur, Manvi, Devadurga' },
  Kolar: { farmers: 11240, talukas: 'Srinivaspur, Mulbagal, Bangarapet' },
  Belagavi: { farmers: 9360, talukas: 'Athani, Raybag, Chikkodi' },
  Davanagere: { farmers: 10480, talukas: 'Harihar, Honnali, Channagiri' },
  Haveri: { farmers: 12120, talukas: 'Byadgi, Hangal, Shiggaon' },
};

const SURVEILLANCE_TREND = [
  { label: '20 Nov', value: 34 },
  { label: '21 Nov', value: 38 },
  { label: '22 Nov', value: 31 },
  { label: '23 Nov', value: 46 },
  { label: '24 Nov', value: 52 },
  { label: '25 Nov', value: 49 },
  { label: '26 Nov', value: 57 },
  { label: '27 Nov', value: 61 },
  { label: '28 Nov', value: 55 },
  { label: '29 Nov', value: 63 },
  { label: '30 Nov', value: 68 },
  { label: '01 Dec', value: 64 },
  { label: '02 Dec', value: 72 },
  { label: '03 Dec', value: 69 },
];

const TREND_MAX = Math.max(...SURVEILLANCE_TREND.map((point) => point.value));
const numberFmt = new Intl.NumberFormat('en-IN');

type RiskFilter = 'all' | TalukaRiskProfile['surveillanceStatus'];

export default function OfficialsDashboardPage() {
  const t = useTranslations('officials');
  const locale = useLocale();

  const [broadcastSent, setBroadcastSent] = useState(false);
  const [selectedDistrict, setSelectedDistrict] = useState('Raichur');
  const [selectedCrop, setSelectedCrop] = useState('cotton');
  const [riskFilter, setRiskFilter] = useState<RiskFilter>('all');
  const [lastSync, setLastSync] = useState('03 Dec 2026, 08:30 IST');
  const [requestedResources, setRequestedResources] = useState<string[]>([]);
  const [channels, setChannels] = useState<Record<Channel, boolean>>({
    sms: true,
    whatsapp: true,
    voice: false,
  });
  const [messageTemplate, setMessageTemplate] = useState(
    'कृषी विभाग, कर्नाटक सरकार सतर्कता सल्ला: सिंधनूर (रायचूर) परिसरात गुलाबी बोंडअळीचा प्रादुर्भाव आर्थिक नुकसान पातळी (ETL) पेक्षा जास्त नोंदवला गेला आहे. सर्व कापूस उत्पादकांनी ताबडतोब ५ फेरोमोन सापळे लावावेत आणि निंबोळी अर्क ५% किंवा शिफारशीत जैविक नियंत्रणाचा वापर करावा. अधिक माहितीसाठी जवळच्या कृषी सहाय्यकाशी संपर्क साधा.'
  );

  const reach = DISTRICT_REACH[selectedDistrict] ?? DISTRICT_REACH.Raichur;
  const selectedChannels = (Object.keys(channels) as Channel[]).filter((key) => channels[key]);
  const smsSegments = Math.max(1, Math.ceil(messageTemplate.length / 160));
  const canSend = selectedChannels.length > 0 && messageTemplate.trim().length > 0;

  const channelOptions = [
    { id: 'sms' as Channel, label: 'SMS', icon: MessageSquare },
    { id: 'whatsapp' as Channel, label: 'WhatsApp', icon: MessageCircle },
    { id: 'voice' as Channel, label: 'Voice call', icon: Phone },
  ];

  const filteredProfiles = talukaRiskProfiles.filter(
    (profile) => riskFilter === 'all' || profile.surveillanceStatus === riskFilter
  );

  const priorityAlerts = talukaRiskProfiles
    .filter(
      (profile) =>
        profile.surveillanceStatus === 'red_alert' ||
        profile.surveillanceStatus === 'orange_warning'
    )
    .slice(0, 4);

  const kpis = [
    {
      label: t('activeOutbreaks'),
      value: '8',
      suffix: 'zones',
      note: '2 under containment quarantine',
      trend: '+2 this week',
      trendTone: 'text-rose-600',
      trendIcon: TrendingUp,
      icon: ShieldAlert,
    },
    {
      label: t('surveillanceCoverage'),
      value: '94.2',
      suffix: '%',
      note: '30 of 31 districts reporting',
      trend: '+1.4 pts',
      trendTone: 'text-emerald-700',
      trendIcon: TrendingUp,
      icon: Radio,
    },
    {
      label: t('extensionOfficers'),
      value: '1,480',
      suffix: 'officers',
      note: '1,312 active in field today',
      trend: '94.1% deployed',
      trendTone: 'text-slate-500',
      trendIcon: null,
      icon: Users,
    },
    {
      label: t('labTurnaround'),
      value: '4.2',
      suffix: 'hrs',
      note: 'Across 4 state agricultural universities',
      trend: '−0.6 hrs',
      trendTone: 'text-emerald-700',
      trendIcon: TrendingDown,
      icon: Clock,
    },
  ];

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSend) return;
    setBroadcastSent(true);
  };

  const handleTemplateChange = (crop: string) => {
    setSelectedCrop(crop);
    if (crop === 'cotton') {
      setMessageTemplate(
        'कृषी विभाग, कर्नाटक सरकार सतर्कता सल्ला: सिंधनूर (रायचूर) परिसरात गुलाबी बोंडअळीचा प्रादुर्भाव आर्थिक नुकसान पातळी (ETL) पेक्षा जास्त नोंदवला गेला आहे. सर्व कापूस उत्पादकांनी ताबडतोब ५ फेरोमोन सापळे लावावेत आणि निंबोळी अर्क ५% किंवा ट्रायकोकार्डचा वापर करावा.'
      );
    } else if (crop === 'tomato') {
      setMessageTemplate(
        'कृषी विभाग, कर्नाटक सरकार सतर्कता सल्ला: श्रीनिवासपूर (कोलार) परिसरात सलग धुके व ९०% पेक्षा जास्त आर्द्रतेमुळे टोमॅटो पिकावर करपा (Late Blight) रोगाचा तीव्र धोका आहे. शेतकऱ्यांनी पाऊस सुरू होण्यापूर्वी प्रतिबंधक जैविक बुरशीनाशक फवारावे.'
      );
    } else if (crop === 'sugarcane') {
      setMessageTemplate(
        'कृषी विभाग सतर्कता सल्ला: अथणी (बेलगावी) भागात अतिवृष्टी व पाणी साचल्याने ऊसावर तांबेरा/लाल सड रोगाचा प्रसार रोखण्यासाठी शेतातील अतिरिक्त पाण्याचा निचरा त्वरित करा.'
      );
    }
  };

  const toggleChannel = (channel: Channel) => {
    setChannels((current) => ({ ...current, [channel]: !current[channel] }));
  };

  const handleRefresh = () => {
    const now = new Date();
    setLastSync(
      `${now.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'Asia/Kolkata',
      })} IST`
    );
  };

  const handleExport = () => {
    window.print();
  };

  const requestResource = (id: string) => {
    setRequestedResources((current) =>
      current.includes(id) ? current : [...current, id]
    );
  };

  return (
    <div className="container-narrow py-8 sm:py-10 space-y-6 animate-fade-in">
      {/* Dashboard masthead */}
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-4">
          <span className="hidden h-12 w-12 shrink-0 place-items-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 sm:grid">
            <Building2 className="h-6 w-6" strokeWidth={1.75} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              <span>Government of Karnataka</span>
              <span className="h-1 w-1 rounded-full bg-slate-300" />
              <span>Department of Agriculture</span>
            </div>
            <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-950 sm:text-[2rem]">
              {t('title')}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
              {t('subtitle')}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 lg:items-end">
          <span className="inline-flex items-center gap-2 self-start rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 lg:self-auto">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            System operational
          </span>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              Print report
            </button>
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
          </div>
        </div>
      </div>

      <p className="-mt-3 text-[11px] text-slate-500">
        Last synchronised with district offices: <span className="font-medium text-slate-700">{lastSync}</span>
      </p>

      {/* Key surveillance indicators */}
      <section
        aria-label="Key surveillance indicators"
        className="overflow-hidden rounded-xl border border-slate-200 bg-white"
      >
        <div className="grid gap-px bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            const TrendIcon = kpi.trendIcon;
            return (
              <div key={kpi.label} className="bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    {kpi.label}
                  </p>
                  <Icon className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={1.75} />
                </div>
                <p className="mt-3 flex items-baseline gap-1.5 text-slate-950">
                  <span className="text-[1.75rem] font-semibold leading-none tracking-tight tabular-nums">
                    {kpi.value}
                  </span>
                  <span className="text-xs font-medium text-slate-500">{kpi.suffix}</span>
                </p>
                <p className="mt-1.5 text-xs text-slate-500">{kpi.note}</p>
                <p
                  className={cn(
                    'mt-3 inline-flex items-center gap-1 text-[11px] font-medium',
                    kpi.trendTone
                  )}
                >
                  {TrendIcon ? <TrendIcon className="h-3.5 w-3.5" /> : null}
                  {kpi.trend}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* District risk table */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-2">
          <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">{t('districtLeague')}</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Composite score from weather forecast, trap catches and field confirmation.
              </p>
            </div>
            <div className="inline-flex shrink-0 self-start rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'red_alert', label: 'Red' },
                  { id: 'orange_warning', label: 'Orange' },
                  { id: 'yellow_watch', label: 'Watch' },
                  { id: 'green_safe', label: 'Normal' },
                ] as { id: RiskFilter; label: string }[]
              ).map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setRiskFilter(filter.id)}
                  aria-pressed={riskFilter === filter.id}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors',
                    riskFilter === filter.id
                      ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
                      : 'text-slate-500 hover:text-slate-700'
                  )}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                  <th scope="col" className="px-5 py-2.5 font-semibold">District / Taluka</th>
                  <th scope="col" className="px-5 py-2.5 font-semibold">Risk score</th>
                  <th scope="col" className="px-5 py-2.5 font-semibold">Dominant threat</th>
                  <th scope="col" className="px-5 py-2.5 font-semibold">Status</th>
                  <th scope="col" className="px-5 py-2.5 font-semibold">Field response</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProfiles.map((profile) => {
                  const meta = STATUS_META[profile.surveillanceStatus];
                  const isRed = profile.surveillanceStatus === 'red_alert';
                  return (
                    <tr
                      key={`${profile.district}-${profile.taluka}`}
                      className="align-middle transition-colors hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-900">{profile.district}</p>
                        <p className="text-xs text-slate-500">
                          {locale === 'mr' ? profile.talukaMr : profile.taluka}
                        </p>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="w-8 text-right font-mono text-xs font-semibold tabular-nums text-slate-700">
                            {profile.riskScore}
                          </span>
                          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={cn('h-full rounded-full', meta.bar)}
                              style={{ width: `${profile.riskScore}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="max-w-[220px] px-5 py-3 text-xs text-slate-600">
                        {profile.dominantThreat}
                      </td>
                      <td className="px-5 py-3">
                        <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
                          <span className={cn('h-2 w-2 rounded-full', meta.dot)} />
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <p className="text-xs font-medium tabular-nums text-slate-700">
                          {profile.officersAssigned} officers
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {isRed ? 'Quarantine perimeter' : 'Targeted scouting'}
                        </p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredProfiles.length === 0 && (
            <p className="px-5 py-10 text-center text-sm text-slate-500">
              No talukas currently match this filter.
            </p>
          )}
        </section>

        {/* Right-hand context column */}
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Surveillance trend</h2>
                <p className="mt-0.5 text-xs text-slate-500">Field signals logged, last 14 days</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700">
                <TrendingUp className="h-3 w-3" />
                18%
              </span>
            </div>
            <div className="mt-5 flex h-24 items-end gap-1.5">
              {SURVEILLANCE_TREND.map((point, index) => (
                <div
                  key={point.label}
                  className="group flex h-full flex-1 items-end"
                  title={`${point.label}: ${point.value} field signals`}
                >
                  <div
                    className={cn(
                      'w-full rounded-t-sm transition-colors',
                      index === SURVEILLANCE_TREND.length - 1
                        ? 'bg-emerald-600'
                        : 'bg-emerald-200 group-hover:bg-emerald-300'
                    )}
                    style={{ height: `${Math.round((point.value / TREND_MAX) * 100)}%` }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-slate-400">
              <span>{SURVEILLANCE_TREND[0].label}</span>
              <span>{SURVEILLANCE_TREND[SURVEILLANCE_TREND.length - 1].label}</span>
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                <AlertTriangle className="h-4 w-4 text-amber-500" strokeWidth={1.75} />
                Priority alerts
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Talukas requiring immediate follow-up
              </p>
            </div>
            <ul className="divide-y divide-slate-100">
              {priorityAlerts.map((profile) => {
                const meta = STATUS_META[profile.surveillanceStatus];
                return (
                  <li key={`${profile.district}-${profile.taluka}`} className="px-5 py-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900">
                          {profile.district}
                          <span className="font-normal text-slate-500">
                            {' '}
                            · {locale === 'mr' ? profile.talukaMr : profile.taluka}
                          </span>
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {profile.dominantThreat}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-slate-600">
                        <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} />
                        <span className="tabular-nums">{profile.riskScore}</span>
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="border-t border-slate-100 px-5 py-3">
              <Link
                href={`/${locale}/map`}
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800"
              >
                View surveillance map
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>
        </div>
      </div>

      {/* Early warning broadcast console */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <BellRing className="h-4 w-4 text-slate-500" strokeWidth={1.75} />
              {t('broadcastAdvisory')}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Send a geo-targeted bulletin to registered farmers in a high-risk taluka.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Karnataka Agri gateway operational
          </span>
        </div>

        <form onSubmit={handleBroadcast}>
          <div className="grid gap-6 px-5 py-5 lg:grid-cols-[1.25fr_0.75fr]">
            <div className="space-y-4">
              {broadcastSent && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-900"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-medium">{t('broadcastSuccess')}</p>
                    <p className="mt-0.5 text-emerald-700">
                      Channels: {selectedChannels.join(', ').toUpperCase()} · Reference KA-EW-{Date.now().toString().slice(-6)}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="target-district"
                    className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500"
                  >
                    {t('targetDistrict')}
                  </label>
                  <select
                    id="target-district"
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value="Raichur">Raichur (Sindhanur / Manvi)</option>
                    <option value="Kolar">Kolar (Srinivaspur / Mulbagal)</option>
                    <option value="Belagavi">Belagavi (Athani / Raybag)</option>
                    <option value="Davanagere">
                      Davanagere (Harihar / Honnali)
                    </option>
                    <option value="Haveri">Haveri (Byadgi / Hangal)</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="target-crop"
                    className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500"
                  >
                    Target crop preset
                  </label>
                  <select
                    id="target-crop"
                    value={selectedCrop}
                    onChange={(e) => handleTemplateChange(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value="cotton">Cotton — Pink bollworm ETL surge</option>
                    <option value="tomato">Tomato — Fog & late blight spore alert</option>
                    <option value="sugarcane">Sugarcane — Waterlogging red rot prevention</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <label
                    htmlFor="advisory-message"
                    className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500"
                  >
                    {t('advisoryMessage')}
                  </label>
                  <span className="text-[11px] tabular-nums text-slate-400">
                    {messageTemplate.length} characters · {smsSegments} SMS{' '}
                    {smsSegments === 1 ? 'segment' : 'segments'}
                  </span>
                </div>
                <textarea
                  id="advisory-message"
                  rows={5}
                  required
                  value={messageTemplate}
                  onChange={(e) => setMessageTemplate(e.target.value)}
                  className="mt-1.5 w-full resize-y rounded-lg border border-slate-300 bg-white p-3 text-xs leading-relaxed text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <fieldset>
                <legend className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  Delivery channels
                </legend>
                <div className="mt-1.5 grid gap-2 sm:grid-cols-3">
                  {channelOptions.map((channel) => {
                    const Icon = channel.icon;
                    const active = channels[channel.id];
                    return (
                      <button
                        key={channel.id}
                        type="button"
                        onClick={() => toggleChannel(channel.id)}
                        aria-pressed={active}
                        className={cn(
                          'flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors',
                          active
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        )}
                      >
                        <Icon
                          className={cn(
                            'h-4 w-4 shrink-0',
                            active ? 'text-emerald-700' : 'text-slate-400'
                          )}
                          strokeWidth={1.75}
                        />
                        <span className="flex-1">{channel.label}</span>
                        {active && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">
                  Estimated reach:{' '}
                  <span className="font-semibold text-slate-800">
                    {numberFmt.format(reach.farmers)} registered farmers
                  </span>
                </p>
                <button
                  type="submit"
                  disabled={!canSend}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  <Send className="h-3.5 w-3.5" />
                  {t('sendBroadcast')}
                </button>
              </div>
            </div>

            {/* Message preview */}
            <aside className="flex flex-col rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                <span>Message preview</span>
                <span>Karnataka Agri</span>
              </div>
              <div className="mt-3 flex-1 rounded-lg border border-slate-200 bg-white p-3">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-emerald-700 text-[10px] font-bold text-white">
                    MA
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-800">Karnataka Agri Advisory</p>
                    <p className="text-[10px] text-slate-400">
                      {selectedChannels.length > 0
                        ? selectedChannels.join(' · ').toUpperCase()
                        : 'No channel selected'}{' '}
                      · now
                    </p>
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-700">
                  {messageTemplate || 'Advisory message will appear here.'}
                </p>
              </div>
              <dl className="mt-4 space-y-2 text-[11px]">
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">District</dt>
                  <dd className="font-medium text-slate-800">{selectedDistrict}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="shrink-0 text-slate-500">Talukas</dt>
                  <dd className="text-right font-medium text-slate-800">{reach.talukas}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Audience</dt>
                  <dd className="font-medium tabular-nums text-slate-800">
                    {numberFmt.format(reach.farmers)}
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </form>
      </section>

      {/* Extension and resource deployment */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Plane className="h-4 w-4 text-slate-500" strokeWidth={1.75} />
              Extension resource deployment
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Allocate biocontrol kits and subsidised drone sprayers to verified hotspot perimeters.
            </p>
          </div>
          <span className="self-start rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
            Zone officer approval required
          </span>
        </div>

        <div className="grid gap-px bg-slate-200 sm:grid-cols-3">
          {[
            {
              id: 'drones',
              label: 'Subsidised drones available',
              value: '42 units',
              note: '8 already deployed to containment zones',
              action: 'Deploy',
            },
            {
              id: 'trichocards',
              label: 'Trichocards in stock',
              value: '12,500 cards',
              note: 'Sufficient for approximately 620 hectares',
              action: 'Distribute',
            },
          ].map((resource) => {
            const requested = requestedResources.includes(resource.id);
            return (
              <div key={resource.id} className="bg-white p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                  {resource.label}
                </p>
                <p className="mt-2 text-xl font-semibold tracking-tight text-slate-950 tabular-nums">
                  {resource.value}
                </p>
                <p className="mt-1 text-xs text-slate-500">{resource.note}</p>
                <button
                  type="button"
                  onClick={() => requestResource(resource.id)}
                  disabled={requested}
                  className={cn(
                    'mt-3 inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors',
                    requested
                      ? 'cursor-default border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  )}
                >
                  {requested ? (
                    <>
                      <CheckCircle2 className="h-3 w-3" />
                      Requested
                    </>
                  ) : (
                    resource.action
                  )}
                </button>
              </div>
            );
          })}

          <div className="bg-white p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
              Emergency helpline queue
            </p>
            <p className="mt-2 text-xl font-semibold tracking-tight text-slate-950 tabular-nums">
              0 waiting
            </p>
            <p className="mt-1 text-xs text-slate-500">Average wait under 30 seconds</p>
            <a
              href="tel:18002334000"
              className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Phone className="h-3 w-3" />
              1800-425-1553
            </a>
          </div>
        </div>

        {requestedResources.length > 0 && (
          <div
            role="status"
            className="border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-600"
          >
            {requestedResources.length} resource request
            {requestedResources.length === 1 ? '' : 's'} queued for zone officer approval.
          </div>
        )}
      </section>

      {/* Detection model specification */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-slate-200 px-5 py-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500">
              <Cpu className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-slate-900">
                  Detection model specification
                </h2>
                <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                  Production
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                YOLO11s-cls · ONNX edge runtime · {DL_BENCHMARK_SPECS.classesCount}{' '}
                crop-pathology classes
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                Top-1
              </p>
              <p className="text-sm font-semibold tabular-nums text-slate-900">
                {DL_BENCHMARK_SPECS.testAccuracyTop1}%
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                Top-5
              </p>
              <p className="text-sm font-semibold tabular-nums text-slate-900">
                {DL_BENCHMARK_SPECS.testAccuracyTop5}%
              </p>
            </div>
          </div>
        </div>

        <dl className="grid gap-px bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { term: 'Architecture', detail: 'YOLO11s-cls (C2PSA)' },
            { term: 'Parameters', detail: DL_BENCHMARK_SPECS.parameterCount },
            {
              term: 'Training images',
              detail: `${numberFmt.format(DL_BENCHMARK_SPECS.trainImages)} train / ${numberFmt.format(
                DL_BENCHMARK_SPECS.valImages
              )} validation`,
            },
            {
              term: 'Validation loss',
              detail: `${DL_BENCHMARK_SPECS.validationLoss} (cross-entropy)`,
            },
          ].map((item) => (
            <div key={item.term} className="bg-white p-4">
              <dt className="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                {item.term}
              </dt>
              <dd className="mt-1 text-xs font-medium text-slate-800">{item.detail}</dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-3xl text-xs leading-relaxed text-slate-600">
            Trained on {numberFmt.format(DL_BENCHMARK_SPECS.totalImages)} verified Indian field
            images across {DL_BENCHMARK_SPECS.classesCount} classes. Primary inference runs
            on-device via ONNX for offline field use; where connectivity permits, results are
            corroborated by multimodal vision analysis and the Karnataka microclimate model.
          </p>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <Award className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.75} />
            Last validated 22 Sep 2026
          </span>
        </div>
      </section>
    </div>
  );
}
