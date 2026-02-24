import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import PeriodBarChart from '../components/period_bar_chart';
import type { ThuChiItem, UserInfo } from '../types/app.types';
import type { PeriodKey } from '../utils/period_chart';

type Props = {
  user: UserInfo;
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

export default function TaiKhoanScreen({ user, data, loading, error }: Props) {
  const [period, setPeriod] = useState<PeriodKey>('thang');
  const filtered = useMemo(() => filterByPeriod(data, period), [data, period]);

  const soDu = useMemo(() => {
    let thu = 0;
    let chi = 0;
    filtered.forEach(item => {
      if (item.loai === 'THU') thu += Number(item.gia_tri);
      if (item.loai === 'CHI') chi += Number(item.gia_tri);
    });
    return thu - chi;
  }, [filtered]);

  return (
    <View style={styles.container}>
      <View style={styles.headerCard}>
        <View style={styles.avatarRect}>
          <Text style={styles.avatarText}>ẢNH</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.name}>{user.ten}</Text>
          <Text style={styles.info}>Email: {user.email || 'Chưa cập nhật'}</Text>
          <Text style={styles.info}>UID: {user.uid}</Text>
          <Text style={styles.balance}>Số dư hiện tại: {soDu.toLocaleString('vi-VN')} đ</Text>
        </View>
      </View>

      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Biểu đồ tài khoản</Text>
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

        <PeriodBarChart data={data} period={period} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    padding: 12,
    gap: 10,
  },
  headerCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dbeafe',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    minHeight: 116,
  },
  avatarRect: {
    width: 76,
    height: 96,
    borderRadius: 10,
    backgroundColor: '#dbeafe',
    borderWidth: 1,
    borderColor: '#93c5fd',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#0c4a6e',
    fontWeight: '700',
  },
  headerText: {
    marginLeft: 12,
    flex: 1,
  },
  name: {
    fontSize: 21,
    fontWeight: '800',
    color: '#0f172a',
  },
  info: {
    marginTop: 4,
    color: '#334155',
    fontWeight: '500',
  },
  balance: {
    marginTop: 8,
    fontWeight: '800',
    color: '#0f766e',
  },
  chartCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dbeafe',
    borderRadius: 16,
    padding: 12,
    gap: 8,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
  },
  periodRow: {
    flexDirection: 'row',
    gap: 8,
  },
  periodBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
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
});
