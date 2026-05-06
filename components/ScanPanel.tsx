import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { Theme } from '@/constants/theme';
import { CosmosProduct } from '@/services/cosmos';
import { Button } from './Button';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const PANEL_HEIGHT = SCREEN_HEIGHT * 0.6;

interface Props {
  product: CosmosProduct | null;
  isInCatalog: boolean;
  onClose: () => void;
  onAdd: () => void;
}

function DataRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.dataRow}>
      <Text style={styles.dataLabel}>{label}</Text>
      <Text style={styles.dataValue}>{value}</Text>
    </View>
  );
}

function formatPrice(value: number | null) {
  if (value == null) return '—';
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function ScanPanel({ product, isInCatalog, onClose, onAdd }: Props) {
  const translateY = useSharedValue(PANEL_HEIGHT);

  useEffect(() => {
    translateY.value = withSpring(product ? 0 : PANEL_HEIGHT, {
      stiffness: 400,
      damping: 40,
    });
    if (product) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  }, [product]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.panel, animStyle]}>
      {product && (
        <>
          <Text style={styles.productName} numberOfLines={2}>
            {product.description}
          </Text>

          <View style={styles.divider} />

          <View style={styles.dataRows}>
            <DataRow label="GTIN" value={String(product.gtin)} />
            <DataRow label="MARCA" value={product.brand.name} />
            <DataRow label="MÉDIO" value={formatPrice(product.avg_price)} />
            <DataRow label="MÍNIMO" value={formatPrice(product.min_price)} />
            <DataRow label="MÁXIMO" value={formatPrice(product.max_price)} />
          </View>

          <View style={styles.actions}>
            {!isInCatalog ? (
              <Button
                label="Adicionar ao catálogo"
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  onAdd();
                }}
              />
            ) : (
              <View style={styles.inCatalog}>
                <Text style={styles.inCatalogText}>JÁ NO CATÁLOGO</Text>
              </View>
            )}
            <Button label="Fechar" onPress={onClose} variant="secondary" />
          </View>
        </>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: PANEL_HEIGHT,
    backgroundColor: Theme.surface,
    padding: 24,
    gap: 16,
    borderTopWidth: 2,
    borderTopColor: Theme.accent,
  },
  productName: {
    fontFamily: Theme.fontDisplay,
    fontSize: 32,
    color: Theme.text,
    letterSpacing: 1,
  },
  divider: {
    height: 1,
    backgroundColor: Theme.border,
  },
  dataRows: {
    gap: 8,
    flex: 1,
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dataLabel: {
    fontFamily: Theme.fontBodyBold,
    fontSize: 11,
    color: Theme.accent,
    letterSpacing: 1,
  },
  dataValue: {
    fontFamily: 'monospace',
    fontSize: 14,
    color: Theme.text,
  },
  actions: {
    gap: 8,
  },
  inCatalog: {
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Theme.border,
  },
  inCatalogText: {
    fontFamily: Theme.fontBodyBold,
    fontSize: 12,
    color: Theme.textMuted,
    letterSpacing: 2,
  },
});
