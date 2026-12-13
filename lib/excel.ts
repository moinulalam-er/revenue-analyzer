export interface MonthlyRevenue {
  /** Month number, 1-12 */
  month: number;
  /** Month name, e.g. "January" */
  monthName: string;
  /** Revenue value */
  revenue: number;
}

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** Error thrown when a workbook cannot be parsed into monthly revenue data. */
export class ExcelParseError extends Error {}

const EXCEL_HEADER = (value: unknown) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");

function parseMonthNumber(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isInteger(value) && value >= 1 && value <= 12 ? value : null;
  }
  if (typeof value === "string" && /^\d+$/.test(value.trim())) {
    const month = Number.parseInt(value.trim(), 10);
    return month >= 1 && month <= 12 ? month : null;
  }
  return null;
}

function parseRevenue(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === "string") {
    const cleaned = value.replace(/[$,\s]/g, "");
    const parsed = cleaned === "" ? Number.NaN : Number(cleaned);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

/**
 * Parse an uploaded .xlsx file in the browser.
 *
 * Expects the first worksheet to contain a header row with "Month" and
 * "Revenue" columns (in either order).
 */
export async function parseMonthlyRevenueFile(file: File): Promise<MonthlyRevenue[]> {
  if (!file.name.toLowerCase().endsWith(".xlsx")) {
    throw new ExcelParseError("Unsupported file type. Please upload an .xlsx file.");
  }

  const buffer = await file.arrayBuffer();
  // Load the heavy Excel engine only when a file is actually uploaded.
  const XLSX = await import("xlsx");

  const workbook = XLSX.read(buffer, { type: "array" });
  if (workbook.SheetNames.length === 0) {
    throw new ExcelParseError("The workbook does not contain any worksheets.");
  }

  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: null,
  }) as unknown[][];

  const headerIndex = rows.findIndex((row) => {
    const a = EXCEL_HEADER(row[0]);
    const b = EXCEL_HEADER(row[1]);
    return (a === "month" && b === "revenue") || (a === "revenue" && b === "month");
  });

  if (headerIndex === -1) {
    throw new ExcelParseError(
      "Could not identify the required \"Month\" and \"Revenue\" columns. Make sure the first worksheet has a header row with Month and Revenue columns.",
    );
  }

  const monthCol = EXCEL_HEADER(rows[headerIndex][1]) === "month" ? 1 : 0;
  const revenueCol = monthCol === 0 ? 1 : 0;

  const data: MonthlyRevenue[] = [];
  for (let index = headerIndex + 1; index < rows.length; index++) {
    const row = rows[index];
    const month = parseMonthNumber(row[monthCol]);
    const revenue = parseRevenue(row[revenueCol]);
    if (month === null || revenue === null) continue;
    data.push({ month, monthName: MONTH_NAMES[month - 1], revenue });
  }

  const sorted = data.sort((a, b) => a.month - b.month);
  if (sorted.length === 0) {
    throw new ExcelParseError(
      "The worksheet has the right columns but no valid rows. Each row needs a month number (1-12) and a numeric revenue value.",
    );
  }

  return sorted;
}

export function formatCurrency(value: number): string {
  return `$${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

/** Compact currency for stat tiles, e.g. $12.9K, $4.2M. */
export function formatCompactCurrency(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (abs >= 1_000) {
    return `$${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return `$${value.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

export interface RevenueSummary {
  total: number;
  average: number;
  best: MonthlyRevenue | null;
}

export function summarizeRevenue(data: MonthlyRevenue[]): RevenueSummary {
  const total = data.reduce((sum, row) => sum + row.revenue, 0);
  const average = data.length === 0 ? 0 : total / data.length;
  const best = data.reduce<MonthlyRevenue | null>(
    (top, row) => (top === null || row.revenue > top.revenue ? row : top),
    null,
  );
  return { total, average, best };
}