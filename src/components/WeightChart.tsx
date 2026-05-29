import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { G, Line, Path, Circle, Text as SvgText, Defs, ClipPath, Rect } from 'react-native-svg';
import { WeightEntry } from '../services/database';

interface Props {
  entries: WeightEntry[];
  unit: 'kg' | 'lbs';
}

const W = Dimensions.get('window').width - 32;
const H = 220;
const PAD = { top: 20, right: 20, bottom: 36, left: 44 };
const Y_MIN = 110;
const Y_MAX = 145;
const CHART_W = W - PAD.left - PAD.right;
const CHART_H = H - PAD.top - PAD.bottom;

function xScale(i: number, n: number) {
  return PAD.left + (n === 1 ? CHART_W / 2 : (i / (n - 1)) * CHART_W);
}

function yScale(val: number) {
  return PAD.top + (1 - (val - Y_MIN) / (Y_MAX - Y_MIN)) * CHART_H;
}

const Y_TICKS = [110, 115, 120, 125, 130, 135, 140, 145];

export default function WeightChart({ entries, unit }: Props) {
  if (entries.length < 2) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Log at least 2 entries to see your chart.</Text>
      </View>
    );
  }

  const sorted = [...entries]
    .sort((a, b) => new Date(a.loggedAt).getTime() - new Date(b.loggedAt).getTime())
    .slice(-30);

  const values = sorted.map((e) =>
    unit === 'lbs' && e.unit === 'kg' ? e.weight * 2.20462 : e.weight,
  );

  const pathD = values
    .map((v, i) =>
      `${i === 0 ? 'M' : 'L'}${xScale(i, values.length).toFixed(1)},${yScale(v).toFixed(1)}`,
    )
    .join(' ');

  const maxLabels = Math.min(6, sorted.length);
  const labelIndices = Array.from({ length: maxLabels }, (_, i) =>
    Math.round((i * (sorted.length - 1)) / (maxLabels - 1)),
  );

  return (
    <View style={styles.container}>
      <Svg width={W} height={H}>
        <Defs>
          <ClipPath id="clip">
            <Rect x={PAD.left} y={PAD.top} width={CHART_W} height={CHART_H} />
          </ClipPath>
        </Defs>

        {/* Grid + Y labels */}
        {Y_TICKS.map((tick) => {
          const y = yScale(tick);
          return (
            <G key={tick}>
              <Line x1={PAD.left} y1={y} x2={PAD.left + CHART_W} y2={y} stroke="#F8BBD9" strokeWidth={1} />
              <SvgText x={PAD.left - 6} y={y + 4} textAnchor="end" fontSize={10} fill="#C48A9E">
                {tick}
              </SvgText>
            </G>
          );
        })}

        {/* Y axis */}
        <Line x1={PAD.left} y1={PAD.top} x2={PAD.left} y2={PAD.top + CHART_H} stroke="#F8BBD9" strokeWidth={1} />

        {/* Area fill */}
        <Path
          d={`${pathD} L${xScale(values.length - 1, values.length).toFixed(1)},${(PAD.top + CHART_H).toFixed(1)} L${xScale(0, values.length).toFixed(1)},${(PAD.top + CHART_H).toFixed(1)} Z`}
          fill="#FCE4EC"
          opacity={0.6}
          clipPath="url(#clip)"
        />

        {/* Line */}
        <Path
          d={pathD}
          stroke="#EC407A"
          strokeWidth={2.5}
          fill="none"
          strokeLinejoin="round"
          strokeLinecap="round"
          clipPath="url(#clip)"
        />

        {/* Dots */}
        {values.map((v, i) => (
          <Circle
            key={i}
            cx={xScale(i, values.length)}
            cy={yScale(v)}
            r={4}
            fill="#EC407A"
            stroke="#fff"
            strokeWidth={1.5}
            clipPath="url(#clip)"
          />
        ))}

        {/* X labels */}
        {labelIndices.map((idx) => {
          const d = new Date(sorted[idx].loggedAt);
          return (
            <SvgText
              key={idx}
              x={xScale(idx, sorted.length)}
              y={H - 6}
              textAnchor="middle"
              fontSize={10}
              fill="#C48A9E"
            >
              {`${d.getMonth() + 1}/${d.getDate()}`}
            </SvgText>
          );
        })}
      </Svg>

      <View style={styles.statsRow}>
        <Stat label="Current" value={`${values[values.length - 1].toFixed(1)} ${unit}`} />
        <Stat label="Min" value={`${Math.min(...values).toFixed(1)} ${unit}`} />
        <Stat label="Max" value={`${Math.max(...values).toFixed(1)} ${unit}`} />
        <Stat
          label="Change"
          value={`${values[values.length - 1] - values[0] >= 0 ? '+' : ''}${(values[values.length - 1] - values[0]).toFixed(1)} ${unit}`}
        />
      </View>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: 8, paddingHorizontal: 16 },
  empty: {
    alignItems: 'center',
    padding: 32,
    margin: 16,
    backgroundColor: '#FCE4EC',
    borderRadius: 16,
  },
  emptyText: { color: '#C48A9E', textAlign: 'center' },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 8,
    paddingBottom: 8,
  },
  stat: { alignItems: 'center' },
  statValue: { fontSize: 15, fontWeight: '700', color: '#880E4F' },
  statLabel: { fontSize: 11, color: '#C48A9E', marginTop: 2 },
});
