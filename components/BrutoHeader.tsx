import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Theme } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { BrutoLogo } from './BrutoLogo';

type TabName = 'index' | 'scanner' | 'admin';

const TAB_LABELS: Record<TabName, string> = {
  index: 'INÍCIO',
  scanner: 'SCANNER',
  admin: 'ADMIN',
};

interface Props {
  activeTab: string;
  navigation: { navigate: (name: string) => void };
}

export function BrutoHeader({ activeTab, navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { logout, isAdmin } = useAuth();

  const tabs: TabName[] = isAdmin
    ? ['index', 'scanner', 'admin']
    : ['index', 'scanner'];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.inner}>
        <BrutoLogo size="sm" />
        <View style={styles.nav}>
          {tabs.map((tab) => {
            const active = activeTab === tab;
            return (
              <Pressable key={tab} onPress={() => navigation.navigate(tab)} style={styles.navItem}>
                <Text style={[styles.navLabel, active ? styles.navActive : styles.navInactive]}>
                  {TAB_LABELS[tab]}
                </Text>
                {active && <View style={styles.navIndicator} />}
              </Pressable>
            );
          })}
        </View>
        <Pressable onPress={logout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>SAIR</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Theme.background,
    borderBottomWidth: 2,
    borderBottomColor: Theme.accent,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  nav: {
    flexDirection: 'row',
    gap: 20,
  },
  navItem: {
    alignItems: 'center',
    gap: 4,
  },
  navLabel: {
    fontFamily: Theme.fontDisplay,
    fontSize: 16,
    letterSpacing: 1,
  },
  navActive: {
    color: Theme.accent,
  },
  navInactive: {
    color: Theme.textMuted,
  },
  navIndicator: {
    width: 4,
    height: 4,
    backgroundColor: Theme.accent,
  },
  logoutBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: Theme.danger,
  },
  logoutText: {
    fontFamily: Theme.fontDisplay,
    fontSize: 14,
    color: Theme.danger,
    letterSpacing: 1,
  },
});
