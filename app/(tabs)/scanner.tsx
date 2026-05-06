import { CameraView, useCameraPermissions } from 'expo-camera';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';

import { Button } from '@/components/Button';
import { PulsingText } from '@/components/PulsingText';
import { ScanPanel } from '@/components/ScanPanel';
import { Theme } from '@/constants/theme';
import { useCatalog } from '@/context/catalog';
import { CosmosProduct, fetchProduct } from '@/services/cosmos';

function CornerBrackets() {
  const size = 32;
  const thickness = 3;
  const color = Theme.accent;
  const offset = 60;

  const corner = (pos: { top?: number; bottom?: number; left?: number; right?: number }) => {
    const horizontal = pos.left !== undefined
      ? { left: pos.left, borderLeftWidth: thickness, borderLeftColor: color }
      : { right: pos.right, borderRightWidth: thickness, borderRightColor: color };
    const vertical = pos.top !== undefined
      ? { top: pos.top, borderTopWidth: thickness, borderTopColor: color }
      : { bottom: pos.bottom, borderBottomWidth: thickness, borderBottomColor: color };
    return {
      position: 'absolute' as const,
      width: size,
      height: size,
      ...horizontal,
      ...vertical,
    };
  };

  return (
    <>
      <View style={corner({ top: offset, left: offset })} />
      <View style={corner({ top: offset, right: offset })} />
      <View style={corner({ bottom: offset, left: offset })} />
      <View style={corner({ bottom: offset, right: offset })} />
    </>
  );
}

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [product, setProduct] = useState<CosmosProduct | null>(null);
  const { addProduct, hasProduct } = useCatalog();

  async function handleBarcode({ data }: { data: string }) {
    if (scanning) return;
    setScanning(true);
    setLoading(true);
    try {
      const p = await fetchProduct(data);
      setProduct(p);
    } catch (e) {
      Alert.alert('ERRO', e instanceof Error ? e.message : 'Erro ao buscar produto');
      setScanning(false);
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    setProduct(null);
    setScanning(false);
  }

  function handleAdd() {
    if (product) addProduct(product);
  }

  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>CÂMERA NECESSÁRIA</Text>
        <Button label="Conceder permissão" onPress={requestPermission} fullWidth={false} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        onBarcodeScanned={handleBarcode}
        barcodeScannerSettings={{
          barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'qr'],
        }}
      />

      <CornerBrackets />

      <Text style={styles.brandOverlay}>BRUTO</Text>

      {loading && (
        <View style={styles.loadingOverlay}>
          <PulsingText text="buscando..." fontSize={28} />
        </View>
      )}

      <ScanPanel
        product={product}
        isInCatalog={product ? hasProduct(product.gtin) : false}
        onClose={handleClose}
        onAdd={handleAdd}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.background,
  },
  brandOverlay: {
    position: 'absolute',
    top: 16,
    left: 16,
    fontFamily: Theme.fontDisplay,
    fontSize: 18,
    color: Theme.accent,
    letterSpacing: 2,
    opacity: 0.8,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionContainer: {
    flex: 1,
    backgroundColor: Theme.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    padding: 32,
  },
  permissionText: {
    fontFamily: Theme.fontDisplay,
    fontSize: 28,
    color: Theme.text,
    letterSpacing: 2,
    textAlign: 'center',
  },
});
