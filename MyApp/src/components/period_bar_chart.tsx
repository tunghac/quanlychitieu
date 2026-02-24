import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { buildPeriodChartData, formatAxisValueVN, type PeriodKey } from '../utils/period_chart';
import type { ThuChiItem } from '../types/app.types';

type Props = {
  data: ThuChiItem[];
  period: PeriodKey;
};

export default function PeriodBarChart({ data, period }: Props) {
  const chart = buildPeriodChartData(period, data);
  const maxTick = chart.ticks[0] || 500000;
  const isMonthPeriod = period === 'thang';

  return (
    <View style={styles.wrapper}>
      <View style={styles.metaHeader}>
        <Text style={styles.metaText}>Hiện tại: {chart.currentDateText}</Text>
        <Text style={styles.metaText}>{chart.rangeText}</Text>
      </View>

      <View style={styles.metaRow}>
        <Text style={styles.metaText}>Thu gần nhất: {chart.latestThuDateText}</Text>
        <Text style={styles.metaText}>Chi gần nhất: {chart.latestChiDateText}</Text>
      </View>

      <View style={styles.chartArea}>
        <View style={styles.yAxis}>
          <Text style={styles.yUnitText}>VND</Text>
          {chart.ticks.map(tick => (
            <Text key={tick} style={styles.yTickText}>
              {formatAxisValueVN(tick)}
            </Text>
          ))}
        </View>

        <View style={styles.plotWrap}>
          <View style={styles.gridWrap}>
            {chart.ticks.map(tick => (
              <View key={`line-${tick}`} style={styles.gridLine} />
            ))}
          </View>

          <View style={styles.barsRow}>
            {chart.points.map((point, index) => {
              const thuH: `${number}%` = `${Math.max(4, Math.round((point.thu / maxTick) * 100))}%`;
              const chiH: `${number}%` = `${Math.max(4, Math.round((point.chi / maxTick) * 100))}%`;
              const xLabel = isMonthPeriod ? `${index + 1}` : point.label;
              return (
                <View key={point.label} style={styles.pointCol}>
                  <View style={styles.barsBox}>
                    <View style={[styles.barTrack, isMonthPeriod ? styles.barTrackMonth : null]}>
                      <View style={[styles.bar, styles.barThu, { height: thuH }]} />
                    </View>
                    <View style={[styles.barTrack, isMonthPeriod ? styles.barTrackMonth : null]}>
                      <View style={[styles.bar, styles.barChi, { height: chiH }]} />
                    </View>
                  </View>
                  <Text style={[styles.xLabel, isMonthPeriod ? styles.xLabelMonth : null]}>{xLabel}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>

      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.barThu]} />
          <Text style={styles.legendText}>Thu</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.barChi]} />
          <Text style={styles.legendText}>Chi</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#dbeafe',
    padding: 12,
    gap: 8,
  },
  metaHeader: {
    gap: 2,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  metaText: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '600',
  },
  chartArea: {
    marginTop: 6,
    flexDirection: 'row',
    minHeight: 280,
    flex: 1,
  },
  yAxis: {
    width: 62,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingRight: 6,
    paddingVertical: 2,
  },
  yUnitText: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '700',
  },
  yTickText: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '700',
  },
  plotWrap: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 8,
    paddingVertical: 10,
    overflow: 'hidden',
  },
  gridWrap: {
    ...StyleSheet.absoluteFillObject,
    top: 10,
    bottom: 32,
    left: 8,
    right: 8,
    justifyContent: 'space-between',
  },
  gridLine: {
    width: '100%',
    borderTopWidth: 1,
    borderColor: '#e2e8f0',
  },
  barsRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'flex-end',
    paddingBottom: 6,
  },
  pointCol: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  barsBox: {
    width: '90%',
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-evenly',
    height: '88%',
  },
  barTrack: {
    width: '38%',
    height: '100%',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    backgroundColor: '#e2e8f0',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barTrackMonth: {
    width: '32%',
  },
  bar: {
    width: '100%',
    minHeight: 4,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  barThu: {
    backgroundColor: '#16a34a',
  },
  barChi: {
    backgroundColor: '#dc2626',
  },
  xLabel: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
    width: '100%',
  },
  xLabelMonth: {
    fontSize: 10,
  },
  legendRow: {
    marginTop: 2,
    flexDirection: 'row',
    gap: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    color: '#334155',
    fontWeight: '700',
    fontSize: 12,
  },
});
