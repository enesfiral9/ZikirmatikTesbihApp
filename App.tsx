import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { RootStackParamList } from './src/types';
import CounterScreen from './src/screens/CounterScreen';
import ZikirlerimScreen from './src/screens/ZikirlerimScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { LanguageProvider } from './src/contexts/LanguageContext';

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <LanguageProvider>
          <StatusBar style="light" />
          <NavigationContainer>
            <Stack.Navigator
              initialRouteName="Counter"
              screenOptions={{ headerShown: false, cardStyleInterpolator: undefined }}
            >
              <Stack.Screen name="Counter" component={CounterScreen} />
              <Stack.Screen name="Zikirlerim" component={ZikirlerimScreen} />
              <Stack.Screen name="Settings" component={SettingsScreen} />
            </Stack.Navigator>
          </NavigationContainer>
        </LanguageProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
