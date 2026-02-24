import React, { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import type { ThuChiItem, UserInfo } from '../types/app.types';

type Props = {
  user: UserInfo;
  data: ThuChiItem[];
  loading: boolean;
  error: string;
};

function getTodayIsoLocal() {
  const now = new Date();
  const y = now.getFullYear();
  const m = `${now.getMonth() + 1}`.padStart(2, '0');
  const d = `${now.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function HomeScreen({ user, data, loading, error }: Props) {
  const today = getTodayIsoLocal();

  const todayRows = useMemo(() => data.filter(item => item.ngay.slice(0, 10) === today), [data, today]);

  const { tongThu, tongChi, soGiaoDich } = useMemo(() => {
    return todayRows.reduce(
      (acc, item) => {
        const value = Number(item.gia_tri);
        if (item.loai === 'THU') acc.tongThu += value;
        if (item.loai === 'CHI') acc.tongChi += value;
        acc.soGiaoDich += 1;
        return acc;
      },
      { tongThu: 0, tongChi: 0, soGiaoDich: 0 },
    );
  }, [todayRows]);

  const tongThuChi = tongThu + tongChi;
  const tyLeChi = tongThuChi > 0 ? Math.min(100, Math.round((tongChi / tongThuChi) * 100)) : 0;
  const chenhLech = tongThu - tongChi;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Trang chủ</Text>
        <Text style={styles.subtitle}>Xin chào, {user.ten}</Text>
      </View>

      <View style={styles.chartCard}>
        <Text style={styles.sectionTitle}>Chi tiêu trong ngày</Text>

        {loading ? <ActivityIndicator style={styles.loading} /> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.chartContent}>
          <View style={styles.circleWrap}>
            <View style={styles.outerCircle}>
              <View style={styles.innerCircle}>
                <Text style={styles.circlePercent}>{tyLeChi}%</Text>
                <Text style={styles.circleLabel}>Tỷ lệ chi</Text>
              </View>
            </View>
          </View>

          <View style={styles.chartInfo}>
            <Text style={styles.infoLine}>Ngày: {today}</Text>
            <Text style={styles.infoLine}>Số giao dịch: {soGiaoDich}</Text>
            <Text style={styles.infoLine}>Tổng thu + chi: {tongThuChi.toLocaleString('vi-VN')} đ</Text>
            <Text style={[styles.infoLine, chenhLech >= 0 ? styles.positive : styles.negative]}>
              Chênh lệch: {chenhLech.toLocaleString('vi-VN')} đ
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.summaryRow}>
        <View style={styles.summaryCardGreen}>
          <Text style={styles.summaryTitle}>Thu hôm nay</Text>
          <Text style={styles.summaryValue}>{tongThu.toLocaleString('vi-VN')} đ</Text>
        </View>

        <View style={styles.summaryCardRed}>
          <Text style={styles.summaryTitle}>Chi hôm nay</Text>
          <Text style={styles.summaryValue}>{tongChi.toLocaleString('vi-VN')} đ</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
    backgroundColor: '#eef2ff',
  },
  header: {
    gap: 2,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0f172a',
  },
  subtitle: {
    color: '#475569',
    fontWeight: '500',
    fontSize: 15,
  },
  chartCard: {
    flex: 1.2,
    borderRadius: 18,
    padding: 14,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dbeafe',
    gap: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0f172a',
  },
  loading: {
    marginTop: 2,
  },
  error: {
    color: '#b91c1c',
    fontWeight: '600',
  },
  chartContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  circleWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 14,
    borderColor: '#fecaca',
    backgroundColor: '#fee2e2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#fca5a5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circlePercent: {
    fontSize: 28,
    fontWeight: '800',
    color: '#b91c1c',
  },
  circleLabel: {
    marginTop: 2,
    fontSize: 13,
    fontWeight: '700',
    color: '#64748b',
  },
  chartInfo: {
    flex: 1,
    gap: 7,
  },
  infoLine: {
    color: '#334155',
    fontSize: 14,
    fontWeight: '600',
  },
  positive: {
    color: '#15803d',
  },
  negative: {
    color: '#b91c1c',
  },
  summaryRow: {
    flex: 0.72,
    flexDirection: 'row',
    gap: 12,
  },
  summaryCardGreen: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    backgroundColor: '#ecfdf5',
    padding: 16,
    justifyContent: 'center',
  },
  summaryCardRed: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#fecaca',
    backgroundColor: '#fef2f2',
    padding: 16,
    justifyContent: 'center',
  },
  summaryTitle: {
    color: '#334155',
    fontWeight: '700',
    fontSize: 14,
  },
  summaryValue: {
    marginTop: 8,
    color: '#0f172a',
    fontSize: 24,
    fontWeight: '800',
  },
});
