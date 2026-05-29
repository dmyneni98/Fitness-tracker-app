import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useWeightEntries } from '../hooks/useWeightEntries';
import WeightChart from '../components/WeightChart';

export default function WeightScreen() {
  const { entries, addEntry, removeEntry, latest } = useWeightEntries();
  const [weight, setWeight] = useState('');
  const [note, setNote] = useState('');
  const [useKg, setUseKg] = useState(true);
  const unit = useKg ? 'kg' : 'lbs';

  const handleLog = () => {
    const val = parseFloat(weight);
    if (!val || val <= 0) {
      Alert.alert('Invalid weight', 'Please enter a valid weight.');
      return;
    }
    addEntry(val, unit, note.trim() || undefined);
    setWeight('');
    setNote('');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={entries}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={
          <>
            <WeightChart entries={entries} unit={unit} />

            <View style={styles.logCard}>
              <View style={styles.unitRow}>
                <Text style={styles.unitLabel}>kg</Text>
                <Switch
                  value={!useKg}
                  onValueChange={(v) => setUseKg(!v)}
                  trackColor={{ false: '#F8BBD9', true: '#F48FB1' }}
                  thumbColor={useKg ? '#EC407A' : '#EC407A'}
                />
                <Text style={styles.unitLabel}>lbs</Text>
              </View>
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.weightInput}
                  placeholder={`Weight in ${unit}`}
                  placeholderTextColor="#C48A9E"
                  value={weight}
                  onChangeText={setWeight}
                  keyboardType="decimal-pad"
                />
                <TouchableOpacity style={styles.logBtn} onPress={handleLog}>
                  <Text style={styles.logBtnText}>Log</Text>
                </TouchableOpacity>
              </View>
              <TextInput
                style={styles.noteInput}
                placeholder="Note (optional)"
                placeholderTextColor="#C48A9E"
                value={note}
                onChangeText={setNote}
              />
            </View>

            {latest && (
              <View style={styles.latestRow}>
                <Text style={styles.latestLabel}>Last logged:</Text>
                <Text style={styles.latestValue}>
                  {latest.weight} {latest.unit} on {new Date(latest.loggedAt).toLocaleDateString()}
                </Text>
              </View>
            )}

            <Text style={styles.historyTitle}>History</Text>
          </>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.historyItem}
            onLongPress={() => {
              Alert.alert('Delete Entry', 'Remove this weight entry?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: () => removeEntry(item.id) },
              ]);
            }}
          >
            <View>
              <Text style={styles.historyWeight}>
                {item.weight} {item.unit}
              </Text>
              {item.note ? <Text style={styles.historyNote}>{item.note}</Text> : null}
            </View>
            <Text style={styles.historyDate}>
              {new Date(item.loggedAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
            </Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyHistory}>No entries yet — log your first weight above.</Text>
        }
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFF5F8' },
  listContent: { paddingBottom: 32 },
  logCard: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 20,
    padding: 16,
    shadowColor: '#EC407A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
    gap: 12,
    borderWidth: 1,
    borderColor: '#F8BBD9',
  },
  unitRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  unitLabel: { fontSize: 15, color: '#880E4F', fontWeight: '600' },
  inputRow: { flexDirection: 'row', gap: 10 },
  weightInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#F8BBD9',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 18,
    color: '#880E4F',
    backgroundColor: '#FFF5F8',
  },
  logBtn: {
    backgroundColor: '#EC407A',
    paddingHorizontal: 22,
    borderRadius: 12,
    justifyContent: 'center',
    shadowColor: '#EC407A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  logBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  noteInput: {
    borderWidth: 1,
    borderColor: '#F8BBD9',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 14,
    color: '#880E4F',
    backgroundColor: '#FFF5F8',
  },
  latestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 6,
    marginBottom: 8,
  },
  latestLabel: { fontSize: 13, color: '#C48A9E' },
  latestValue: { fontSize: 13, color: '#880E4F', fontWeight: '600' },
  historyTitle: {
    fontSize: 16,
    fontWeight: '700',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
    color: '#880E4F',
  },
  historyItem: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FCE4EC',
  },
  historyWeight: { fontSize: 16, fontWeight: '600', color: '#880E4F' },
  historyNote: { fontSize: 12, color: '#C48A9E', marginTop: 2 },
  historyDate: { fontSize: 13, color: '#F48FB1' },
  emptyHistory: { textAlign: 'center', color: '#C48A9E', marginTop: 24 },
});
