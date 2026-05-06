import * as Haptics from 'expo-haptics';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Theme } from '@/constants/theme';
import { CosmosProduct } from '@/services/cosmos';

interface Props {
  product: CosmosProduct;
  onDelete: (gtin: number) => void;
  onPress?: (product: CosmosProduct) => void;
}

function formatPrice(value: number | null) {
  if (value == null) return '—';
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function DeleteAction() {
  return (
    <View style={styles.deleteAction}>
      <Text style={styles.deleteText}>DELETAR</Text>
    </View>
  );
}

export function LedgerRow({ product, onDelete, onPress }: Props) {
  function handleDelete() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    onDelete(product.gtin);
  }

  return (
    <ReanimatedSwipeable
      renderRightActions={() => <DeleteAction />}
      onSwipeableOpen={() => handleDelete()}
      rightThreshold={80}
    >
      <View style={styles.row}>
        <View style={styles.leftBorder} />
        <Pressable
          style={styles.content}
          onPress={onPress ? () => onPress(product) : undefined}
        >
          <Text style={styles.name} numberOfLines={1}>
            {product.description}
          </Text>
          <Text style={styles.gtin}>{product.gtin}</Text>
        </Pressable>
        <Text style={styles.price}>{formatPrice(product.avg_price)}</Text>
      </View>
    </ReanimatedSwipeable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.background,
    paddingVertical: 14,
    paddingRight: 16,
    borderBottomWidth: 1,
    borderBottomColor: Theme.border,
  },
  leftBorder: {
    width: 3,
    alignSelf: 'stretch',
    backgroundColor: Theme.accent,
    marginRight: 14,
  },
  content: {
    flex: 1,
    gap: 3,
  },
  name: {
    fontFamily: Theme.fontBodyBold,
    fontSize: 15,
    color: Theme.text,
  },
  gtin: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: Theme.textMuted,
  },
  price: {
    fontFamily: Theme.fontDisplay,
    fontSize: 18,
    color: Theme.accent,
    marginLeft: 12,
  },
  deleteAction: {
    backgroundColor: Theme.danger,
    justifyContent: 'center',
    alignItems: 'center',
    width: 100,
  },
  deleteText: {
    fontFamily: Theme.fontDisplay,
    fontSize: 16,
    color: Theme.text,
    letterSpacing: 1,
  },
});
