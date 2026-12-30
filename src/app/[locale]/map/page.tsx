'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import {
  AlertTriangle,
  ChevronRight,
  Filter,
  Layers,
  Shield,
} from 'lucide-react';
import {
  geospatialOutbreaks,
  karnatakaAgriZones,
  talukaRiskProfiles,
} from '@/data/geospatialData';
import { crops } from '@/data/crops';
import type { GeospatialOutbreak, Severity } from '@/data/types';
import { computeOutbreakClusters } from '@/lib/gisClustering';
import { cn } from '@/lib/utils';

const severityMeta: Record<Severity, { label: string; dot: string; text: string }> = {
  severe: { label: 'Severe', dot: 'bg-rose-500', text: 'text-rose-700' },
  high: { label: 'High', dot: 'bg-amber-500', text: 'text-amber-700' },
  moderate: { label: 'Moderate', dot: 'bg-yellow-400', text: 'text-yellow-700' },
  low: { label: 'Contained', dot: 'bg-emerald-500', text: 'text-emerald-700' },
};

const statusMeta: Record<
  GeospatialOutbreak['status'],
  { label: string; dot: string; text: string }
> = {
  active: { label: 'Active', dot: 'bg-rose-500', text: 'text-rose-700' },
  monitoring: { label: 'Monitoring', dot: 'bg-amber-500', text: 'text-amber-700' },
  contained: { label: 'Contained', dot: 'bg-emerald-500', text: 'text-emerald-700' },
};

const pinColor = (severity: Severity) => {
  if (severity === 'severe') return '#e11d48';
  if (severity === 'high') return '#d97706';
  if (severity === 'moderate') return '#ca8a04';
  return '#059669';
};

const selectClass =
  'rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20';

export default function GeospatialMapPage() {
  const t = useTranslations('map');
  const tCrops = useTranslations('crops');
  const locale = useLocale();

  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [selectedCrop, setSelectedCrop] = useState<string>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [activeOutbreakId, setActiveOutbreakId] = useState<string>(geospatialOutbreaks[0].id);
  const [showClusters, setShowClusters] = useState(true);
  const [selectedClusterId, setSelectedClusterId] = useState<string | null>(null);

  const dynamicClusters = useMemo(() => {
    return computeOutbreakClusters({
      crop: selectedCrop !== 'all' ? selectedCrop : undefined,
    });
  }, [selectedCrop]);

  const activeCluster = useMemo(() => {
    if (!selectedClusterId) return null;
    return dynamicClusters.find((cluster) => cluster.id === selectedClusterId) || null;
  }, [selectedClusterId, dynamicClusters]);

  const districts = useMemo(() => {
    const unique = new Set(geospatialOutbreaks.map((outbreak) => outbreak.district));
    return Array.from(unique);
  }, []);

  const filteredOutbreaks = useMemo(() => {
    return geospatialOutbreaks.filter((outbreak) => {
      const matchDistrict =
        selectedDistrict === 'all' || outbreak.district === selectedDistrict;
      const matchCrop = selectedCrop === 'all' || outbreak.crop === selectedCrop;
      const matchSeverity =
        selectedSeverity === 'all' || outbreak.severity === selectedSeverity;
      return matchDistrict && matchCrop && matchSeverity;
    });
  }, [selectedDistrict, selectedCrop, selectedSeverity]);

  const activeOutbreak = useMemo(() => {
    return (
      geospatialOutbreaks.find((outbreak) => outbreak.id === activeOutbreakId) ||
      filteredOutbreaks[0] ||
      geospatialOutbreaks[0]
    );
  }, [activeOutbreakId, filteredOutbreaks]);

  const activeTalukaProfile = useMemo(() => {
    return talukaRiskProfiles.find(
      (profile) => profile.district === activeOutbreak.district
    );
  }, [activeOutbreak]);

  const activeSeverity = severityMeta[activeOutbreak.severity];
  const activeStatus = statusMeta[activeOutbreak.status];
  const hasFilters =
    selectedDistrict !== 'all' || selectedCrop !== 'all' || selectedSeverity !== 'all';

  return (
    <div className="container-narrow space-y-6 py-8 sm:py-10 animate-fade-in">
      {/* Page header */}
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            <span>Karnataka real-time crop surveillance</span>
            <span className="h-1 w-1 rounded-full bg-slate-300" />
            <span>State agro-surveillance cell</span>
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-950 sm:text-[2rem]">
            {t('title')}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
            {t('subtitle')}
          </p>
        </div>

        <div className="grid w-full grid-cols-3 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 sm:w-auto sm:min-w-[360px]">
          {[
            {
              label: 'Active outbreaks',
              value: geospatialOutbreaks.filter((outbreak) => outbreak.status === 'active')
                .length,
            },
            { label: 'Districts monitored', value: districts.length },
            {
              label: 'Total cases',
              value: geospatialOutbreaks.reduce(
                (sum, outbreak) => sum + outbreak.activeCases,
                0
              ),
            },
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

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
          <Filter className="h-3.5 w-3.5" />
          Filters
        </span>

        <select
          value={selectedDistrict}
          onChange={(e) => setSelectedDistrict(e.target.value)}
          aria-label={t('filterDistrict')}
          className={selectClass}
        >
          <option value="all">{t('allDistricts')}</option>
          {districts.map((district) => (
            <option key={district} value={district}>
              {district}
            </option>
          ))}
        </select>

        <select
          value={selectedCrop}
          onChange={(e) => setSelectedCrop(e.target.value)}
          aria-label={t('filterCrop')}
          className={selectClass}
        >
          <option value="all">{t('allCrops')}</option>
          {crops.map((crop) => (
            <option key={crop.id} value={crop.id}>
              {tCrops(crop.id)}
            </option>
          ))}
        </select>

        <select
          value={selectedSeverity}
          onChange={(e) => setSelectedSeverity(e.target.value)}
          aria-label="Filter by severity"
          className={selectClass}
        >
          <option value="all">All severity levels</option>
          <option value="severe">Critical / severe</option>
          <option value="high">High risk</option>
          <option value="moderate">Moderate risk</option>
          <option value="low">Low / contained</option>
        </select>

        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSelectedDistrict('all');
              setSelectedCrop('all');
              setSelectedSeverity('all');
            }}
            className="ml-auto text-xs font-medium text-emerald-700 underline-offset-2 hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Map and dossier */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <Layers className="h-4 w-4 text-slate-400" strokeWidth={1.75} />
              Karnataka agro-climatic spatial grid
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowClusters((current) => !current)}
                aria-pressed={showClusters}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors',
                  showClusters
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                )}
              >
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    showClusters ? 'bg-emerald-600' : 'bg-slate-300'
                  )}
                />
                Outbreak clusters ({dynamicClusters.length})
              </button>
              <span className="hidden text-[11px] text-slate-500 sm:inline">
                {filteredOutbreaks.length} nodes
              </span>
            </div>
          </div>

          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-slate-200 bg-[#f1f5f3] p-4">
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full opacity-60"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <pattern id="gis-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#cbd5e1" strokeWidth="0.6" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#gis-grid)" />
            </svg>

            <div className="relative flex h-full w-full items-center justify-center">
              <svg viewBox="0 0 540 380" className="h-full w-full">
                <path
                  d="M 395,46 L 360,60 L 330,74 L 280,79 L 230,91 L 180,105 L 130,126 L 85,145 L 50,171 L 45,199 L 75,228 L 110,261 L 125,289 L 170,308 L 170,332 L 215,348 L 270,351 L 325,343 L 375,334 L 410,317 L 430,296 L 480,275 L 495,247 L 485,218 L 470,190 L 460,162 L 445,133 L 420,105 L 415,77 Z"
                  fill="#e2e8f0"
                  fillOpacity="0.9"
                  stroke="#94a3b8"
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                />

                {[
                  { x: 392, y: 104, label: 'N.E. DRY', size: 9 },
                  { x: 158, y: 112, label: 'N. DRY', size: 9 },
                  { x: 262, y: 252, label: 'CENTRAL DRY', size: 9 },
                  { x: 452, y: 226, label: 'E. DRY', size: 9 },
                  { x: 96, y: 214, label: 'COASTAL', size: 9 },
                ].map((region) => (
                  <text
                    key={region.label}
                    x={region.x}
                    y={region.y}
                    fill="#64748b"
                    fontSize={region.size}
                    fontWeight="600"
                    letterSpacing="0.06em"
                  >
                    {region.label}
                  </text>
                ))}

                {filteredOutbreaks.map((outbreak) => {
                  const svgX = ((outbreak.lng - 73.9) / (78.7 - 73.9)) * 480 + 30;
                  const svgY = 380 - (((outbreak.lat - 11.4) / (18.6 - 11.4)) * 340 + 20);
                  const isSelected = outbreak.id === activeOutbreak.id;
                  const color = pinColor(outbreak.severity);

                  return (
                    <g
                      key={outbreak.id}
                      onClick={() => setActiveOutbreakId(outbreak.id)}
                      className="cursor-pointer"
                    >
                      {isSelected && (
                        <circle
                          cx={svgX}
                          cy={svgY}
                          r={outbreak.containmentRadiusKm * 2.5}
                          fill={color}
                          fillOpacity="0.08"
                          stroke={color}
                          strokeWidth="1.25"
                          strokeDasharray="3 3"
                        />
                      )}

                      <circle
                        cx={svgX}
                        cy={svgY}
                        r={isSelected ? '8' : '5.5'}
                        fill={color}
                        stroke="#ffffff"
                        strokeWidth="1.75"
                      />

                      <text
                        x={svgX}
                        y={svgY - 12}
                        textAnchor="middle"
                        fill="#0f172a"
                        fontSize="9"
                        fontWeight="600"
                        className="pointer-events-none"
                      >
                        {outbreak.district}
                      </text>
                    </g>
                  );
                })}

                {showClusters &&
                  dynamicClusters.map((cluster) => {
                    if (!cluster.svgCoords) return null;
                    const isSelected = cluster.id === selectedClusterId;
                    const strokeColor =
                      cluster.alertLevel === 'red'
                        ? '#dc2626'
                        : cluster.alertLevel === 'orange'
                        ? '#d97706'
                        : '#ca8a04';

                    return (
                      <g
                        key={cluster.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedClusterId(cluster.id);
                        }}
                        className="cursor-pointer"
                      >
                        <circle
                          cx={cluster.svgCoords.x}
                          cy={cluster.svgCoords.y}
                          r={cluster.svgCoords.r}
                          fill={strokeColor}
                          fillOpacity={isSelected ? 0.18 : 0.08}
                          stroke={strokeColor}
                          strokeWidth={isSelected ? 2 : 1.25}
                          strokeDasharray={cluster.alertLevel === 'red' ? '4 2' : 'none'}
                        />
                        <circle
                          cx={cluster.svgCoords.x}
                          cy={cluster.svgCoords.y}
                          r={isSelected ? 6 : 4.5}
                          fill={strokeColor}
                          stroke="#ffffff"
                          strokeWidth="1.5"
                        />
                        <text
                          x={cluster.svgCoords.x}
                          y={cluster.svgCoords.y - cluster.svgCoords.r - 4}
                          fill={strokeColor}
                          fontSize="9"
                          fontWeight="600"
                          textAnchor="middle"
                          className="pointer-events-none"
                        >
                          {cluster.diseaseName.split(' ')[0]} ({cluster.incidentCount})
                        </text>
                      </g>
                    );
                  })}
              </svg>
            </div>

            <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-3 rounded-md border border-slate-200 bg-white/95 px-2.5 py-1.5 text-[10px] text-slate-600 shadow-sm">
              {[
                { color: 'bg-rose-500', label: 'Severe / red alert' },
                { color: 'bg-amber-500', label: 'High watch' },
                { color: 'bg-emerald-500', label: 'Contained' },
              ].map((item) => (
                <span key={item.label} className="inline-flex items-center gap-1.5">
                  <span className={cn('h-1.5 w-1.5 rounded-full', item.color)} />
                  {item.label}
                </span>
              ))}
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-slate-500">
            Click any node to inspect its containment radius, pheromone trap readings, and
            recommended containment protocol.
          </p>
        </section>

        <div className="space-y-4 lg:col-span-5">
          {activeCluster && (
            <section className="space-y-4 rounded-xl border border-rose-200 bg-white p-5 animate-fade-in">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-rose-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                    Outbreak cluster
                  </span>
                  <h2 className="mt-1 text-base font-semibold text-slate-900">
                    {activeCluster.diseaseName}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {activeCluster.district} · {activeCluster.talukas.join(', ')}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-rose-700">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {activeCluster.alertLevel.toUpperCase()}
                </span>
              </div>

              <dl className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { label: 'Containment radius', value: `${activeCluster.radiusKm} km` },
                  {
                    label: 'Corroborated scans',
                    value: `${activeCluster.incidentCount} reports`,
                  },
                  {
                    label: 'Arable threat',
                    value: `~${activeCluster.estimatedAcreage} ha`,
                  },
                  { label: 'Surveillance window', value: activeCluster.earliestReport },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-2.5"
                  >
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                      {item.label}
                    </dt>
                    <dd className="mt-0.5 font-medium text-slate-800">{item.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="rounded-lg border border-rose-100 bg-rose-50/60 p-3 text-xs leading-relaxed text-slate-700">
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-rose-700">
                  Emergency state directive
                </p>
                <p className="mt-1">{activeCluster.containmentProtocol}</p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedClusterId(null)}
                className="text-[11px] font-medium text-slate-500 underline-offset-2 hover:text-slate-800 hover:underline"
              >
                Close cluster dossier
              </button>
            </section>
          )}

          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-slate-500">
                  {activeOutbreak.id}
                </span>
                <h2 className="mt-1 text-base font-semibold text-slate-900">
                  {locale === 'mr' ? activeOutbreak.talukaMr : activeOutbreak.taluka},{' '}
                  {locale === 'mr' ? activeOutbreak.districtMr : activeOutbreak.district}
                </h2>
              </div>
              <span
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium',
                  activeSeverity.text
                )}
              >
                <span className={cn('h-1.5 w-1.5 rounded-full', activeSeverity.dot)} />
                {activeSeverity.label}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                {
                  label: 'Target crop & pathogen',
                  value: `${activeOutbreak.crop.toUpperCase()} · ${activeOutbreak.diseaseName}`,
                },
                { label: 'Reported cases', value: `${activeOutbreak.activeCases} farms` },
                {
                  label: 'Containment perimeter',
                  value: `${activeOutbreak.containmentRadiusKm} km radius`,
                },
                {
                  label: 'Pheromone trap average',
                  value: `${activeOutbreak.trapCountAverage} moths/trap`,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-2.5"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                    {item.label}
                  </p>
                  <p className="mt-0.5 font-medium leading-snug text-slate-800">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            {activeTalukaProfile && (
              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                <span className="text-slate-500">Taluka risk index</span>
                <span className="font-semibold tabular-nums text-slate-800">
                  {activeTalukaProfile.riskScore}/100
                </span>
              </div>
            )}

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <h3 className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-600">
                <Shield className="h-3.5 w-3.5 text-slate-500" />
                Active containment protocol
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600">
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                  Establish a {activeOutbreak.containmentRadiusKm} km quarantine perimeter
                  around {activeOutbreak.taluka}.
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                  Deploy Gram Krishi Sahayak scouts for 100% boundary farm inspections.
                </li>
                <li className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                  Release bio-agents (Trichogramma cards / Beauveria spray) in concentric
                  rings.
                </li>
              </ul>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-[11px]">
              <span className="text-slate-500">Reported {activeOutbreak.reportedAt}</span>
              <Link
                href={`/${locale}/wizard`}
                className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:text-emerald-800"
              >
                Scan affected sample
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>

          <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-slate-900">
              Karnataka agricultural zones
            </h2>
            <div className="space-y-2">
              {karnatakaAgriZones.map((zone) => (
                <div
                  key={zone.id}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs font-medium text-slate-800">
                      {locale === 'mr' ? zone.nameMr : zone.nameEn}
                    </p>
                    <span
                      className={cn(
                        'mt-1 h-1.5 w-1.5 shrink-0 rounded-full',
                        statusMeta.contained.dot
                      )}
                    />
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {zone.districts.slice(0, 3).join(', ')} + more ·{' '}
                    {zone.primaryCrops
                      .map((cropId) => crops.find((crop) => crop.id === cropId)?.id)
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Outbreak register */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              All monitored outbreak clusters
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Select a row to load its containment dossier and map position.
            </p>
          </div>
          <span className="self-start rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
            {filteredOutbreaks.length} of {geospatialOutbreaks.length} nodes
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                <th scope="col" className="px-5 py-2.5 font-semibold">Cluster</th>
                <th scope="col" className="px-5 py-2.5 font-semibold">District / taluka</th>
                <th scope="col" className="px-5 py-2.5 font-semibold">Crop</th>
                <th scope="col" className="px-5 py-2.5 font-semibold">Threat</th>
                <th scope="col" className="px-5 py-2.5 font-semibold">Severity</th>
                <th scope="col" className="px-5 py-2.5 font-semibold">Cases</th>
                <th scope="col" className="px-5 py-2.5 font-semibold">Status</th>
                <th scope="col" className="px-5 py-2.5 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOutbreaks.map((outbreak) => {
                const severity = severityMeta[outbreak.severity];
                const status = statusMeta[outbreak.status];
                const selected = outbreak.id === activeOutbreak.id;
                return (
                  <tr
                    key={outbreak.id}
                    onClick={() => setActiveOutbreakId(outbreak.id)}
                    className={cn(
                      'cursor-pointer transition-colors',
                      selected ? 'bg-slate-50' : 'hover:bg-slate-50/80'
                    )}
                  >
                    <td className="px-5 py-3 font-mono text-[11px] text-slate-500">
                      {outbreak.id}
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-900">{outbreak.district}</p>
                      <p className="text-xs text-slate-500">{outbreak.taluka}</p>
                    </td>
                    <td className="px-5 py-3 text-xs capitalize text-slate-600">
                      {outbreak.crop}
                    </td>
                    <td className="max-w-[220px] px-5 py-3 text-xs text-slate-600">
                      {outbreak.diseaseName}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 text-xs font-medium',
                          severity.text
                        )}
                      >
                        <span className={cn('h-1.5 w-1.5 rounded-full', severity.dot)} />
                        {severity.label}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs tabular-nums text-slate-600">
                      {outbreak.activeCases}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 text-xs font-medium',
                          status.text
                        )}
                      >
                        <span className={cn('h-1.5 w-1.5 rounded-full', status.dot)} />
                        {status.label}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveOutbreakId(outbreak.id);
                        }}
                        className="text-xs font-medium text-emerald-700 underline-offset-2 hover:text-emerald-800 hover:underline"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredOutbreaks.length === 0 && (
          <p className="px-5 py-10 text-center text-sm text-slate-500">
            No outbreak nodes match the current filters.
          </p>
        )}
      </section>
    </div>
  );
}
