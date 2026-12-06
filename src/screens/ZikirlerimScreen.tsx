import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { useFocusEffect } from '@react-navigation/native';

import { RootStackParamList, Zikir } from '../types';
import { useZikirDB } from '../hooks/useZikirDB';
import ZikirListItem from '../components/ZikirList/ZikirListItem';
import { useLanguage } from '../contexts/LanguageContext';
import { THEMES, Theme } from '../theme/themes';
import * as repo from '../database/zikirRepository';
import { useSQLiteContext } from 'expo-sqlite';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Zikirlerim'>;
};

const ZikirlerimScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useLanguage();
  const db = useSQLiteContext();
  const { zikirler, activeZikirId, loading, deleteZikir, refresh } = useZikirDB({ autoLoad: false });
  const insets = useSafeAreaInsets();

  const [currentTheme, setCurrentTheme] = useState<Theme>(THEMES[0]);
  const [isNightMode, setIsNightMode] = useState(false);

  // Tema ve gece modunu yükle
  useFocusEffect(
    useCallback(() => {
      refresh();
      Promise.all([repo.getThemeId(db), repo.getNightMode(db)]).then(
        ([themeId, nightMode]) => {
          const found = THEMES.find((th) => th.id === themeId) ?? THEMES[0];
          setCurrentTheme(found);
          setIsNightMode(nightMode);
        }
      );
    }, [db, refresh])
  );

  const handleSelectZikir = useCallback(
    (selected: Zikir) => navigation.navigate('Counter', { activeZikir: selected }),
    [navigation]
  );

  const keyExtractor = useCallback((item: Zikir) => String(item.id), []);

  const renderItem = useCallback(
    ({ item }: { item: Zikir }) => (
      <ZikirListItem
        item={item}
        isActive={item.id === activeZikirId}
        onSelect={handleSelectZikir}
        onDelete={deleteZikir}
      />
    ),
    [activeZikirId, handleSelectZikir, deleteZikir]
  );

  const accentColor = isNightMode
    ? currentTheme.nightLcdText
    : currentTheme.outerBorder;

  const bgGradient = (
    isNightMode ? currentTheme.nightBgGradient : currentTheme.bgGradient
  ) as [string, string, string];

  // Header için temanın ilk gradyan rengi (en koyu)
  const headerBg = bgGradient[0];

  const textColor = '#FFFFFF';
  const subTextColor = 'rgba(255,255,255,0.55)';
  const dividerColor = 'rgba(255,255,255,0.1)';
  const cardBg = 'rgba(255,255,255,0.06)';

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={headerBg} />

      {/* Gradyan Arka Plan */}
      <LinearGradient
        colors={bgGradient}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Status bar alanını header rengiyle kapla */}
      <View style={{ height: insets.top, backgroundColor: headerBg }} />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: headerBg }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[styles.backBtn, { borderColor: accentColor + '44' }]}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color={accentColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>
          {t.myZikirTitle}
        </Text>
        <View style={styles.headerRight} />
      </View>

      {/* Liste */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={accentColor} />
        </View>
      ) : zikirler.length === 0 ? (
        <View style={styles.centered}>
          <View
            style={[styles.emptyIconWrap, { borderColor: accentColor + '44' }]}
          >
            <Ionicons name="list-outline" size={40} color={accentColor} />
          </View>
          <Text style={[styles.emptyText, { color: textColor }]}>
            {t.emptyList}
          </Text>
          <Text style={[styles.emptySubtext, { color: subTextColor }]}>
            {t.emptyListSub}
          </Text>
        </View>
      ) : (
        <FlatList
          data={zikirler}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          removeClippedSubviews
          initialNumToRender={12}
          windowSize={7}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + 20 },
          ]}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  headerRight: {
    width: 38,
  },
  listContent: {
    paddingTop: 8,
    paddingHorizontal: 0,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    letterSpacing: 0.2,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default ZikirlerimScreen;
