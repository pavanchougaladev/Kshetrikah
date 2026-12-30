'use client';

import { useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  ArrowRight,
  BadgeCheck,
  ChartNoAxesCombined,
  Download,
  Droplets,
  Leaf,
  Sprout,
} from 'lucide-react';

const soilOptions = ['Sandy', 'Loamy', 'Black', 'Red', 'Clayey'];
const cropOptions = ['Rice', 'Maize', 'Wheat', 'Cotton', 'Sugarcane', 'Tomato', 'Potato', 'Chili'];

type RecommendationType = 'crop' | 'fertilizer';

type CropPayload = {
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  temperature: number;
  humidity: number;
  ph: number;
  rainfall: number;
};

type FertilizerPayload = {
  temperature: number;
  humidity: number;
  moisture: number;
  soilType: string;
  cropType: string;
  nitrogen: number;
  potassium: number;
  phosphorous: number;
};

const initialCrop: CropPayload = {
  nitrogen: 90,
  phosphorus: 42,
  potassium: 43,
  temperature: 20.88,
  humidity: 82,
  ph: 6.5,
  rainfall: 202.94,
};

const initialFertilizer: FertilizerPayload = {
  temperature: 26,
  humidity: 52,
  moisture: 38,
  soilType: 'Sandy',
  cropType: 'Maize',
  nitrogen: 37,
  potassium: 0,
  phosphorous: 0,
};

const inputClass =
  'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20';
const labelClass =
  'text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500';

export default function RecommendationPage() {
  const [type, setType] = useState<RecommendationType>('crop');
  const [cropData, setCropData] = useState<CropPayload>(initialCrop);
  const [fertilizerData, setFertilizerData] = useState<FertilizerPayload>(initialFertilizer);
  const [result, setResult] = useState<null | { label?: string; name?: string; confidence?: number; score?: number; input?: unknown }>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generatePdfReport = () => {
    if (!result) return;

    const doc = new jsPDF();
    const title = type === 'crop' ? 'CROP RECOMMENDATION REPORT' : 'FERTILIZER ADVISORY REPORT';
    const currentDate = new Date().toLocaleString();
    const reportRef = `KSH-REC-${Date.now().toString().slice(-6)}`;
    const inputData = type === 'crop' ? cropData : fertilizerData;
    const recommendedValue = result.label ?? result.name ?? 'N/A';
    const scoreValue = result.confidence !== undefined ? `${(result.confidence * 100).toFixed(1)}%` : `${(Number(result.score ?? 0) * 100).toFixed(1)}%`;

    // Header Banner
    doc.setFillColor(21, 128, 61);
    doc.rect(0, 0, 210, 30, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(15);
    doc.setFont('helvetica', 'bold');
    doc.text(`KSHETRIKAH - ${title}`, 14, 16);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.text('Government of Karnataka • ICAR Agro-Climatic Decision Support System', 14, 24);

    // Meta Bar
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(8.5);
    doc.text(`Report Reference: ${reportRef}`, 14, 38);
    doc.text(`Generated: ${currentDate}`, 120, 38);
    doc.setDrawColor(226, 232, 240);
    doc.line(14, 41, 196, 41);

    // Section 1: Recommendation Outcome Card
    doc.setFillColor(240, 253, 244);
    doc.roundedRect(14, 47, 182, 34, 2, 2, 'F');
    doc.setDrawColor(187, 247, 208);
    doc.roundedRect(14, 47, 182, 34, 2, 2, 'S');

    doc.setFontSize(10);
    doc.setTextColor(21, 128, 61);
    doc.setFont('helvetica', 'bold');
    doc.text(type === 'crop' ? 'OPTIMAL CROP ADVISORY' : 'TARGETED FERTILIZER SPECIFICATION', 20, 56);

    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text(String(recommendedValue).toUpperCase(), 20, 66);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(`Statistical Match Confidence: ${scoreValue} • Calibrated with ICAR soil agro-climatic clusters`, 20, 74);

    // Section 2: Soil & Environmental Telemetry Table
    doc.setFontSize(11);
    doc.setTextColor(21, 128, 61);
    doc.setFont('helvetica', 'bold');
    doc.text('SOIL & MICROCLIMATE PARAMETERS', 14, 91);

    doc.setFillColor(248, 250, 252);
    doc.roundedRect(14, 95, 182, 54, 2, 2, 'F');
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(14, 95, 182, 54, 2, 2, 'S');

    const entries = Object.entries(inputData as Record<string, string | number>);
    const col1 = entries.slice(0, Math.ceil(entries.length / 2));
    const col2 = entries.slice(Math.ceil(entries.length / 2));

    let rowY = 103;
    col1.forEach(([k, v]) => {
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(`${k.toUpperCase()}:`, 20, rowY);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(String(v), 58, rowY);
      rowY += 9;
    });

    rowY = 103;
    col2.forEach(([k, v]) => {
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(`${k.toUpperCase()}:`, 110, rowY);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(String(v), 148, rowY);
      rowY += 9;
    });

    // Section 3: Agronomic Recommendation Summary
    let sumY = 160;
    doc.setFontSize(11);
    doc.setTextColor(21, 128, 61);
    doc.setFont('helvetica', 'bold');
    doc.text('AGRONOMIC GUIDELINES & NEXT STEPS', 14, sumY);

    doc.setFillColor(248, 250, 252);
    doc.roundedRect(14, sumY + 4, 182, 38, 2, 2, 'F');
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(14, sumY + 4, 182, 38, 2, 2, 'S');

    const summary = type === 'crop'
      ? `Based on entered N-P-K mineral levels, soil pH, ambient temperature, humidity, and rainfall index, ${recommendedValue} provides the highest physiological vigor, water-use efficiency, and yield margin for this agro-climatic zone.`
      : `Based on current soil nutrient depletion telemetry and target crop demand, ${recommendedValue} restores required balance without causing soil salinity stress or fertilizer runoff.`;

    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    const summaryLines = doc.splitTextToSize(summary, 172);
    doc.text(summaryLines, 18, sumY + 12);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(21, 128, 61);
    doc.text('• Soil Test Verification:', 18, sumY + 28);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text('Re-verify with local Soil Health Card (SHC) laboratory once every crop season.', 62, sumY + 28);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(21, 128, 61);
    doc.text('• Application Timing:', 18, sumY + 35);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text('Apply split doses during morning hours with adequate soil moisture.', 62, sumY + 35);

    // Footer
    doc.setDrawColor(226, 232, 240);
    doc.line(14, 275, 196, 275);
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.setFont('helvetica', 'normal');
    doc.text('Kshetrikah Precision Agronomy Decision Support System • Government of Karnataka KSInS', 14, 281);
    doc.text('Official Advisory', 172, 281);

    doc.save(`${type}-recommendation-report-${Date.now()}.pdf`);
  };

  const handleChange = (
    setter: React.Dispatch<React.SetStateAction<any>>,
    key: string,
    value: string
  ) => {
    setter((prev: any) => ({ ...prev, [key]: Number.isFinite(Number(value)) ? Number(value) : value }));
  };

  const submitRecommendation = async () => {
    setLoading(true);
    setError(null);

    try {
      const payload = type === 'crop' ? { type: 'crop', ...cropData } : { type: 'fertilizer', ...fertilizerData };
      const response = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await response.json();

      if (!response.ok || !json.ok) {
        throw new Error(json.error || 'Unable to fetch recommendation.');
      }

      setResult(json.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch recommendation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-narrow space-y-6 py-8 sm:py-10 animate-fade-in">
      {/* Page header */}
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            <span>Precision agronomy</span>
            <span className="h-1 w-1 rounded-full bg-slate-300" />
            <span>ICAR agro-climatic dataset</span>
          </div>
          <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-950 sm:text-[2rem]">
            Crop &amp; fertilizer recommendation engine
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
            Recommend the most suitable crop or fertilizer mix from measured field
            conditions, calibrated against ICAR soil and microclimate clusters.
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 sm:w-auto sm:min-w-[280px]">
          {[
            { label: 'Model', value: 'ICAR-RF' },
            { label: 'Inputs', value: type === 'crop' ? '7 parameters' : '8 parameters' },
          ].map((metric) => (
            <div key={metric.label} className="bg-white px-3 py-3 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                {metric.label}
              </p>
              <p className="mt-1 text-sm font-semibold tracking-tight text-slate-950 tabular-nums">
                {metric.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Input form */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">Field parameters</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Enter the latest soil test and weather station readings for this plot.
            </p>
          </div>

          <div className="space-y-5 px-5 py-5">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              <ModeButton active={type === 'crop'} onClick={() => setType('crop')} label="Crop" icon={<Leaf className="h-3.5 w-3.5" />} />
              <ModeButton active={type === 'fertilizer'} onClick={() => setType('fertilizer')} label="Fertilizer" icon={<Droplets className="h-3.5 w-3.5" />} />
            </div>

            {type === 'crop' ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nitrogen (N)" value={cropData.nitrogen} onChange={(value) => handleChange(setCropData, 'nitrogen', value)} />
                <Field label="Phosphorus (P)" value={cropData.phosphorus} onChange={(value) => handleChange(setCropData, 'phosphorus', value)} />
                <Field label="Potassium (K)" value={cropData.potassium} onChange={(value) => handleChange(setCropData, 'potassium', value)} />
                <Field label="Temperature (°C)" value={cropData.temperature} onChange={(value) => handleChange(setCropData, 'temperature', value)} />
                <Field label="Humidity (%)" value={cropData.humidity} onChange={(value) => handleChange(setCropData, 'humidity', value)} />
                <Field label="pH" value={cropData.ph} onChange={(value) => handleChange(setCropData, 'ph', value)} step="0.01" />
                <Field label="Rainfall (mm)" value={cropData.rainfall} onChange={(value) => handleChange(setCropData, 'rainfall', value)} className="sm:col-span-2" />
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Temperature (°C)" value={fertilizerData.temperature} onChange={(value) => handleChange(setFertilizerData, 'temperature', value)} />
                <Field label="Humidity (%)" value={fertilizerData.humidity} onChange={(value) => handleChange(setFertilizerData, 'humidity', value)} />
                <Field label="Moisture (%)" value={fertilizerData.moisture} onChange={(value) => handleChange(setFertilizerData, 'moisture', value)} />
                <SelectField
                  label="Soil type"
                  value={fertilizerData.soilType}
                  options={soilOptions}
                  onChange={(value) => handleChange(setFertilizerData, 'soilType', value)}
                />
                <SelectField
                  label="Crop type"
                  value={fertilizerData.cropType}
                  options={cropOptions}
                  onChange={(value) => handleChange(setFertilizerData, 'cropType', value)}
                />
                <Field label="Nitrogen (N)" value={fertilizerData.nitrogen} onChange={(value) => handleChange(setFertilizerData, 'nitrogen', value)} />
                <Field label="Potassium (K)" value={fertilizerData.potassium} onChange={(value) => handleChange(setFertilizerData, 'potassium', value)} />
                <Field label="Phosphorous (P)" value={fertilizerData.phosphorous} onChange={(value) => handleChange(setFertilizerData, 'phosphorous', value)} />
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-800">
                {error}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <p className="hidden text-[11px] text-slate-500 sm:block">
                Values are not persisted; the recommendation is computed per request.
              </p>
              <button
                type="button"
                onClick={submitRecommendation}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Checking dataset…' : 'Get recommendation'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* Result */}
        <aside className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <ChartNoAxesCombined className="h-4 w-4 text-slate-500" strokeWidth={1.75} />
              Recommendation
            </h2>
            {result && (
              <button
                type="button"
                onClick={generatePdfReport}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" />
                PDF report
              </button>
            )}
          </div>

          {!result ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-12 text-center">
              <span className="grid h-11 w-11 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400">
                <Sprout className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <div>
                <p className="text-sm font-medium text-slate-800">No advisory generated</p>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                  Submit field values to see the recommended crop or fertilizer mix.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4 px-5 py-5">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-emerald-800">
                  {type === 'crop' ? 'Optimal crop' : 'Recommended fertilizer'}
                </p>
                <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
                  {result.label ?? result.name ?? 'Unknown'}
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200">
                <div className="bg-white px-3 py-2.5">
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                    Confidence
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold tabular-nums text-slate-900">
                    {result.confidence !== undefined
                      ? `${(result.confidence * 100).toFixed(1)}%`
                      : `${(Number(result.score ?? 0) * 100).toFixed(1)}%`}
                  </dd>
                </div>
                <div className="bg-white px-3 py-2.5">
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                    Advisory type
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold text-slate-900">
                    {type === 'crop' ? 'Crop' : 'Fertilizer'}
                  </dd>
                </div>
              </dl>

              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-700">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-600">
                  <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Recommendation summary
                </p>
                <p className="mt-1.5">
                  {type === 'crop'
                    ? `The model suggests growing ${result.label} based on the provided soil and weather inputs.`
                    : `The field matches ${result.name} with a dataset score of ${(Number(result.score ?? 0) * 100).toFixed(1)}%.`}
                </p>
              </div>

              <p className="text-[11px] leading-relaxed text-slate-500">
                Verify against a current Soil Health Card before procurement. Advisory assumes
                uniform plot fertility.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function ModeButton({ active, onClick, label, icon }: { active: boolean; onClick: () => void; label: string; icon: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={[
        'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
        active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900',
      ].join(' ')}
    >
      {icon}
      {label}
    </button>
  );
}

function Field({
  label,
  value,
  onChange,
  step = '1',
  className = '',
}: {
  label: string;
  value: number;
  onChange: (value: string) => void;
  step?: string;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className={labelClass}>{label}</span>
      <input
        type="number"
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass}
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
