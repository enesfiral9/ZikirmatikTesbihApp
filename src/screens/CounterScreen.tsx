import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  Text,
  TouchableOpacity,
  Animated,
  AppState,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useKeepAwake } from 'expo-keep-awake';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp, useFocusEffect, useIsFocused } from '@react-navigation/native';

import { RootStackParamList, Zikir, ZikirFormData } from '../types';
import * as repo from '../database/zikirRepository';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { useSQLiteContext } from 'expo-sqlite';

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
import FridayCumaBanner from '../components/ui/FridayCumaBanner';
import PocketModeOverlay from '../components/ui/PocketModeOverlay';
import OverlayPermissionModal from '../components/modals/OverlayPermissionModal';

import { useCounter } from '../hooks/useCounter';
import { useHaptics } from '../hooks/useHaptics';
import { useZikirDB } from '../hooks/useZikirDB';
import { isTodayFriday } from '../notifications/fridayNotification';
import {
  setVolumeKeyEnabled as setNativeVolumeKeyEnabled,
  addVolumeKeyListener,
  isFloatingOverlaySupported,
  hasOverlayPermission,
  requestOverlayPermission,
  showFloatingOverlay,
  hideFloatingOverlay,
  getFloatingState,
  clearFloatingDirty,
  minimizeApp,
  addFloatingStateListener,
} from '../../modules/volume-key-listener/src';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Counter'>;
  route: RouteProp<RootStackParamList, 'Counter'>;
};


const CounterScreen: React.FC<Props> = ({ navigation, route }) => {
  useKeepAwake();
  const { t, language } = useLanguage();
  const {
    theme: currentTheme,
    isNightMode,
    bgGradient: bgGradientColors,
    setTheme: handleSelectTheme,
    toggleNightMode: handleToggleNightMode,
    refreshTheme,
  } = useTheme();
  const db = useSQLiteContext();

  const [activeZikir, setActiveZikir] = useState<Zikir | null>(null);
  const [target, setTarget] = useState(33);
  const [saveModalVisible, setSaveModalVisible] = useState(false);
  const [themeModalVisible, setThemeModalVisible] = useState(false);
  const [appReady, setAppReady] = useState(false);
  const [targetReachedVisible, setTargetReachedVisible] = useState(false);
  const [fullScreenTouchEnabled, setFullScreenTouchEnabled] = useState(false);
  const [pocketMode, setPocketMode] = useState(false);
  const [fridayBannerDismissed, setFridayBannerDismissed] = useState(false);
  const [overlayPermVisible, setOverlayPermVisible] = useState(false);
  const isScreenFocused = useIsFocused();
  const showFridayBanner = isTodayFriday() && !fridayBannerDismissed;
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
  const { save, updateZikir, setActiveZikirId, getLastActiveZikir } = useZikirDB({ autoLoad: false });

  const handleTargetReached = useCallback(async () => {
    setPocketMode(false);
    await haptics.triggerTargetReached();
    setTargetReachedVisible(true);
  }, [haptics]);

  const { count, setCount, isLocked, unlock, increment, decrement, reset, markTargetReached } = useCounter({
    target,
    onTargetReached: handleTargetReached,
  });

  // Sayım anında DB'ye yansıtılmadığından, aktif zikir varken ekran tekrar
  // odaklandığında (menüden dönüş) hangi count'un geçerli olduğunu bilmek için
  // ref ile tutuyoruz.
  const activeZikirRef = useRef<Zikir | null>(null);
  const countRef = useRef<number>(0);
  const targetRef = useRef<number>(0);
  const pendingOverlayAfterPermission = useRef(false);
  const hasInitialFloatingSync = useRef(false);

  // activeZikir, count ve target değiştikçe ref'leri güncelle
  useEffect(() => {
    activeZikirRef.current = activeZikir;
  }, [activeZikir]);

  useEffect(() => {
    countRef.current = count;
  }, [count]);

  useEffect(() => {
    targetRef.current = target;
  }, [target]);

  // Cuma banner'ının bugün kapatılıp kapatılmadığını kontrol etmek için tarih formatı
  const getTodayDateStr = (): string => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleDismissFridayBanner = useCallback(async () => {
    setFridayBannerDismissed(true);
    try {
      const todayStr = getTodayDateStr();
      await repo.setSetting(db, 'friday_banner_dismissed_date', todayStr);
    } catch (e) {
      console.warn('[CounterScreen] Error saving friday banner dismissed date:', e);
    }
  }, [db]);

  // Ekran odağa geldiğinde veya ilk açılışta verileri senkronize et
  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      Promise.all([
        repo.getCounterScreenSettings(db),
        route.params?.activeZikir
          ? Promise.resolve(route.params.activeZikir as Zikir)
          : getLastActiveZikir(),
      ]).then(([settings, lastZikir]) => {
        if (!isMounted) return;

        setFullScreenTouchEnabled(settings.fullScreenTouch);
        hapticsRefreshRef.current();

        const todayStr = getTodayDateStr();
        if (settings.fridayBannerDismissedDate === todayStr) {
          setFridayBannerDismissed(true);
        }

        if (settings.backupRestored) {
          repo.setSetting(db, 'backup_restored', '0');
          refreshTheme().catch(() => {});
          reset();
          setTarget(0);
          setActiveZikir(null);
          setAppReady(true);
          return;
        }

        if (route.params?.activeZikir) {
          // Zikirlerim ekranından seçilerek gelindi — yeni zikiri yükle
          const z = route.params.activeZikir as Zikir;
          if (settings.zikirResetId === String(z.id)) {
            repo.setSetting(db, 'zikir_reset_id', '');
          }
          setActiveZikir(z);
          setActiveZikirId(z.id);
          setCount(z.count);
          const trg = z.target || 33;
          setTarget(trg);
          markTargetReached(z.count, trg);
          // Parametreyi sıfırla ki tekrarlayan renderlarda takılmasın
          navigation.setParams({ activeZikir: undefined });
        } else if (activeZikirRef.current) {
          // Zikirlerim ekranında aktif zikir sıfırlandıysa sayacı da sıfırla
          if (settings.zikirResetId === String(activeZikirRef.current.id)) {
            repo.setSetting(db, 'zikir_reset_id', '');
            reset();
            setActiveZikir((prev) => (prev ? { ...prev, count: 0 } : null));
          }
          setAppReady(true);
          return;
        } else if (lastZikir && !justFinished.current) {
          // İlk açılış veya sıfırlandıktan sonra — DB'deki son aktif zikiri yükle
          setActiveZikir(lastZikir);
          setActiveZikirId(lastZikir.id);
          setCount(lastZikir.count);
          const trg = lastZikir.target || 33;
          setTarget(trg);
          markTargetReached(lastZikir.count, trg);
        }

        setAppReady(true);
      }).catch((e) => {
        // Dev modunda React StrictMode remount nedeniyle DB kısa süre kapanabilir.
        // Bu durumda hata sessizce yutulur; bileşen ikinci kez mount olunca tekrar dener.
        if (isMounted) {
          console.warn('[CounterScreen] useFocusEffect DB error (genellikle StrictMode):', e?.message);
        }
      });

      return () => {
        isMounted = false;
      };
    }, [db, route.params?.activeZikir, getLastActiveZikir, setActiveZikirId, setCount, markTargetReached, navigation, refreshTheme])
  );

  const handleIncrement = useCallback(() => {
    increment();
    haptics.trigger(); // titreşim arka planda, sayımı bekletmeden
  }, [haptics, increment]);

  const handleIncrementRef = useRef(handleIncrement);
  handleIncrementRef.current = handleIncrement;

  // Fiziksel ses açma/kapama tuşlarıyla zikir çekme (sadece Cep Modu aktifken)
  const shouldListenVolumeKeys =
    isScreenFocused &&
    pocketMode &&
    !isLocked &&
    !saveModalVisible &&
    !themeModalVisible &&
    !targetReachedVisible &&
    !overlayPermVisible;

  useEffect(() => {
    if (!shouldListenVolumeKeys) {
      setNativeVolumeKeyEnabled(false);
      return;
    }

    setNativeVolumeKeyEnabled(true);
    const sub = addVolumeKeyListener(() => {
      handleIncrementRef.current();
    });

    return () => {
      sub.remove();
      setNativeVolumeKeyEnabled(false);
    };
  }, [shouldListenVolumeKeys]);

  const handleDecrement = useCallback(() => {
    if (countRef.current === 0) return;
    haptics.trigger();
    decrement();
  }, [haptics, decrement]);

  const handleOpenSettings = useCallback(() => navigation.navigate('Settings'), [navigation]);
  const handleOpenZikirlerim = useCallback(() => navigation.navigate('Zikirlerim'), [navigation]);
  const handleOpenThemeModal = useCallback(() => setThemeModalVisible(true), []);
  const handleCloseThemeModal = useCallback(() => setThemeModalVisible(false), []);
  const handleEnterPocketMode = useCallback(() => setPocketMode(true), []);
  const handleExitPocketMode = useCallback(() => setPocketMode(false), []);
  const handleOpenSaveModal = useCallback(() => setSaveModalVisible(true), []);
  const handleCloseSaveModal = useCallback(() => setSaveModalVisible(false), []);

  const launchFloatingOverlay = useCallback(() => {
    const currentZikir = activeZikirRef.current;
    const shown = showFloatingOverlay({
      count: countRef.current,
      target: targetRef.current,
      zikirId: currentZikir?.id ?? -1,
      zikirName: currentZikir?.name ?? '',
      hapticsIntensity: haptics.intensity,
      isNightMode,
      accentColorHex: currentTheme.outerBorder,
    });
    if (shown) {
      setPocketMode(false);
      minimizeApp();
    }
  }, [haptics.intensity, isNightMode, currentTheme.outerBorder]);

  const handleOpenMiniScreen = useCallback(() => {
    if (!hasOverlayPermission()) {
      setOverlayPermVisible(true);
      return;
    }
    launchFloatingOverlay();
  }, [launchFloatingOverlay]);

  const handleConfirmOverlayPerm = useCallback(() => {
    setOverlayPermVisible(false);
    pendingOverlayAfterPermission.current = true;
    requestOverlayPermission();
  }, []);

  const handleCancelOverlayPerm = useCallback(() => {
    setOverlayPermVisible(false);
    pendingOverlayAfterPermission.current = false;
  }, []);

  const syncFloatingState = useCallback(() => {
    if (!isFloatingOverlaySupported()) return;
    const state = getFloatingState();
    if (state.dirty) {
      const currentZikir = activeZikirRef.current;
      const matchesActive =
        (currentZikir === null && state.zikirId === -1) ||
        (currentZikir !== null && state.zikirId === currentZikir.id);
      if (matchesActive) {
        setCount(state.count);
        markTargetReached(state.count, targetRef.current);
        if (currentZikir) {
          updateZikir(currentZikir.id, state.count).catch(() => {});
          setActiveZikir((prev) => (prev ? { ...prev, count: state.count } : null));
        }
      }
      clearFloatingDirty();
    }
    if (state.isShowing) {
      hideFloatingOverlay();
    }
  }, [setCount, markTargetReached, updateZikir]);

  useEffect(() => {
    if (!isFloatingOverlaySupported()) return;

    const eventSub = addFloatingStateListener((event) => {
      const state = getFloatingState();
      const currentZikir = activeZikirRef.current;
      const matchesActive =
        (currentZikir === null && state.zikirId === -1) ||
        (currentZikir !== null && state.zikirId === currentZikir.id);
      if (matchesActive) {
        setCount(event.count);
        markTargetReached(event.count, targetRef.current);
      }
    });

    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active') return;
      if (pendingOverlayAfterPermission.current) {
        pendingOverlayAfterPermission.current = false;
        if (hasOverlayPermission()) {
          setTimeout(() => {
            launchFloatingOverlay();
          }, 120);
        }
        return;
      }
      syncFloatingState();
    });

    return () => {
      eventSub.remove();
      appStateSub.remove();
    };
  }, [setCount, markTargetReached, launchFloatingOverlay, syncFloatingState]);

  useEffect(() => {
    if (appReady && !hasInitialFloatingSync.current) {
      hasInitialFloatingSync.current = true;
      syncFloatingState();
    }
  }, [appReady, syncFloatingState]);
  const handleCloseTargetReached = useCallback(() => {
    setTargetReachedVisible(false);
    unlock();
  }, [unlock]);
  const handleHideToast = useCallback(() => {
    setToast((prev) => ({ ...prev, visible: false }));
  }, []);
  const handleStartFridaySalawat = useCallback(() => {
    handleDismissFridayBanner();
    setTarget(100);
    setActiveZikir(null);
    setActiveZikirId(null);
    reset();
    // SaveModal'ı Cuma Salavatı ile hazır aç
    setTimeout(() => setSaveModalVisible(true), 300);
  }, [handleDismissFridayBanner, setActiveZikirId, reset]);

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
          setTarget(0);
          setActiveZikir(null);
          setActiveZikirId(null);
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
        setTarget(data.target || 33);
        setSaveModalVisible(false);
      } else {
        const created = await save(data, count);
        setActiveZikir(created);
        setTarget(data.target || 33);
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
    unlock();
    reset();
    setActiveZikir(null);
    setActiveZikirId(null);
    // Kısa süre sonra bayrağı kaldır (ekran tekrar focuslandığında DB'den yüklensin)
    setTimeout(() => { justFinished.current = false; }, 500);
  }, [activeZikir, count, updateZikir, reset, unlock, setActiveZikirId]);

  if (!appReady) {
    return (
      <View style={[styles.root, { backgroundColor: bgGradientColors[0] }]}>
        <LinearGradient
          colors={bgGradientColors}
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: bgGradientColors[0] }]}>
      {/* Dinamik Arka Plan Gradiyenti */}
      <LinearGradient
        colors={bgGradientColors}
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
          isNightMode={isNightMode}
        />
      )}

      {/* Tam Ekran Dokunma Katmanı — TopBar erişilebilir kalması için alt katmanda */}
      {fullScreenTouchEnabled && !isLocked && (
        <TouchableOpacity
          style={styles.fullScreenTouchLayer}
          activeOpacity={1}
          onPress={handleIncrement}
        />
      )}

      <SafeAreaView style={styles.safeArea} pointerEvents="box-none">

        {/* ── Üst bar: 5 daire buton ── */}
        <View style={styles.topSection}>
          <TopBar
            onOpenMenu={handleOpenSettings}
            hapticsEnabled={haptics.enabled}
            onToggleHaptics={haptics.toggle}
            onOpenThemeModal={handleOpenThemeModal}
            isNightMode={isNightMode}
            onToggleNightMode={handleToggleNightMode}
            onEnterPocketMode={handleEnterPocketMode}
            topBtnBg={isNightMode ? currentTheme.nightTopBtnBg : currentTheme.topBtnBg}
          />
          {isFloatingOverlaySupported() && (
            <View style={styles.miniScreenRow}>
              <TouchableOpacity
                style={[
                  styles.miniScreenPill,
                  {
                    backgroundColor: isNightMode
                      ? currentTheme.nightTopBtnBg
                      : 'rgba(0,0,0,0.28)',
                    borderColor: isNightMode
                      ? `${currentTheme.nightOuterBorder}88`
                      : `${currentTheme.outerBorder}66`,
                  },
                ]}
                onPress={handleOpenMiniScreen}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel={t.miniScreenBtn}
              >
                <View
                  style={[
                    styles.pipIconOuter,
                    { borderColor: isNightMode ? currentTheme.nightLcdText : currentTheme.outerBorder },
                  ]}
                >
                  <View
                    style={[
                      styles.pipIconInner,
                      { backgroundColor: isNightMode ? currentTheme.nightLcdText : currentTheme.outerBorder },
                    ]}
                  />
                </View>
                <Text
                  style={[
                    styles.miniScreenText,
                    isNightMode && { color: 'rgba(255,255,255,0.62)' },
                  ]}
                >
                  {t.miniScreenBtn}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* ── Orta: Fiziksel Tesbih Gövdesi ── */}
        <View style={styles.counterSection}>
          <View
            style={[
              styles.greenGlow,
              { shadowColor: isNightMode ? currentTheme.nightGlowShadow : currentTheme.glowShadow },
              isNightMode && { shadowOpacity: 0.22, shadowRadius: 8, elevation: 4 },
            ]}
          >
            <View
              style={[
                styles.bodyOuter,
                { backgroundColor: isNightMode ? currentTheme.nightOuterBorder : currentTheme.outerBorder },
              ]}
            >
              <View style={[styles.bodyInner, isNightMode && { backgroundColor: '#050505' }]}>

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
                    onPress={handleOpenSaveModal}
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
                  <Text
                    style={[
                      styles.label,
                      isNightMode && { color: 'rgba(255,255,255,0.26)' },
                    ]}
                  >
                    {t.appTitle}
                  </Text>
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
                    <ResetButton onPress={handleReset} isNightMode={isNightMode} />
                  </View>
                  {/* Geri al — sol üst */}
                  <View style={styles.undoPosition}>
                    <TouchableOpacity
                      onPress={handleDecrement}
                      style={[
                        styles.undoBtn,
                        isNightMode && {
                          backgroundColor: 'rgba(255,255,255,0.04)',
                          borderColor: 'rgba(255,255,255,0.08)',
                        },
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
                  <CounterButton onPress={handleIncrement} disabled={isLocked} isNightMode={isNightMode} />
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
              isNightMode && { shadowOpacity: 0.18, shadowRadius: 4, elevation: 3 },
            ]}
            onPress={handleFinishZikir}
            activeOpacity={0.75}
          >
            <Text style={styles.finishBtnIcon}>✔</Text>
            <Text style={styles.finishBtnText}>{t.finishZikirBtn}</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* ── Cuma Salavatı Banner ── */}
        {showFridayBanner && (
          <FridayCumaBanner
            language={language as 'tr' | 'en'}
            isNightMode={isNightMode}
            onDismiss={handleDismissFridayBanner}
            onStartSalawat={handleStartFridaySalawat}
          />
        )}

        {/* ── Alt: KAYDET / ÜZERİNE EKLE + ZİKİRLERİM ── */}
        <View style={styles.bottomSection}>
          <ActionButton
            label={activeZikir ? t.addOnBtn : t.saveBtn}
            onPress={handleSaveOrUpdate}
            theme={currentTheme}
            isNightMode={isNightMode}
          />
          <ActionButton
            label={t.myZikirBtn}
            onPress={handleOpenZikirlerim}
            theme={currentTheme}
            isNightMode={isNightMode}
          />
        </View>

      </SafeAreaView>

      <TargetReachedModal
        visible={targetReachedVisible}
        target={target}
        theme={currentTheme}
        isNightMode={isNightMode}
        onClose={handleCloseTargetReached}
        onFinish={handleFinishZikir}
      />

      <SaveModal
        visible={saveModalVisible}
        currentCount={saveModalVisible ? count : 0}
        activeZikir={activeZikir}
        onSave={handleModalSave}
        onCancel={handleCloseSaveModal}
      />

      <ThemeModal
        visible={themeModalVisible}
        currentTheme={currentTheme}
        onSelectTheme={handleSelectTheme}
        onClose={handleCloseThemeModal}
      />

      <Toast
        visible={toast.visible}
        message={toast.message}
        subMessage={toast.subMessage}
        accentColor={isNightMode ? currentTheme.nightLcdText : currentTheme.outerBorder}
        glowColor={isNightMode ? currentTheme.nightGlowShadow : currentTheme.glowShadow}
        onHide={handleHideToast}
      />

      <PocketModeOverlay
        visible={pocketMode}
        count={count}
        target={target}
        zikirName={activeZikir?.name}
        hapticsEnabled={haptics.enabled}
        onExit={handleExitPocketMode}
      />

      <OverlayPermissionModal
        visible={overlayPermVisible}
        accentColor={currentTheme.outerBorder}
        onConfirm={handleConfirmOverlayPerm}
        onCancel={handleCancelOverlayPerm}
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

  miniScreenRow: {
    alignItems: 'center',
    marginTop: 8,
  },
  miniScreenPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  pipIconOuter: {
    width: 15,
    height: 11,
    borderRadius: 2.5,
    borderWidth: 1.5,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: 1.5,
  },
  pipIconInner: {
    width: 6,
    height: 4,
    borderRadius: 1,
  },
  miniScreenText: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.3,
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

