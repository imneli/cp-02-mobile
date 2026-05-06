import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState } from 'react';

import { CosmosProduct } from '@/services/cosmos';

type CatalogContextType = {
  products: CosmosProduct[];
  addProduct: (product: CosmosProduct) => void;
  removeProduct: (gtin: number) => void;
  updateProduct: (gtin: number, patch: Partial<Pick<CosmosProduct, 'description' | 'avg_price'>>) => void;
  hasProduct: (gtin: number) => boolean;
};

const STORAGE_KEY = 'bruto_catalog';
const CatalogContext = createContext<CatalogContextType>({} as CatalogContextType);

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<CosmosProduct[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) setProducts(JSON.parse(raw));
    });
  }, []);

  function persist(next: CosmosProduct[]) {
    setProducts(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  function addProduct(product: CosmosProduct) {
    if (hasProduct(product.gtin)) return;
    persist([...products, product]);
  }

  function removeProduct(gtin: number) {
    persist(products.filter((p) => p.gtin !== gtin));
  }

  function updateProduct(gtin: number, patch: Partial<Pick<CosmosProduct, 'description' | 'avg_price'>>) {
    persist(products.map((p) => (p.gtin === gtin ? { ...p, ...patch } : p)));
  }

  function hasProduct(gtin: number) {
    return products.some((p) => p.gtin === gtin);
  }

  return (
    <CatalogContext.Provider value={{ products, addProduct, removeProduct, updateProduct, hasProduct }}>
      {children}
    </CatalogContext.Provider>
  );
}

export const useCatalog = () => useContext(CatalogContext);
