import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

interface Props {
  language: 'tr' | 'en';
  isNightMode?: boolean;
  onStartSalawat: () => void;
  onDismiss: () => void;
}

const FridayCumaBanner: React.FC<Props> = React.memo(({
  language,
  isNightMode = false,
  onStartSalawat,
  onDismiss,
}) => {
  const slideAnim = useRef(new Animated.Value(120)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Giriş animasyonu
    const enterAnim = Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 100,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }),
    ]);
    enterAnim.start();

    // Parlama efekti
    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1.03,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    );
    glowLoop.start();

    return () => {
      enterAnim.stop();
      glowLoop.stop();
    };
  }, [slideAnim, opacityAnim, glowAnim]);

  const isTr = language === 'tr';

  return (
    <Animated.View
      style={[
        styles.container,
        isNightMode && { shadowOpacity: 0.15, elevation: 3 },
        {
          opacity: opacityAnim,
          transform: [{ translateY: slideAnim }, { scale: glowAnim }],
        },
      ]}
    >
      <LinearGradient
        colors={
          isNightMode
            ? ['#1F1604', '#2C1F06', '#1F1604']
            : ['#B8860B', '#DAA520', '#FFD700', '#DAA520']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.gradient,
          isNightMode && { borderWidth: 1, borderColor: 'rgba(184, 134, 11, 0.35)' },
        ]}
      >
        {/* Kapat butonu */}
        <TouchableOpacity
          style={[styles.closeBtn, isNightMode && { backgroundColor: 'rgba(255,255,255,0.08)' }]}
          onPress={onDismiss}
          activeOpacity={0.7}
        >
          <Ionicons
            name="close"
            size={18}
            color={isNightMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.6)'}
          />
        </TouchableOpacity>

        {/* İkon + Başlık */}
        <View style={styles.headerRow}>
          <Text style={styles.mosque}>🕌</Text>
          <View style={styles.titleGroup}>
            <Text style={[styles.title, isNightMode && { color: '#C7A348' }]}>
              {isTr ? 'Mübarek Cuma!' : 'Blessed Friday!'}
            </Text>
            <Text style={[styles.arabicTitle, isNightMode && { color: 'rgba(199,163,72,0.65)' }]}>
              جُمُعَةٌ مُبَارَكَةٌ
            </Text>
          </View>
        </View>

        {/* Açıklama */}
        <Text style={[styles.desc, isNightMode && { color: 'rgba(255,255,255,0.65)' }]}>
          {isTr
            ? 'Cuma gününün bereketi ve rahmeti üzerinize olsun. Peygamber Efendimize (s.a.v.) salavat getirerek gününüzü nurlandırmaya ve 100 Cuma Salavatı çekmeye ne dersiniz?'
            : 'May the blessings and mercy of Friday be upon you. Send blessings upon the Prophet (pbuh) and light up your day with 100 Salawat.'}
        </Text>

        {/* Hadis */}
        <Text style={[styles.hadith, isNightMode && { color: 'rgba(255,255,255,0.45)' }]}>
          {isTr
            ? '💬 "Günlerinizin en faziletlisi Cuma günüdür. Bu sebeple o gün bana çokça salavat getirin; çünkü salavatlarınız bana arz olunur." (Ebû Dâvûd, Nesâî)'
            : '💬 "The best of your days is Friday. So send many blessings upon me on it, for your blessings are presented to me." (Abu Dawud, An-Nasa\'i)'}
        </Text>

        {/* Başlat butonu */}
        <TouchableOpacity
          style={[styles.startBtn, isNightMode && { backgroundColor: '#120D02', borderWidth: 1, borderColor: 'rgba(184, 134, 11, 0.35)' }]}
          onPress={onStartSalawat}
          activeOpacity={0.8}
        >
          <Ionicons name="play-circle" size={20} color={isNightMode ? '#B89238' : '#DAA520'} />
          <Text style={[styles.startBtnText, isNightMode && { color: '#C7A348' }]}>
            {isTr ? '100 Cuma Salavatı Başlat 🤲' : 'Start 100 Friday Salawat 🤲'}
          </Text>
        </TouchableOpacity>
      </LinearGradient>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 20,
    shadowColor: '#DAA520',
    shadowOpacity: 0.6,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 10,
  },
  gradient: {
    borderRadius: 20,
    padding: 16,
    paddingTop: 14,
  },
  closeBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 10,
  },
  mosque: {
    fontSize: 32,
  },
  titleGroup: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1A0A00',
    letterSpacing: 0.3,
  },
  arabicTitle: {
    fontSize: 14,
    color: 'rgba(0,0,0,0.55)',
    marginTop: 1,
  },
  desc: {
    fontSize: 13,
    color: 'rgba(0,0,0,0.75)',
    lineHeight: 19,
    marginBottom: 8,
  },
  hadith: {
    fontSize: 11,
    color: 'rgba(0,0,0,0.55)',
    fontStyle: 'italic',
    marginBottom: 12,
    lineHeight: 16,
  },
  startBtn: {
    backgroundColor: '#1A0A00',
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  startBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFD700',
    letterSpacing: 0.4,
  },
});

export default FridayCumaBanner;
