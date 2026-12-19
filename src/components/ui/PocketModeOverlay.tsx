import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  StatusBar,
  BackHandler,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../../contexts/LanguageContext';
import { vibrateStrongPulse } from '../../hooks/useHaptics';
import { setImmersiveMode } from '../../../modules/volume-key-listener/src';

interface Props {
  visible: boolean;
  count: number;
  target: number;
  zikirName?: string;
  hapticsEnabled?: boolean;
  onExit: () => void;
}

const HOLD_DURATION_MS = 1200;

const PocketModeOverlay: React.FC<Props> = React.memo(({
  visible,
  count,
  target,
  zikirName,
  hapticsEnabled = true,
  onExit,
}) => {
  const { t } = useLanguage();
  const progressAnim = useRef(new Animated.Value(0)).current;
  const [isHolding, setIsHolding] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  const cancelHold = useCallback(() => {
    setIsHolding(false);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    animRef.current?.stop();
    Animated.timing(progressAnim, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start();
  }, [progressAnim]);

  const startHold = useCallback(() => {
    setIsHolding(true);
    progressAnim.setValue(0);
    animRef.current = Animated.timing(progressAnim, {
      toValue: 1,
      duration: HOLD_DURATION_MS,
      useNativeDriver: true,
    });
    animRef.current.start();

    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setIsHolding(false);
      progressAnim.setValue(0);
      if (hapticsEnabled) {
        vibrateStrongPulse();
      }
      onExit();
    }, HOLD_DURATION_MS);
  }, [progressAnim, hapticsEnabled, onExit]);

  // Cep modundayken StatusBar ve alt sistem navigasyon çubuğunu gizle, çıkınca geri getir; Android geri tuşunu kilitle
  useEffect(() => {
    StatusBar.setHidden(visible, 'fade');
    setImmersiveMode(visible);
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => {
      StatusBar.setHidden(false, 'fade');
      setImmersiveMode(false);
      sub.remove();
      cancelHold();
    };
  }, [visible, cancelHold]);

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <Pressable
        style={styles.touchArea}
        onPressIn={startHold}
        onPressOut={cancelHold}
      >
        {/* Üstte çok loş aktif zikir ve cep modu bilgisi */}
        <View style={styles.topInfo}>
          <Ionicons name="lock-closed-outline" size={20} color="rgba(255,255,255,0.22)" />
          <Text style={styles.modeTitle}>{t.pocketModeTitle}</Text>
          {zikirName ? (
            <Text style={styles.zikirName} numberOfLines={1}>
              {zikirName}
            </Text>
          ) : null}
        </View>

        {/* Ortada OLED dostu çok loş sayaç */}
        <View style={styles.centerCount}>
          <Text style={styles.countText}>{count}</Text>
          {target > 0 && (
            <Text style={styles.targetText}>/ {target}</Text>
          )}
          <Text style={styles.descText}>{t.pocketModeDesc}</Text>
        </View>

        {/* Altta basılı tutma kilidi açma göstergesi */}
        <View style={styles.bottomHint}>
          <View style={styles.progressTrack}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  transform: [{ scaleX: progressAnim }],
                },
              ]}
            />
          </View>
          <Text style={styles.hintText}>
            {isHolding ? t.pocketModeUnlocking : t.pocketModeUnlockHint}
          </Text>
        </View>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#000000',
    zIndex: 9999,
    elevation: 999,
  },
  touchArea: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 64,
    paddingHorizontal: 28,
  },
  topInfo: {
    alignItems: 'center',
    gap: 6,
  },
  modeTitle: {
    color: 'rgba(255,255,255,0.25)',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  zikirName: {
    color: 'rgba(255,255,255,0.2)',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  centerCount: {
    alignItems: 'center',
  },
  countText: {
    color: 'rgba(255,255,255,0.22)',
    fontSize: 72,
    fontFamily: 'monospace',
    fontWeight: '700',
    letterSpacing: 4,
  },
  targetText: {
    color: 'rgba(255,255,255,0.14)',
    fontSize: 18,
    fontFamily: 'monospace',
    marginTop: 4,
  },
  descText: {
    color: 'rgba(255,255,255,0.18)',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 22,
    lineHeight: 20,
  },
  bottomHint: {
    width: '100%',
    maxWidth: 260,
    alignItems: 'center',
    gap: 10,
  },
  progressTrack: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.10)',
    overflow: 'hidden',
  },
  progressFill: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.55)',
    transformOrigin: 'left',
  },
  hintText: {
    color: 'rgba(255,255,255,0.28)',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default PocketModeOverlay;
