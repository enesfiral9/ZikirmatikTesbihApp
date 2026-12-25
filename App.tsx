import React, { useEffect, useMemo } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SQLiteDatabase, SQLiteProvider } from 'expo-sqlite';
import * as SplashScreen from 'expo-splash-screen';

import { RootStackParamList } from './src/types';
import CounterScreen from './src/screens/CounterScreen';
import ZikirlerimScreen from './src/screens/ZikirlerimScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import PrivacyPolicyScreen from './src/screens/PrivacyPolicyScreen';
import { LanguageProvider } from './src/contexts/LanguageContext';
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import {
  requestAndScheduleFridayNotif,
  setupNotificationResponseListener,
  isExpoGo,
} from './src/notifications/fridayNotification';

// Native splash otomatik kapanmasın — DB ve tema hazır olana kadar beklesin
SplashScreen.preventAutoHideAsync();

const Stack = createStackNavigator<RootStackParamList>();

const DB_INIT_SQL = `
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;
  CREATE TABLE IF NOT EXISTS zikirler (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    arabic_name TEXT    DEFAULT '',
    count       INTEGER NOT NULL DEFAULT 0,
    target      INTEGER NOT NULL DEFAULT 33,
    created_at  TEXT    NOT NULL
  );
  CREATE TABLE IF NOT EXISTS settings (
    key         TEXT PRIMARY KEY,
    value       TEXT
  );
`;

const initDatabase = async (db: SQLiteDatabase) => {
  await db.execAsync(DB_INIT_SQL);
};

const hideSplashSafe = () => {
  SplashScreen.hideAsync().catch(() => {});
};

function AppNavigator() {
  const { rootBgColor } = useTheme();

  useEffect(() => {
    hideSplashSafe();
  }, []);

  const navTheme = useMemo(
    () => ({
      ...DarkTheme,
      colors: {
        ...DarkTheme.colors,
        background: rootBgColor,
        card: rootBgColor,
      },
    }),
    [rootBgColor]
  );

  const screenOptions = useMemo(
    () => ({
      headerShown: false,
      cardStyle: { backgroundColor: rootBgColor },
      cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
    }),
    [rootBgColor]
  );

  return (
    <View style={{ flex: 1, backgroundColor: rootBgColor }}>
      <StatusBar style="light" />
      <NavigationContainer theme={navTheme}>
        <Stack.Navigator
          initialRouteName="Counter"
          detachInactiveScreens={false}
          screenOptions={screenOptions}
        >
          <Stack.Screen name="Counter" component={CounterScreen} />
          <Stack.Screen name="Zikirlerim" component={ZikirlerimScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
          <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </View>
  );
}

export default function App() {
  useEffect(() => {
    if (!isExpoGo) {
      const cleanup = setupNotificationResponseListener(() => {});
      requestAndScheduleFridayNotif('tr').catch(() => {});
      return () => cleanup();
    }
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#000000' }}>
      <SafeAreaProvider>
        <SQLiteProvider
          databaseName="zikirmatik.db"
          onInit={initDatabase}
          onError={hideSplashSafe}
        >
          <LanguageProvider>
            <ThemeProvider>
              <AppNavigator />
            </ThemeProvider>
          </LanguageProvider>
        </SQLiteProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
