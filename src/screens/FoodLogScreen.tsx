import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFoodLog } from '../hooks/useFoodLog';
import FoodEntryCard from '../components/FoodEntryCard';
import FoodSearchModal from '../components/FoodSearchModal';
import { FoodItem } from '../services/foodApi';

export default function FoodLogScreen() {
  const [showSearch, setShowSearch] = useState(false);
  const { entries, addEntry, removeEntry, totals } = useFoodLog();

  const handleSelect = (item: FoodItem, quantity: number) => {
    addEntry({
      name: item.name,
      brand: item.brand,
      calories: item.calories,
      protein: item.protein,
      carbs: item.carbs,
      fat: item.fat,
      servingSize: item.servingSize,
      servingUnit: item.servingUnit,
      quantity,
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.summary}>
          <View style={styles.calorieBadge}>
            <Text style={styles.calorieValue}>{Math.round(totals.calories)}</Text>
            <Text style={styles.calorieLabel}>kcal today</Text>
          </View>
          <View style={styles.macroGrid}>
            <MacroStat label="Protein" value={totals.protein} color="#EC407A" />
            <MacroStat label="Carbs" value={totals.carbs} color="#F48FB1" />
            <MacroStat label="Fat" value={totals.fat} color="#AD1457" />
          </View>
        </View>

        <FlatList
          data={entries}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <FoodEntryCard entry={item} onDelete={removeEntry} />
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🍽</Text>
              <Text style={styles.emptyText}>No food logged today</Text>
              <Text style={styles.emptyHint}>Tap + to add your first entry</Text>
            </View>
          }
          contentContainerStyle={entries.length === 0 && styles.emptyContainer}
        />

        <TouchableOpacity style={styles.fab} onPress={() => setShowSearch(true)}>
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>

        <FoodSearchModal
          visible={showSearch}
          onClose={() => setShowSearch(false)}
          onSelect={handleSelect}
        />
      </View>
    </SafeAreaView>
  );
}

function MacroStat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={styles.macroStat}>
      <Text style={[styles.macroValue, { color }]}>{value.toFixed(1)}g</Text>
      <Text style={styles.macroLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFF5F8' },
  container: { flex: 1 },
  summary: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#EC407A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#F8BBD9',
  },
  calorieBadge: { alignItems: 'center', marginRight: 24 },
  calorieValue: { fontSize: 36, fontWeight: '800', color: '#EC407A' },
  calorieLabel: { fontSize: 12, color: '#C48A9E' },
  macroGrid: { flex: 1, flexDirection: 'row', justifyContent: 'space-around' },
  macroStat: { alignItems: 'center' },
  macroValue: { fontSize: 18, fontWeight: '700' },
  macroLabel: { fontSize: 11, color: '#C48A9E', marginTop: 2 },
  emptyContainer: { flex: 1 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 18, fontWeight: '600', color: '#880E4F' },
  emptyHint: { fontSize: 14, color: '#C48A9E', marginTop: 6 },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#EC407A',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#EC407A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 6,
  },
  fabText: { fontSize: 28, color: '#fff', lineHeight: 32 },
});
