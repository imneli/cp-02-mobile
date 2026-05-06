import { Redirect, Tabs } from 'expo-router';

import { BrutoHeader } from '@/components/BrutoHeader';
import { useAuth } from '@/context/auth';

export default function TabLayout() {
  const { isLoggedIn } = useAuth();

  if (!isLoggedIn) return <Redirect href="/login" />;

  return (
    <Tabs
      screenOptions={({ navigation, route }) => ({
        header: () => <BrutoHeader activeTab={route.name} navigation={navigation} />,
        tabBarStyle: { display: 'none' },
      })}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="scanner" />
      <Tabs.Screen name="admin" />
    </Tabs>
  );
}
