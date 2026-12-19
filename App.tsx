import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SQLiteProvider } from 'expo-sqlite';
import * as SplashScreen from 'expo-splash-screen';

import { RootStackParamList } from './src/types';
import CounterScreen from './src/screens/CounterScreen';
import ZikirlerimScreen from './src/screens/ZikirlerimScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import PrivacyPolicyScreen from './src/screens/PrivacyPolicyScreen';
import { LanguageProvider } from './src/contexts/LanguageContext';
import {
  requestAndScheduleFridayNotif,
  setupNotificationResponseListener,
  isExpoGo,
} from './src/notifications/fridayNotification';

// Native splash otomatik kapanmasın — DB hazır olana kadar beklesin
SplashScreen.preventAutoHideAsync();

const Stack = createStackNavigator<RootStackParamList>();

const ROOT_BG = '#0D2B10';

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: ROOT_BG,
    card: ROOT_BG,
  },
};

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

export default function App() {
  useEffect(() => {
    if (!isExpoGo) {
      const cleanup = setupNotificationResponseListener(() => {});
      requestAndScheduleFridayNotif('tr').catch(() => {});
      return () => cleanup();
    }
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: ROOT_BG }}>
      <SafeAreaProvider>
        <SQLiteProvider
          databaseName="zikirmatik.db"
          onInit={async (db) => {
            await db.execAsync(DB_INIT_SQL);
            // DB hazır — native splash kapat, ana ekrana geç
            await SplashScreen.hideAsync();
          }}
        >
          <LanguageProvider>
            <StatusBar style="light" />
            <NavigationContainer theme={navTheme}>
              <Stack.Navigator
                initialRouteName="Counter"
                detachInactiveScreens={false}
                screenOptions={{
                  headerShown: false,
                  cardStyle: { backgroundColor: ROOT_BG },
                  cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
                }}
              >
                <Stack.Screen name="Counter" component={CounterScreen} />
                <Stack.Screen name="Zikirlerim" component={ZikirlerimScreen} />
                <Stack.Screen name="Settings" component={SettingsScreen} />
                <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
              </Stack.Navigator>
            </NavigationContainer>
          </LanguageProvider>
        </SQLiteProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
