"use client";

import { useState } from "react";
import {
  MonthlyRevenue,
  parseMonthlyRevenueFile,
  summarizeRevenue,
  formatCompactCurrency,
} from "@/lib/excel";
import RevenueChart from "./revenue-chart";
import RevenueTable from "./revenue-table";

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" aria-hidden="true">
      <path
        d="M12 3v12m0 0 4-4m-4 4-4-4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 16v2a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div
      className="rounded-xl border border-red-200 bg-red-50 px-4 py-3"
      role="alert"
    >
      <div className="flex items-start gap-2 text-sm text-red-800">
        <svg viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 fill-red-600" aria-hidden="true">
          <path
            d="M10 1a9 9 0 1 0 18 9 9 0 0 1-18 9A9 9 0 0 1 10 1Zm0 7.5a1 1 0 0 0-2 0v5a1 1 0 0 0 2 0v-5Zm0-3.25a1.25 1.25 0 1 0 2.5 1.25 1.25 0 0 1-2.5Z"
          />
        </svg>
        <p className="font-medium">{message}</p>
      </div>
    </div>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}

export default function RevenueAnalyzer() {
  const [data, setData] = useState<MonthlyRevenue[] | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);

  async function handleFile(file: File) {
    setParsing(true);
    setError(null);
    try {
      const parsed = await parseMonthlyRevenueFile(file);
      setData(parsed);
      setFileName(file.name);
    } catch (err) {
      setData(null);
      setFileName(null);
      setError(err instanceof Error ? err.message : "Something went wrong while reading the file.");
    } finally {
      setParsing(false);
    }
  }

  const summary = data ? summarizeRevenue(data) : null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <header className="mb-10">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Monthly Revenue Analyzer
        </h1>
        <p className="mt-2 text-slate-500">
          Upload an Excel workbook and visualize your monthly revenue — processed entirely
          in your browser.
        </p>
      </header>

      <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-4">
          <span className="text-slate-400">
            <UploadIcon />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Upload a revenue workbook</h2>
            <p className="text-sm text-slate-500">
              Requires a .xlsx file with a <span className="font-medium">Month</span> (1–12)
              and a <span className="font-medium">Revenue</span> column.
            </p>
          </div>
        </div>

        <input
          type="file"
          accept=".xlsx"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              void handleFile(file);
            }
          }}
          className="mt-4 block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border file:border-slate-300 file:px-3 file:py-1.5 file:text-sm file:bg-slate-50 file:text-slate-700"
        />

        {parsing && (
          <p className="mt-3 text-sm font-medium text-slate-400">Reading workbook…</p>
        )}
        {error && <div className="mt-4"><ErrorBanner message={error} /></div>}
        {fileName && (
          <p className="mt-3 text-xs font-medium text-slate-500">
            Loaded: <span className="text-slate-700">{fileName}</span> — select another
            file above to refresh the chart.
          </p>
        )}
      </div>

      {data && summary ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatTile label="Total revenue" value={formatCompactCurrency(summary.total)} />
            <StatTile label="Average per month" value={formatCompactCurrency(summary.average)} />
            <StatTile
              label="Best month"
              value={
                summary.best
                  ? `${summary.best.monthName} · ${formatCompactCurrency(summary.best.revenue)}`
                  : "—"
              }
            />
          </div>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">Monthly Revenue</h2>
            <p className="mb-4 text-sm text-slate-500">Revenue by month for {fileName}</p>
            <RevenueChart data={data} />
          </div>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">Revenue Data</h2>
            <p className="mb-4 text-sm text-slate-500">
              {data.length} month{data.length === 1 ? "" : "s"} · full breakdown
            </p>
            <RevenueTable data={data} />
          </div>
        </>
      ) : (
        !error && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm text-slate-500">
              No data yet — upload an .xlsx workbook above to see your monthly revenue chart
              and table.
            </p>
          </div>
        )
      )}
    </section>
  );
}