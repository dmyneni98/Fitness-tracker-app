import React, { useState, useCallback } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { FoodItem, searchAllSources, searchByBarcode } from '../services/foodApi';
import BarcodeScanner from './BarcodeScanner';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSelect: (item: FoodItem, quantity: number) => void;
}

export default function FoodSearchModal({ visible, onClose, onSelect }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [selectedItem, setSelectedItem] = useState<FoodItem | null>(null);
  const [quantity, setQuantity] = useState('1');
  const [searched, setSearched] = useState(false);

  const search = useCallback(async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    const items = await searchAllSources(query.trim());
    setResults(items);
    setLoading(false);
  }, [query]);

  const handleBarcode = useCallback(async (barcode: string) => {
    setShowScanner(false);
    setLoading(true);
    setSearched(true);
    const item = await searchByBarcode(barcode);
    setResults(item ? [item] : []);
    setLoading(false);
  }, []);

  const handleConfirm = useCallback(() => {
    if (!selectedItem) return;
    const qty = parseFloat(quantity) || 1;
    onSelect(selectedItem, qty);
    setSelectedItem(null);
    setQuery('');
    setResults([]);
    setQuantity('1');
    setSearched(false);
    onClose();
  }, [selectedItem, quantity, onSelect, onClose]);

  const handleClose = useCallback(() => {
    setQuery('');
    setResults([]);
    setSelectedItem(null);
    setQuantity('1');
    setSearched(false);
    onClose();
  }, [onClose]);

  if (showScanner) {
    return (
      <Modal visible animationType="slide">
        <BarcodeScanner onScanned={handleBarcode} onClose={() => setShowScanner(false)} />
      </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={handleClose}>
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <Text style={styles.title}>Add Food</Text>
          <TouchableOpacity onPress={handleClose}>
            <Text style={styles.closeBtn}>✕</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchRow}>
          <TextInput
            style={styles.input}
            placeholder="Search food..."
            placeholderTextColor="#C48A9E"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={search}
            returnKeyType="search"
          />
          <TouchableOpacity style={styles.searchBtn} onPress={search}>
            <Text style={styles.btnText}>Search</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.scanBtn} onPress={() => setShowScanner(true)}>
            <Text style={styles.btnText}>Scan</Text>
          </TouchableOpacity>
        </View>

        {loading && <ActivityIndicator style={{ marginTop: 24 }} color="#EC407A" />}

        <FlatList
          data={results}
          keyExtractor={(item) => `${item.source}-${item.id}`}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.resultItem, selectedItem?.id === item.id && styles.selected]}
              onPress={() => setSelectedItem(item)}
            >
              <Text style={styles.foodName}>{item.name}</Text>
              {item.brand ? <Text style={styles.brand}>{item.brand}</Text> : null}
              <Text style={styles.macros}>
                {Math.round(item.calories)} kcal · P {item.protein.toFixed(1)}g · C {item.carbs.toFixed(1)}g · F {item.fat.toFixed(1)}g
              </Text>
              <Text style={styles.source}>{item.source}</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            !loading && searched ? (
              <Text style={styles.empty}>No results found. Try a different search.</Text>
            ) : null
          }
        />

        {selectedItem && (
          <View style={styles.quantityRow}>
            <Text style={styles.quantityLabel}>Servings:</Text>
            <TextInput
              style={styles.quantityInput}
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="decimal-pad"
            />
            <TouchableOpacity style={styles.addBtn} onPress={handleConfirm}>
              <Text style={styles.addBtnText}>Add</Text>
            </TouchableOpacity>
          </View>
        )}
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF5F8' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F8BBD9',
    backgroundColor: '#fff',
  },
  title: { fontSize: 18, fontWeight: '700', color: '#880E4F' },
  closeBtn: { fontSize: 20, color: '#EC407A', padding: 4 },
  searchRow: { flexDirection: 'row', padding: 12, gap: 8, backgroundColor: '#fff' },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#F8BBD9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 15,
    color: '#880E4F',
    backgroundColor: '#FFF5F8',
  },
  searchBtn: {
    backgroundColor: '#EC407A',
    borderRadius: 10,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  scanBtn: {
    backgroundColor: '#F48FB1',
    borderRadius: 10,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  resultItem: {
    padding: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F8BBD9',
    backgroundColor: '#fff',
  },
  selected: { backgroundColor: '#FCE4EC' },
  foodName: { fontSize: 15, fontWeight: '600', color: '#880E4F' },
  brand: { fontSize: 13, color: '#C48A9E', marginTop: 2 },
  macros: { fontSize: 13, color: '#555', marginTop: 4 },
  source: { fontSize: 11, color: '#F48FB1', marginTop: 2, textTransform: 'uppercase' },
  empty: { textAlign: 'center', marginTop: 32, color: '#C48A9E' },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#F8BBD9',
    backgroundColor: '#fff',
  },
  quantityLabel: { fontSize: 16, color: '#880E4F' },
  quantityInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#F8BBD9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    backgroundColor: '#FFF5F8',
    color: '#880E4F',
  },
  addBtn: { backgroundColor: '#EC407A', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10 },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
