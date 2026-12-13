import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  Modal,
  Pressable,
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
  const { zikirler, activeZikirId, loading, resetZikir, deleteZikir, refresh } = useZikirDB({ autoLoad: false });
  const insets = useSafeAreaInsets();

  const [currentTheme, setCurrentTheme] = useState<Theme>(THEMES[0]);
  const [isNightMode, setIsNightMode] = useState(false);
  const [menuItem, setMenuItem] = useState<Zikir | null>(null);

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

  const handleOpenMenu = useCallback((item: Zikir) => {
    setMenuItem(item);
  }, []);

  const handleCloseMenu = useCallback(() => {
    setMenuItem(null);
  }, []);

  const handleMenuContinue = useCallback(() => {
    if (!menuItem) return;
    const selected = menuItem;
    setMenuItem(null);
    navigation.navigate('Counter', { activeZikir: selected });
  }, [menuItem, navigation]);

  const handleMenuReset = useCallback(async () => {
    if (!menuItem) return;
    const id = menuItem.id;
    await resetZikir(id);
    setMenuItem((prev) => (prev ? { ...prev, count: 0 } : null));
  }, [menuItem, resetZikir]);

  const handleMenuDelete = useCallback(async () => {
    if (!menuItem) return;
    const id = menuItem.id;
    setMenuItem(null);
    await deleteZikir(id);
  }, [menuItem, deleteZikir]);

  const keyExtractor = useCallback((item: Zikir) => String(item.id), []);

  const renderItem = useCallback(
    ({ item }: { item: Zikir }) => (
      <ZikirListItem
        item={item}
        isActive={item.id === activeZikirId}
        onSelect={handleSelectZikir}
        onOpenMenu={handleOpenMenu}
      />
    ),
    [activeZikirId, handleSelectZikir, handleOpenMenu]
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

      {/* Zikir İşlem Menüsü: Devam Et / Sıfırla / Sil / İptal */}
      <Modal
        visible={menuItem !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={handleCloseMenu}
      >
        <Pressable style={styles.menuOverlay} onPress={handleCloseMenu}>
          <Pressable style={styles.menuCard} onPress={(e) => e.stopPropagation()}>
            {menuItem && (
              <>
                <Text style={styles.menuTitle} numberOfLines={1}>
                  {menuItem.name}
                </Text>
                {menuItem.arabicName ? (
                  <Text style={styles.menuArabic} numberOfLines={1}>
                    {menuItem.arabicName}
                  </Text>
                ) : null}
                <View style={[styles.menuCountPill, { borderColor: accentColor + '55' }]}>
                  <Text style={[styles.menuCountText, { color: accentColor }]}>
                    {t.countInfo}: {menuItem.count}
                    {menuItem.target > 0 ? ` / ${menuItem.target}` : ''}
                  </Text>
                </View>

                {/* Devam Et */}
                <TouchableOpacity
                  style={[styles.menuBtn, { backgroundColor: accentColor + '22', borderColor: accentColor + '66' }]}
                  onPress={handleMenuContinue}
                  activeOpacity={0.75}
                >
                  <Ionicons name="play-circle-outline" size={20} color={accentColor} />
                  <Text style={[styles.menuBtnText, { color: '#FFFFFF' }]}>
                    {t.continueBtn}
                  </Text>
                </TouchableOpacity>

                {/* Sıfırla */}
                <TouchableOpacity
                  style={[
                    styles.menuBtn,
                    styles.menuBtnReset,
                    menuItem.count === 0 && styles.menuBtnDisabled,
                  ]}
                  onPress={handleMenuReset}
                  activeOpacity={0.75}
                  disabled={menuItem.count === 0}
                >
                  <Ionicons name="refresh-outline" size={20} color="#FFB300" />
                  <Text style={[styles.menuBtnText, { color: '#FFD54F' }]}>
                    {t.resetConfirmOk}
                  </Text>
                </TouchableOpacity>

                {/* Sil */}
                <TouchableOpacity
                  style={[styles.menuBtn, styles.menuBtnDelete]}
                  onPress={handleMenuDelete}
                  activeOpacity={0.75}
                >
                  <Ionicons name="trash-outline" size={20} color="#FF5252" />
                  <Text style={[styles.menuBtnText, { color: '#FF8A80' }]}>
                    {t.deleteBtn}
                  </Text>
                </TouchableOpacity>

                {/* İptal */}
                <TouchableOpacity
                  style={styles.menuCancelBtn}
                  onPress={handleCloseMenu}
                  activeOpacity={0.7}
                >
                  <Text style={styles.menuCancelText}>{t.resetConfirmCancel}</Text>
                </TouchableOpacity>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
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
  menuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  menuCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#181A1B',
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 16,
  },
  menuTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  menuArabic: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.65)',
    marginTop: 4,
    textAlign: 'center',
  },
  menuCountPill: {
    marginTop: 10,
    marginBottom: 18,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  menuCountText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  menuBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  menuBtnReset: {
    backgroundColor: 'rgba(255, 179, 0, 0.12)',
    borderColor: 'rgba(255, 179, 0, 0.4)',
  },
  menuBtnDisabled: {
    opacity: 0.4,
  },
  menuBtnDelete: {
    backgroundColor: 'rgba(255, 82, 82, 0.12)',
    borderColor: 'rgba(255, 82, 82, 0.4)',
  },
  menuBtnText: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  menuCancelBtn: {
    marginTop: 4,
    paddingVertical: 10,
    paddingHorizontal: 24,
  },
  menuCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.55)',
  },
});

export default ZikirlerimScreen;
