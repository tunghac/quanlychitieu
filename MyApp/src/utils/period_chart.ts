import type { ThuChiItem } from '../types/app.types';

export type PeriodKey = 'ngay' | 'thang' | 'nam';

export type ChartPoint = {
  label: string;
  thu: number;
  chi: number;
};

export type PeriodChartData = {
  points: ChartPoint[];
  ticks: number[];
  rangeText: string;
  currentDateText: string;
  latestThuDateText: string;
  latestChiDateText: string;
};

const BASE_STEP_BY_PERIOD: Record<PeriodKey, number> = {
  ngay: 1000000,
  thang: 5000000,
  nam: 10000000,
};

function getLocalIsoDate(date: Date) {
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, '0');
  const d = `${date.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDate(isoDate: string) {
  if (!isoDate) return 'Chưa có';
  const [y, m, d] = isoDate.split('-');
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}

function toDate(value: string) {
  if (!value) return null;
  const isoDate = value.slice(0, 10);
  const [y, m, d] = isoDate.split('-');
  const year = Number(y);
  const month = Number(m);
  const day = Number(d);
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) return null;
  const date = new Date(year, month - 1, day);
  return Number.isNaN(date.getTime()) ? null : date;
}

function isInSameYear(date: Date, now: Date) {
  return date.getFullYear() === now.getFullYear();
}

function startOfWeekMonday(date: Date) {
  const copy = new Date(date);
  const day = copy.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  return copy;
}

function addDays(date: Date, days: number) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function toIso(date: Date) {
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, '0');
  const d = `${date.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function rangeForPeriod(period: PeriodKey, now: Date) {
  if (period === 'ngay') {
    const start = startOfWeekMonday(now);
    const end = addDays(start, 6);
    return { start, end, text: `Theo tuần ${formatDate(toIso(start))} - ${formatDate(toIso(end))}` };
  }
  if (period === 'thang') {
    const start = new Date(now.getFullYear(), 0, 1);
    const end = new Date(now.getFullYear(), 11, 31);
    return { start, end, text: `Theo năm ${now.getFullYear()} (12 tháng)` };
  }

  const start = new Date(now.getFullYear() - 2, 0, 1);
  const end = new Date(now.getFullYear(), 11, 31);
  return {
    start,
    end,
    text: `3 năm gần nhất: ${now.getFullYear() - 2} - ${now.getFullYear()}`,
  };
}

function buildPoints(period: PeriodKey, data: ThuChiItem[], now: Date): ChartPoint[] {
  if (period === 'ngay') {
    const labels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    const start = startOfWeekMonday(now);
    const end = addDays(start, 6);
    const points = labels.map(label => ({ label, thu: 0, chi: 0 }));

    data.forEach(item => {
      const date = toDate(item.ngay);
      if (!date) return;
      if (date < start || date > end) return;
      const day = date.getDay();
      const index = day === 0 ? 6 : day - 1;
      if (!points[index]) return;
      if (item.loai === 'THU') points[index].thu += Number(item.gia_tri);
      if (item.loai === 'CHI') points[index].chi += Number(item.gia_tri);
    });

    return points;
  }

  if (period === 'thang') {
    const points = Array.from({ length: 12 }, (_, i) => ({
      label: `T${i + 1}`,
      thu: 0,
      chi: 0,
    }));

    data.forEach(item => {
      const date = toDate(item.ngay);
      if (!date) return;
      if (!isInSameYear(date, now)) return;
      const idx = date.getMonth();
      if (item.loai === 'THU') points[idx].thu += Number(item.gia_tri);
      if (item.loai === 'CHI') points[idx].chi += Number(item.gia_tri);
    });

    return points;
  }

  const years = [now.getFullYear() - 2, now.getFullYear() - 1, now.getFullYear()];
  const points = years.map(y => ({ label: `${y}`, thu: 0, chi: 0 }));

  data.forEach(item => {
    const date = toDate(item.ngay);
    if (!date) return;
    const idx = years.indexOf(date.getFullYear());
    if (idx < 0) return;
    if (item.loai === 'THU') points[idx].thu += Number(item.gia_tri);
    if (item.loai === 'CHI') points[idx].chi += Number(item.gia_tri);
  });

  return points;
}

function niceNumber(value: number) {
  if (value <= 0) return 1;
  const exponent = 10 ** Math.floor(Math.log10(value));
  const fraction = value / exponent;
  let niceFraction = 10;
  if (fraction <= 1) niceFraction = 1;
  else if (fraction <= 2) niceFraction = 2;
  else if (fraction <= 5) niceFraction = 5;
  return niceFraction * exponent;
}

function buildTicks(maxValue: number, period: PeriodKey) {
  const baseStep = BASE_STEP_BY_PERIOD[period];
  const adaptiveStep = niceNumber(maxValue / 4);
  const step = Math.max(baseStep, adaptiveStep);
  const maxRounded = Math.max(step * 4, Math.ceil(maxValue / step) * step);
  const ticks: number[] = [];
  for (let v = maxRounded; v >= 0; v -= step) ticks.push(v);
  return ticks;
}

function latestDateByLoai(data: ThuChiItem[], loai: 'THU' | 'CHI') {
  const dates = data
    .filter(item => item.loai === loai)
    .map(item => item.ngay.slice(0, 10))
    .filter(Boolean)
    .sort();
  return dates.length > 0 ? dates[dates.length - 1] : '';
}

export function formatMoneyVN(value: number) {
  return `${value.toLocaleString('vi-VN')} đ`;
}

export function formatAxisValueVN(value: number) {
  if (value >= 1000000000) return `${(value / 1000000000).toFixed(1).replace('.0', '')} tỷ`;
  if (value >= 1000000) return `${(value / 1000000).toFixed(1).replace('.0', '')} tr`;
  if (value >= 1000) return `${Math.round(value / 1000)}k`;
  return `${value}`;
}

export function buildPeriodChartData(period: PeriodKey, data: ThuChiItem[]): PeriodChartData {
  const now = new Date();
  const points = buildPoints(period, data, now);
  const maxValue = Math.max(...points.map(p => Math.max(p.thu, p.chi)), 0);
  const ticks = buildTicks(maxValue, period);
  const range = rangeForPeriod(period, now);

  const filteredByRange = data.filter(item => {
    const d = toDate(item.ngay);
    if (!d) return false;
    return d >= range.start && d <= range.end;
  });

  return {
    points,
    ticks,
    rangeText: range.text,
    currentDateText: formatDate(getLocalIsoDate(now)),
    latestThuDateText: formatDate(latestDateByLoai(filteredByRange, 'THU')),
    latestChiDateText: formatDate(latestDateByLoai(filteredByRange, 'CHI')),
  };
}
