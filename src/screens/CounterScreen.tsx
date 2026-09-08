import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  Text,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useKeepAwake } from 'expo-keep-awake';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp, useFocusEffect } from '@react-navigation/native';

import { RootStackParamList, Zikir, ZikirFormData } from '../types';
import { THEMES, Theme } from '../theme/themes';
import * as repo from '../database/zikirRepository';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../contexts/LanguageContext';

import TopBar from '../components/ui/TopBar';
import ActionButton from '../components/ui/ActionButton';
import CounterDisplay from '../components/Counter/CounterDisplay';
import CounterButton from '../components/Counter/CounterButton';
import ResetButton from '../components/Counter/ResetButton';
import SaveModal from '../components/modals/SaveModal';
import ThemeModal from '../components/modals/ThemeModal';
import TargetReachedModal from '../components/modals/TargetReachedModal';
import Toast from '../components/ui/Toast';
import ZikirParticles from '../components/ui/ZikirParticles';

import { useCounter } from '../hooks/useCounter';
import { useHaptics } from '../hooks/useHaptics';
import { useZikirDB } from '../hooks/useZikirDB';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Counter'>;
  route: RouteProp<RootStackParamList, 'Counter'>;
};


const CounterScreen: React.FC<Props> = ({ navigation, route }) => {
  useKeepAwake();
  const { t } = useLanguage();

  const [activeZikir, setActiveZikir] = useState<Zikir | null>(null);
  const [target, setTarget] = useState(33);
  const [saveModalVisible, setSaveModalVisible] = useState(false);
  const [themeModalVisible, setThemeModalVisible] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<Theme>(THEMES[0]);
  const [isNightMode, setIsNightMode] = useState(false);
  const [appReady, setAppReady] = useState(false);
  const [targetReachedVisible, setTargetReachedVisible] = useState(false);
  const [fullScreenTouchEnabled, setFullScreenTouchEnabled] = useState(false);
  const autoSavePromptShown = useRef(false);
  const justFinished = useRef(false);
  const finishBtnAnim = useRef(new Animated.Value(0)).current;
  const hapticsRefreshRef = useRef<() => void>(() => {});
  const [toast, setToast] = useState<{ visible: boolean; message: string; subMessage?: string }>({
    visible: false,
    message: '',
  });

  const showToast = useCallback((message: string, subMessage?: string) => {
    setToast({ visible: true, message, subMessage });
  }, []);

  const haptics = useHaptics();
  // Her render'da güncellenen ref — dependency array kirliliği olmadan çağrılabilir
  hapticsRefreshRef.current = haptics.refresh;
  const { save, updateZikir, setActiveZikirId, getLastActiveZikir } = useZikirDB();

  const handleTargetReached = useCallback(async () => {
    await haptics.triggerTargetReached();
    setTargetReachedVisible(true);
  }, [haptics]);

  const { count, setCount, increment, decrement, reset, markTargetReached } = useCounter({
    target,
    onTargetReached: handleTargetReached,
  });

  // Ekran odağa geldiğinde veya ilk açılışta verileri senkronize et
  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      Promise.all([
        repo.getThemeId(),
        repo.getNightMode(),
        repo.getFullScreenTouchEnabled(),
        route.params?.activeZikir
          ? Promise.resolve(route.params.activeZikir as Zikir)
          : getLastActiveZikir(),
      ]).then(([themeId, nightMode, fst, lastZikir]) => {
        if (!isMounted) return;

        const found = THEMES.find((th) => th.id === themeId) ?? THEMES[0];
        setCurrentTheme(found);
        setIsNightMode(nightMode);
        setFullScreenTouchEnabled(fst);
        hapticsRefreshRef.current();

        if (route.params?.activeZikir) {
          const z = route.params.activeZikir as Zikir;
          setActiveZikir(z);
          setActiveZikirId(z.id);
          setCount(z.count);
          const trg = z.target || 33;
          setTarget(trg);
          if (trg > 0 && z.count >= trg) markTargetReached();
          // Parametreyi sıfırla ki tekrarlayan renderlarda takılmasın
          navigation.setParams({ activeZikir: undefined });
        } else if (lastZikir && !justFinished.current) {
          setActiveZikir(lastZikir);
          setActiveZikirId(lastZikir.id);
          setCount(lastZikir.count);
          const trg = lastZikir.target || 33;
          setTarget(trg);
          if (trg > 0 && lastZikir.count >= trg) markTargetReached();
        }

        setAppReady(true);
      });

      return () => {
        isMounted = false;
      };
    }, [route.params?.activeZikir, getLastActiveZikir, setActiveZikirId, setCount, markTargetReached, navigation])
  );

  // Tema değişince DB'ye kaydet
  const handleSelectTheme = useCallback((theme: Theme) => {
    setCurrentTheme(theme);
    repo.setThemeId(theme.id);
  }, []);

  // Gece modu değişince DB'ye kaydet
  const handleToggleNightMode = useCallback(() => {
    setIsNightMode((prev) => {
      const next = !prev;
      repo.setNightMode(next);
      return next;
    });
  }, []);

  const handleIncrement = useCallback(() => {
    increment();
    haptics.trigger(); // titreşim arka planda, sayımı bekletmeden
  }, [haptics, increment]);

  const handleDecrement = useCallback(async () => {
    if (count === 0) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    decrement();
  }, [count, decrement]);

  // Aktif zikir yokken 2. tıklamada kaydetme modalını otomatik aç (bir kez)
  useEffect(() => {
    if (!activeZikir && count === 2 && !autoSavePromptShown.current) {
      autoSavePromptShown.current = true;
      setSaveModalVisible(true);
    }
  }, [count, activeZikir]);

  // Hedef aşıldığında "Zikri Bitir" butonu belirsin
  const isOverTarget = target > 0 && count >= target;
  useEffect(() => {
    if (isOverTarget) {
      Animated.spring(finishBtnAnim, {
        toValue: 1,
        friction: 7,
        tension: 120,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(finishBtnAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }).start();
    }
  }, [isOverTarget, finishBtnAnim]);

  const handleReset = useCallback(() => {
    Alert.alert(t.resetConfirmTitle, t.resetConfirmMsg, [
      { text: t.resetConfirmCancel, style: 'cancel' },
      {
        text: t.resetConfirmOk,
        style: 'destructive',
        onPress: () => {
          reset();
          setActiveZikir(null);
          setActiveZikirId(null);
          autoSavePromptShown.current = false;
        },
      },
    ]);
  }, [reset, setActiveZikirId, t]);

  const handleSaveOrUpdate = useCallback(async () => {
    if (activeZikir) {
      await updateZikir(activeZikir.id, count);
      setActiveZikir((prev) => (prev ? { ...prev, count } : null));
      showToast(t.addedOnToast, `"${activeZikir.name}" — ${count} ${t.itemCountToast}`);
    } else {
      setSaveModalVisible(true);
    }
  }, [activeZikir, count, updateZikir, showToast, t]);

  const handleModalSave = useCallback(
    async (data: ZikirFormData) => {
      if (activeZikir) {
        await updateZikir(activeZikir.id, count, data);
        setActiveZikir((prev) =>
          prev
            ? { ...prev, name: data.name, arabicName: data.arabicName, target: data.target, count }
            : null
        );
        setSaveModalVisible(false);
      } else {
        const created = await save(data, count);
        setActiveZikir(created);
        setSaveModalVisible(false);
      }
    },
    [activeZikir, save, updateZikir, count]
  );

  const handleFinishZikir = useCallback(async () => {
    if (activeZikir) {
      await updateZikir(activeZikir.id, count);
    }
    justFinished.current = true;
    setTargetReachedVisible(false);
    reset();
    setActiveZikir(null);
    setActiveZikirId(null);
    autoSavePromptShown.current = false;
    // Kısa süre sonra bayrağı kaldır (ekran tekrar focuslandığında DB'den yüklensin)
    setTimeout(() => { justFinished.current = false; }, 500);
  }, [activeZikir, count, updateZikir, reset, setActiveZikirId]);

  if (!appReady) {
    return (
      <View style={styles.root}>
        <LinearGradient
          colors={isNightMode ? currentTheme.nightBgGradient : currentTheme.bgGradient}
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {/* Dinamik Arka Plan Gradiyenti */}
      <LinearGradient
        colors={isNightMode ? currentTheme.nightBgGradient : currentTheme.bgGradient}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Uçuşan zikir parçacıkları */}
      {activeZikir && (
        <ZikirParticles
          triggerCount={count}
          turkishName={activeZikir.name}
          arabicName={activeZikir.arabicName || undefined}
          accentColor={isNightMode ? currentTheme.nightLcdText : currentTheme.outerBorder}
        />
      )}

      {/* Tam Ekran Dokunma Katmanı — TopBar erişilebilir kalması için alt katmanda */}
      {fullScreenTouchEnabled && (
        <TouchableOpacity
          style={styles.fullScreenTouchLayer}
          activeOpacity={1}
          onPress={handleIncrement}
        />
      )}

      <SafeAreaView style={styles.safeArea} pointerEvents="box-none">

        {/* ── Üst bar: 4 daire buton ── */}
        <View style={styles.topSection}>
          <TopBar
            onOpenMenu={() => navigation.navigate('Settings')}
            hapticsEnabled={haptics.enabled}
            onToggleHaptics={haptics.toggle}
            onOpenThemeModal={() => setThemeModalVisible(true)}
            isNightMode={isNightMode}
            onToggleNightMode={handleToggleNightMode}
            topBtnBg={isNightMode ? currentTheme.nightTopBtnBg : currentTheme.topBtnBg}
          />
        </View>

        {/* ── Orta: Fiziksel Tesbih Gövdesi ── */}
        <View style={styles.counterSection}>
          <View
            style={[
              styles.greenGlow,
              { shadowColor: isNightMode ? currentTheme.nightGlowShadow : currentTheme.glowShadow },
            ]}
          >
            <View
              style={[
                styles.bodyOuter,
                { backgroundColor: isNightMode ? currentTheme.nightOuterBorder : currentTheme.outerBorder },
              ]}
            >
              <View style={[styles.bodyInner, isNightMode && { backgroundColor: '#0A0A0A' }]}>

                {/* Etiket veya Aktif Zikir İsim */}
                {activeZikir ? (
                  <TouchableOpacity
                    style={[
                      styles.activeHeader,
                      {
                        backgroundColor: isNightMode
                          ? currentTheme.nightActiveTagBg
                          : currentTheme.activeTagBg,
                        borderColor: isNightMode
                          ? currentTheme.nightActiveTagBorder
                          : currentTheme.activeTagBorder,
                      },
                    ]}
                    onPress={() => setSaveModalVisible(true)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.activeTitle,
                        {
                          color: isNightMode
                            ? currentTheme.nightActiveTagText
                            : currentTheme.activeTagText,
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {t.nowPraying}: {activeZikir.name}
                    </Text>
                    <Ionicons
                      name="pencil"
                      size={14}
                      color={isNightMode ? currentTheme.nightActiveTagText : currentTheme.activeTagText}
                      style={{ marginLeft: 6 }}
                    />
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.label}>{t.appTitle}</Text>
                )}

                {/* LCD Ekran */}
                <View style={styles.displayWrap}>
                  <CounterDisplay
                    count={count}
                    target={target}
                    isNightMode={isNightMode}
                    nightLcdOuter={currentTheme.nightLcdOuter}
                    nightLcdInner={currentTheme.nightLcdInner}
                    nightLcdText={currentTheme.nightLcdText}
                    nightDimText={currentTheme.nightDimText}
                  />
                </View>

                {/* Butonlar */}
                <View style={styles.buttonsArea}>
                  {/* Sıfırla — sağ üst */}
                  <View style={styles.resetPosition}>
                    <ResetButton onPress={handleReset} />
                  </View>
                  {/* Geri al — sol üst */}
                  <View style={styles.undoPosition}>
                    <TouchableOpacity
                      onPress={handleDecrement}
                      style={[
                        styles.undoBtn,
                        { opacity: count === 0 ? 0.3 : 1 },
                      ]}
                      activeOpacity={0.6}
                      disabled={count === 0}
                    >
                      <Ionicons
                        name="arrow-undo"
                        size={20}
                        color={isNightMode ? currentTheme.nightLcdText : currentTheme.outerBorder}
                      />
                    </TouchableOpacity>
                  </View>
                  <CounterButton onPress={handleIncrement} />
                </View>

              </View>
            </View>
          </View>
        </View>

        {/* ── Hedef aşıldıysa "Zikri Bitir" pill butonu ── */}
        <Animated.View
          style={[
            styles.finishBtnWrap,
            {
              opacity: finishBtnAnim,
              transform: [
                {
                  translateY: finishBtnAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                  }),
                },
                {
                  scale: finishBtnAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.8, 1],
                  }),
                },
              ],
            },
          ]}
          pointerEvents={isOverTarget ? 'auto' : 'none'}
        >
          <TouchableOpacity
            style={[
              styles.finishBtn,
              {
                backgroundColor: isNightMode ? currentTheme.nightLcdText : currentTheme.outerBorder,
                shadowColor: isNightMode ? currentTheme.nightGlowShadow : currentTheme.glowShadow,
              },
            ]}
            onPress={handleFinishZikir}
            activeOpacity={0.75}
          >
            <Text style={styles.finishBtnIcon}>✔</Text>
            <Text style={styles.finishBtnText}>{t.finishZikirBtn}</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* ── Alt: KAYDET / ÜZERİNE EKLE + ZİKİRLERİM ── */}
        <View style={styles.bottomSection}>
          <ActionButton
            label={activeZikir ? t.addOnBtn : t.saveBtn}
            onPress={handleSaveOrUpdate}
          />
          <ActionButton
            label={t.myZikirBtn}
            onPress={() => navigation.navigate('Zikirlerim')}
          />
        </View>

      </SafeAreaView>

      <TargetReachedModal
        visible={targetReachedVisible}
        target={target}
        theme={currentTheme}
        isNightMode={isNightMode}
        onClose={() => setTargetReachedVisible(false)}
        onFinish={handleFinishZikir}
      />

      <SaveModal
        visible={saveModalVisible}
        currentCount={count}
        activeZikir={activeZikir}
        onSave={handleModalSave}
        onCancel={() => setSaveModalVisible(false)}
      />

      <ThemeModal
        visible={themeModalVisible}
        currentTheme={currentTheme}
        onSelectTheme={handleSelectTheme}
        onClose={() => setThemeModalVisible(false)}
      />

      <Toast
        visible={toast.visible}
        message={toast.message}
        subMessage={toast.subMessage}
        accentColor={isNightMode ? currentTheme.nightLcdText : currentTheme.outerBorder}
        glowColor={isNightMode ? currentTheme.nightGlowShadow : currentTheme.glowShadow}
        onHide={() => setToast((prev) => ({ ...prev, visible: false }))}
      />
    </View>
  );
};

const BODY_W = 280;
const BODY_H = 320;
const RADIUS = 80;

const styles = StyleSheet.create({
  root: { flex: 1 },

  fullScreenTouchLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },


  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
    zIndex: 2,
  },

  /* Üst */
  topSection: {
    paddingTop: 8,
    paddingHorizontal: 12,
  },

  /* Orta */
  counterSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  greenGlow: {
    shadowColor: '#4CAF50',
    shadowOpacity: 0.9,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 0 },
    elevation: 20,
    borderRadius: RADIUS + 8,
  },

  bodyOuter: {
    width: BODY_W + 16,
    height: BODY_H + 16,
    borderRadius: RADIUS + 8,
    backgroundColor: '#5EC962',
    alignItems: 'center',
    justifyContent: 'center',
  },

  bodyInner: {
    width: BODY_W,
    height: BODY_H,
    borderRadius: RADIUS,
    backgroundColor: '#161616',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 18,
    paddingBottom: 22,
    paddingHorizontal: 18,
  },

  label: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 9,
    letterSpacing: 2.5,
    fontFamily: 'monospace',
    textTransform: 'uppercase',
  },

  activeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.4)',
    maxWidth: '90%',
  },
  activeTitle: {
    color: '#81C784',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  displayWrap: {
    width: '100%',
  },

  buttonsArea: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    height: 158,
  },

  resetPosition: {
    position: 'absolute',
    right: 28,
    top: 0,
    zIndex: 10,
  },

  bottomSection: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 8,
  },

  finishBtnWrap: {
    alignItems: 'center',
    paddingBottom: 6,
  },
  finishBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    shadowOpacity: 0.6,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  finishBtnIcon: {
    fontSize: 13,
    color: '#000',
    fontWeight: '900',
  },
  finishBtnText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: '#000',
  },
  undoPosition: {
    position: 'absolute',
    left: 28,
    top: 0,
    zIndex: 10,
  },
  undoBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
});

export default CounterScreen;

