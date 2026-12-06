import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Theme } from '../../theme/themes';
import { useLanguage } from '../../contexts/LanguageContext';

const { width } = Dimensions.get('window');

interface Props {
  visible: boolean;
  target: number;
  theme: Theme;
  isNightMode: boolean;
  onClose: () => void;
  onFinish: () => void;
}

const TargetReachedModal: React.FC<Props> = React.memo(({
  visible,
  target,
  theme,
  isNightMode,
  onClose,
  onFinish,
}) => {
  const { t } = useLanguage();
  const scaleAnim = useRef(new Animated.Value(0.6)).current;

  const opacityAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(1)).current;
  const starAnim = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;

    // Sıfırla
    scaleAnim.setValue(0.6);
    opacityAnim.setValue(0);
    glowAnim.setValue(1);
    starAnim.setValue(0);
    floatAnim.setValue(0);

    // Giriş animasyonu
    const enterAnim = Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 100,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(starAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]);
    enterAnim.start();

    // Sürekli parlama efekti
    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1.12,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    );
    glowLoop.start();

    // Yüzen hareket
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -8,
          duration: 1600,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 8,
          duration: 1600,
          useNativeDriver: true,
        }),
      ])
    );
    floatLoop.start();

    return () => {
      enterAnim.stop();
      glowLoop.stop();
      floatLoop.stop();
    };
  }, [visible, scaleAnim, opacityAnim, glowAnim, starAnim, floatAnim]);

  if (!visible) return null;

  const accentColor = isNightMode ? theme.nightLcdText : theme.outerBorder;
  const glowColor = isNightMode ? theme.nightGlowShadow : theme.glowShadow;
  const gradColors = isNightMode
    ? (theme.nightBgGradient as [string, string, string])
    : (theme.bgGradient as [string, string, string]);

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent>
      <Animated.View style={[styles.overlay, { opacity: opacityAnim }]}>
        {/* Arka plan blur efekti */}
        <View style={styles.backdrop} />

        <Animated.View
          style={[
            styles.cardWrap,
            {
              transform: [
                { scale: scaleAnim },
                { translateY: floatAnim },
              ],
            },
          ]}
        >
          {/* Dış parlama halkası */}
          <Animated.View
            style={[
              styles.glowRing,
              {
                borderColor: accentColor,
                shadowColor: glowColor,
                transform: [{ scale: glowAnim }],
              },
            ]}
          />

          {/* Ana kart */}
          <LinearGradient
            colors={gradColors}
            style={styles.card}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            {/* Üst dekor çizgisi */}
            <View style={[styles.topAccent, { backgroundColor: accentColor }]} />

            {/* Yıldız / tebrik ikonu */}
            <Animated.View
              style={[
                styles.iconWrap,
                {
                  borderColor: accentColor,
                  shadowColor: glowColor,
                  opacity: starAnim,
                  transform: [
                    {
                      rotate: starAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['45deg', '0deg'],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Ionicons name="star" size={40} color={accentColor} />
            </Animated.View>

            {/* Arapça dua metni */}
            <Text style={[styles.arabicText, { color: accentColor }]}>
              مَاشَاءَ اللّٰه
            </Text>

            {/* Ana başlık */}
            <Text style={[styles.title, { color: '#FFFFFF' }]}>
              {t.targetReachedTitle}
            </Text>

            {/* Sayı vurgulama */}
            <View style={[styles.countBadge, { borderColor: accentColor, backgroundColor: 'rgba(255,255,255,0.08)' }]}>
              <Text style={[styles.countText, { color: accentColor }]}>
                {target}
              </Text>
              <Text style={[styles.countLabel, { color: 'rgba(255,255,255,0.6)' }]}>
                {t.targetReachedSub}
              </Text>
            </View>

            {/* Alt motivasyon yazısı */}
            <Text style={[styles.subText, { color: 'rgba(255,255,255,0.55)' }]}>
              {t.targetReachedBlessing}
            </Text>

            {/* Butonlar */}
            <View style={styles.btnRow}>
              {/* Devam Et */}
              <TouchableOpacity
                style={[styles.btn, styles.btnOutline, { borderColor: accentColor, shadowColor: glowColor }]}
                onPress={onClose}
                activeOpacity={0.75}
              >
                <Ionicons name="arrow-forward" size={16} color={accentColor} />
                <Text style={[styles.btnText, { color: accentColor }]}>
                  {t.continueBtn}
                </Text>
              </TouchableOpacity>

              {/* Zikiri Bitir */}
              <TouchableOpacity
                style={[styles.btn, styles.btnFilled, { backgroundColor: accentColor, shadowColor: glowColor }]}
                onPress={onFinish}
                activeOpacity={0.75}
              >
                <Ionicons name="checkmark-done" size={16} color={'#000'} />
                <Text style={[styles.btnText, { color: '#000' }]}>
                  {t.finishZikirBtn}
                </Text>
              </TouchableOpacity>

            </View>


            {/* Alt dekor */}
            <View style={[styles.bottomAccent, { backgroundColor: accentColor }]} />
          </LinearGradient>
        </Animated.View>

        {/* Dekoratif parçacıklar */}
        {[...Array(6)].map((_, i) => (
          <Animated.Text
            key={i}
            style={[
              styles.particle,
              {
                color: accentColor,
                top: `${15 + i * 12}%`,
                left: i % 2 === 0 ? `${8 + i * 4}%` : undefined,
                right: i % 2 !== 0 ? `${8 + i * 3}%` : undefined,
                opacity: opacityAnim,
                transform: [
                  {
                    translateY: floatAnim.interpolate({
                      inputRange: [-8, 8],
                      outputRange: [i % 2 === 0 ? -12 : 12, i % 2 === 0 ? 12 : -12],
                    }),
                  },
                ],
              },
            ]}
          >
            {i % 3 === 0 ? '✦' : i % 3 === 1 ? '◆' : '★'}
          </Animated.Text>
        ))}
      </Animated.View>
    </Modal>
  );
});

const CARD_W = Math.min(width * 0.85, 340);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.75)',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  cardWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowRing: {
    position: 'absolute',
    width: CARD_W + 24,
    height: CARD_W + 24,
    borderRadius: 36,
    borderWidth: 1.5,
    shadowOpacity: 0.8,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
  card: {
    width: CARD_W,
    borderRadius: 28,
    alignItems: 'center',
    paddingTop: 0,
    paddingBottom: 28,
    paddingHorizontal: 28,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 20,
  },
  topAccent: {
    width: 60,
    height: 4,
    borderRadius: 2,
    marginTop: 20,
    marginBottom: 20,
    opacity: 0.9,
  },
  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginBottom: 16,
    shadowOpacity: 0.7,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  arabicText: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
    letterSpacing: 1,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 0.5,
    textAlign: 'center',
    marginBottom: 20,
  },
  countBadge: {
    borderWidth: 1.5,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 28,
    alignItems: 'center',
    marginBottom: 16,
    width: '100%',
  },
  countText: {
    fontSize: 42,
    fontWeight: '900',
    letterSpacing: -1,
    lineHeight: 48,
  },
  countLabel: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginTop: 2,
  },
  subText: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
    fontStyle: 'italic',
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginBottom: 0,
  },
  btn: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    shadowOpacity: 0.5,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  btnOutline: {
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  btnFilled: {
    borderWidth: 0,
  },
  btnText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  bottomAccent: {
    width: 40,
    height: 3,
    borderRadius: 2,
    marginTop: 20,
    opacity: 0.5,
  },
  particle: {
    position: 'absolute',
    fontSize: 18,
    opacity: 0.4,
  },
});

export default TargetReachedModal;
