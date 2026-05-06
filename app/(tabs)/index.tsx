import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

import { Button } from '@/components/Button';
import { LedgerRow } from '@/components/LedgerRow';
import { Theme } from '@/constants/theme';
import { useCatalog } from '@/context/catalog';
import { CosmosProduct } from '@/services/cosmos';

const BARS = [3,1,2,1,4,1,1,2,3,1,2,1,1,3,2,1,4,1,2,1,1,2,3,1,2,1,1,4,2,1,3,1,2,1,1];

function FadedBarcode() {
  const rects: { x: number; width: number }[] = [];
  let x = 0;
  BARS.forEach((w, i) => {
    if (i % 2 === 0) rects.push({ x, width: w * 2 });
    x += w * 2;
  });
  return (
    <Svg width={x * 2} height={120} opacity={0.08}>
      {rects.map((r, i) => (
        <Rect key={i} x={r.x * 2} y={0} width={r.width * 2} height={120} fill={Theme.accent} />
      ))}
    </Svg>
  );
}

function EmptyState() {
  return (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyBarcode}>
        <FadedBarcode />
      </View>
      <Text style={styles.emptyTitle}>VAZIO.</Text>
      <Text style={styles.emptySubtitle}>escaneie algo.</Text>
    </View>
  );
}

export default function HomeScreen() {
  const { products, removeProduct, updateProduct } = useCatalog();
  const [search, setSearch] = useState('');
  const [focusedSearch, setFocusedSearch] = useState(false);
  const [editing, setEditing] = useState<CosmosProduct | null>(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');

  const filtered = search.trim()
    ? products.filter((p) =>
        p.description.toLowerCase().includes(search.toLowerCase()) ||
        String(p.gtin).includes(search),
      )
    : products;

  function openEdit(product: CosmosProduct) {
    setEditing(product);
    setEditName(product.description);
    setEditPrice(product.avg_price != null ? String(product.avg_price) : '');
  }

  function handleSave() {
    if (!editing) return;
    const price = parseFloat(editPrice.replace(',', '.'));
    updateProduct(editing.gtin, {
      description: editName.trim() || editing.description,
      avg_price: isNaN(price) ? editing.avg_price : price,
    });
    setEditing(null);
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={[styles.search, focusedSearch && styles.searchFocused]}
        placeholder="buscar produto..."
        placeholderTextColor={Theme.textMuted}
        value={search}
        onChangeText={setSearch}
        onFocus={() => setFocusedSearch(true)}
        onBlur={() => setFocusedSearch(false)}
      />

      {filtered.length === 0 ? (
        <EmptyState />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.gtin)}
          renderItem={({ item }) => (
            <LedgerRow product={item} onDelete={removeProduct} onPress={openEdit} />
          )}
        />
      )}

      <Modal visible={editing !== null} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>EDITAR</Text>
            <Text style={styles.modalGtin}>{editing?.gtin}</Text>
            <TextInput
              style={styles.input}
              placeholder="descrição"
              placeholderTextColor={Theme.textMuted}
              value={editName}
              onChangeText={setEditName}
            />
            <TextInput
              style={styles.input}
              placeholder="preço médio"
              placeholderTextColor={Theme.textMuted}
              keyboardType="decimal-pad"
              value={editPrice}
              onChangeText={setEditPrice}
            />
            <Button label="Salvar" onPress={handleSave} />
            <Pressable onPress={() => setEditing(null)} style={styles.cancel}>
              <Text style={styles.cancelText}>cancelar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.background,
  },
  search: {
    fontFamily: Theme.fontBody,
    fontSize: 14,
    color: Theme.text,
    backgroundColor: Theme.surface,
    borderBottomWidth: 1,
    borderBottomColor: Theme.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 0,
  },
  searchFocused: {
    borderBottomColor: Theme.accent,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyBarcode: {
    position: 'absolute',
  },
  emptyTitle: {
    fontFamily: Theme.fontDisplay,
    fontSize: 64,
    color: Theme.accent,
    letterSpacing: 4,
  },
  emptySubtitle: {
    fontFamily: Theme.fontBody,
    fontSize: 14,
    color: Theme.textMuted,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: Theme.surface,
    borderTopWidth: 2,
    borderTopColor: Theme.accent,
    padding: 24,
    gap: 12,
  },
  modalTitle: {
    fontFamily: Theme.fontDisplay,
    fontSize: 28,
    color: Theme.accent,
    letterSpacing: 2,
  },
  modalGtin: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: Theme.textMuted,
    marginTop: -4,
  },
  input: {
    fontFamily: Theme.fontBody,
    fontSize: 15,
    color: Theme.text,
    backgroundColor: Theme.background,
    borderWidth: 1,
    borderColor: Theme.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  cancel: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  cancelText: {
    fontFamily: Theme.fontBody,
    fontSize: 13,
    color: Theme.textMuted,
  },
});
