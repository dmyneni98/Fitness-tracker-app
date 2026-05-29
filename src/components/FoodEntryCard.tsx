import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { FoodEntry } from '../services/database';

interface Props {
  entry: FoodEntry;
  onDelete: (id: number) => void;
}

export default function FoodEntryCard({ entry, onDelete }: Props) {
  const totalCalories = Math.round(entry.calories * entry.quantity);
  const time = new Date(entry.loggedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const confirmDelete = () => {
    Alert.alert('Remove Entry', `Remove "${entry.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => onDelete(entry.id) },
    ]);
  };

  return (
    <View style={styles.card}>
      <View style={styles.main}>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{entry.name}</Text>
          {entry.brand ? <Text style={styles.brand}>{entry.brand}</Text> : null}
          <Text style={styles.serving}>
            {entry.quantity} × {entry.servingSize}{entry.servingUnit}
          </Text>
          <View style={styles.macroRow}>
            <MacroPill label="P" value={entry.protein * entry.quantity} color="#EC407A" />
            <MacroPill label="C" value={entry.carbs * entry.quantity} color="#F48FB1" />
            <MacroPill label="F" value={entry.fat * entry.quantity} color="#AD1457" />
          </View>
        </View>
        <View style={styles.right}>
          <Text style={styles.calories}>{totalCalories}</Text>
          <Text style={styles.kcal}>kcal</Text>
          <Text style={styles.time}>{time}</Text>
          <TouchableOpacity onPress={confirmDelete} style={styles.deleteBtn}>
            <Text style={styles.deleteText}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

function MacroPill({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={[styles.pill, { borderColor: color, backgroundColor: color + '18' }]}>
      <Text style={[styles.pillText, { color }]}>
        {label} {value.toFixed(1)}g
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    marginHorizontal: 16,
    marginVertical: 5,
    padding: 14,
    shadowColor: '#EC407A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#FCE4EC',
  },
  main: { flexDirection: 'row', alignItems: 'flex-start' },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '600', color: '#880E4F' },
  brand: { fontSize: 12, color: '#C48A9E', marginTop: 2 },
  serving: { fontSize: 12, color: '#C48A9E', marginTop: 4 },
  macroRow: { flexDirection: 'row', gap: 6, marginTop: 8, flexWrap: 'wrap' },
  pill: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  pillText: { fontSize: 11, fontWeight: '600' },
  right: { alignItems: 'flex-end', minWidth: 64, marginLeft: 8 },
  calories: { fontSize: 22, fontWeight: '700', color: '#EC407A' },
  kcal: { fontSize: 11, color: '#C48A9E', marginTop: -2 },
  time: { fontSize: 11, color: '#F48FB1', marginTop: 8 },
  deleteBtn: { marginTop: 8, padding: 4 },
  deleteText: { fontSize: 14, color: '#F48FB1' },
});
