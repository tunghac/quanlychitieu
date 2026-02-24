import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import PeriodBarChart from '../components/period_bar_chart';
import type { ThuChiItem } from '../types/app.types';
import type { PeriodKey } from '../utils/period_chart';

type Props = {
  data: ThuChiItem[];
  loading: boolean;
  error: string;
};

const periodOptions: PeriodKey[] = ['ngay', 'thang', 'nam'];

const periodLabels: Record<PeriodKey, string> = {
  ngay: 'Ngày',
  thang: 'Tháng',
  nam: 'Năm',
};

function localTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = `${now.getMonth() + 1}`.padStart(2, '0');
  const d = `${now.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function filterByPeriod(data: ThuChiItem[], period: PeriodKey): ThuChiItem[] {
  const today = localTodayIso();
  const month = today.slice(0, 7);
  const year = today.slice(0, 4);

  if (period === 'ngay') return data.filter(item => item.ngay.slice(0, 10) === today);
  if (period === 'thang') return data.filter(item => item.ngay.slice(0, 7) === month);
  return data.filter(item => item.ngay.slice(0, 4) === year);
}

function topByCategory(data: ThuChiItem[], loai: 'THU' | 'CHI') {
  const map = new Map<string, number>();

  data
    .filter(item => item.loai === loai)
    .forEach(item => {
      const key = loai === 'THU' ? item.ten_thunhap || 'Khác' : item.ten_chitieu || 'Khác';
      map.set(key, (map.get(key) || 0) + Number(item.gia_tri));
    });

  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
}

export default function ThongKeScreen({ data, loading, error }: Props) {
  const [period, setPeriod] = useState<PeriodKey>('thang');
  const filtered = useMemo(() => filterByPeriod(data, period), [data, period]);
  const topThu = useMemo(() => topByCategory(filtered, 'THU'), [filtered]);
  const topChi = useMemo(() => topByCategory(filtered, 'CHI'), [filtered]);

  return (
    <View style={styles.container}>
      <View style={styles.topHalf}>
        <Text style={styles.title}>Thống kê thu chi</Text>

        <View style={styles.periodRow}>
          {periodOptions.map(key => (
            <Pressable
              key={key}
              style={[styles.periodBtn, period === key ? styles.periodBtnActive : null]}
              onPress={() => setPeriod(key)}
            >
              <Text style={[styles.periodText, period === key ? styles.periodTextActive : null]}>
                {periodLabels[key]}
              </Text>
            </Pressable>
          ))}
        </View>

        {loading ? <ActivityIndicator style={styles.loading} /> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.chartWrap}>
          <PeriodBarChart data={data} period={period} />
        </View>
      </View>

      <View style={styles.bottomHalf}>
        <View style={styles.rankCard}>
          <Text style={styles.rankTitle} numberOfLines={2}>
            Thống kê thu nhập nhiều nhất
          </Text>
          {topThu.length === 0 ? <Text style={styles.rankText}>Không có dữ liệu</Text> : null}
          {topThu.map((item, idx) => (
            <Text key={`thu-${item.name}`} style={styles.rankText} numberOfLines={1} ellipsizeMode="tail">
              {idx + 1}. {item.name}: {item.value.toLocaleString('vi-VN')} đ
            </Text>
          ))}
        </View>

        <View style={styles.rankCard}>
          <Text style={styles.rankTitle} numberOfLines={2}>
            Thống kê chi tiêu nhiều nhất
          </Text>
          {topChi.length === 0 ? <Text style={styles.rankText}>Không có dữ liệu</Text> : null}
          {topChi.map((item, idx) => (
            <Text key={`chi-${item.name}`} style={styles.rankText} numberOfLines={1} ellipsizeMode="tail">
              {idx + 1}. {item.name}: {item.value.toLocaleString('vi-VN')} đ
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 10,
  },
  topHalf: {
    flex: 1.25,
    minHeight: 0,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dbeafe',
    borderRadius: 16,
    padding: 12,
    gap: 8,
    overflow: 'hidden',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
  },
  periodRow: {
    flexDirection: 'row',
    gap: 8,
  },
  periodBtn: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
    paddingVertical: 8,
    backgroundColor: '#ffffff',
  },
  periodBtnActive: {
    backgroundColor: '#e0f2fe',
    borderColor: '#7dd3fc',
  },
  periodText: {
    color: '#334155',
    fontWeight: '700',
  },
  periodTextActive: {
    color: '#0369a1',
  },
  loading: {
    marginTop: 2,
  },
  error: {
    color: '#b91c1c',
    fontWeight: '600',
  },
  chartWrap: {
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
  },
  bottomHalf: {
    flex: 0.75,
    minHeight: 0,
    flexDirection: 'row',
    gap: 10,
  },
  rankCard: {
    flex: 1,
    minWidth: 0,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#dbeafe',
    padding: 10,
    overflow: 'hidden',
  },
  rankTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 8,
    flexShrink: 1,
  },
  rankText: {
    color: '#334155',
    marginBottom: 6,
    fontWeight: '500',
    flexShrink: 1,
  },
});
