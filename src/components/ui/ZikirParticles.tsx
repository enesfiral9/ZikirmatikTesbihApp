import React, { useEffect, useRef, useCallback } from 'react';
import { Animated, StyleSheet, Text, Dimensions } from 'react-native';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

interface Particle {
  id: number;
  text: string;
  x: number;
  startY: number;
  fontSize: number;
  isArabic: boolean;
  animY: Animated.Value;
  animOpacity: Animated.Value;
  animX: Animated.Value;
}

interface Props {
  /** Her artışta count değişir, bu tetikleyicidir */
  triggerCount: number;
  turkishName: string;
  arabicName?: string;
  accentColor: string;
  isNightMode?: boolean;
}

const MAX_PARTICLES = 10;
let _particleId = 0;

const ZikirParticles: React.FC<Props> = React.memo(({
  triggerCount,
  turkishName,
  arabicName,
  accentColor,
  isNightMode = false,
}) => {
  const particlesRef = useRef<Particle[]>([]);
  const [, forceUpdate] = React.useReducer((x) => x + 1, 0);
  const isFirstRender = useRef(true);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      particlesRef.current = [];
    };
  }, []);

  const spawnParticle = useCallback(() => {
    // Ekranın alt yarısına yakın, rastgele X
    const x = SCREEN_W * 0.15 + Math.random() * SCREEN_W * 0.7;
    const startY = SCREEN_H * 0.55 + Math.random() * SCREEN_H * 0.1;

    // Arapça ve Türkçe'yi dönüşümlü göster, bazen ikisini birden
    const roll = Math.random();
    const texts: Array<{ text: string; isArabic: boolean; fontSize: number }> = [];

    if (arabicName && roll < 0.45) {
      texts.push({ text: arabicName, isArabic: true, fontSize: 22 + Math.random() * 12 });
    } else if (roll < 0.8) {
      texts.push({ text: turkishName, isArabic: false, fontSize: 18 + Math.random() * 10 });
    } else if (arabicName) {
      texts.push({ text: arabicName, isArabic: true, fontSize: 20 + Math.random() * 10 });
      texts.push({ text: turkishName, isArabic: false, fontSize: 15 + Math.random() * 8 });
    } else {
      texts.push({ text: turkishName, isArabic: false, fontSize: 18 + Math.random() * 10 });
    }

    const newParticles: Array<{ particle: Particle; driftX: number; riseAmount: number; duration: number; delay: number }> = [];

    texts.forEach((t, i) => {
      const pid = ++_particleId;
      const driftX = (Math.random() - 0.5) * 60;
      const riseAmount = 220 + Math.random() * 150;
      const duration = 1400 + Math.random() * 600;
      const delay = i * 80;

      const animY = new Animated.Value(0);
      const animOpacity = new Animated.Value(0);
      const animX = new Animated.Value(0);

      newParticles.push({
        particle: {
          id: pid,
          text: t.text,
          x: x + (i === 1 ? 20 : 0),
          startY: startY + (i === 1 ? 24 : 0),
          fontSize: t.fontSize,
          isArabic: t.isArabic,
          animY,
          animOpacity,
          animX,
        },
        driftX,
        riseAmount,
        duration,
        delay,
      });
    });

    // Maksimum eşzamanlı parçacık sınırını koru (hızlı tıklamada kasmayı önler)
    const combined = [...particlesRef.current, ...newParticles.map((n) => n.particle)];
    particlesRef.current = combined.length > MAX_PARTICLES
      ? combined.slice(combined.length - MAX_PARTICLES)
      : combined;
    forceUpdate();

    newParticles.forEach(({ particle, driftX, riseAmount, duration, delay }) => {
      const { id: pid, animY, animOpacity, animX } = particle;
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          // Yukarı uç
          Animated.timing(animY, {
            toValue: -riseAmount,
            duration,
            useNativeDriver: true,
          }),
          // Hafif sürüklenme
          Animated.timing(animX, {
            toValue: driftX,
            duration,
            useNativeDriver: true,
          }),
          // Belir → kaybol
          Animated.sequence([
            Animated.timing(animOpacity, {
              toValue: isNightMode ? 0.38 : 0.75,
              duration: 180,
              useNativeDriver: true,
            }),
            Animated.timing(animOpacity, {
              toValue: 0,
              duration: duration - 180,
              useNativeDriver: true,
            }),
          ]),
        ]),
      ]).start(() => {
        if (!isMountedRef.current) return;
        const beforeLen = particlesRef.current.length;
        particlesRef.current = particlesRef.current.filter((p) => p.id !== pid);
        if (particlesRef.current.length !== beforeLen) {
          forceUpdate();
        }
      });
    });
  }, [turkishName, arabicName, isNightMode]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (triggerCount > 0) spawnParticle();
  }, [triggerCount, spawnParticle]);

  return (
    <>
      {particlesRef.current.map((p) => (
        <Animated.Text
          key={p.id}
          style={[
            styles.particle,
            {
              left: p.x,
              top: p.startY,
              fontSize: p.fontSize,
              color: accentColor,
              opacity: p.animOpacity,
              letterSpacing: p.isArabic ? 0 : 1,
              transform: [
                { translateY: p.animY },
                { translateX: p.animX },
              ],
            },
          ]}
          pointerEvents="none"
        >
          {p.text}
        </Animated.Text>
      ))}
    </>
  );
});

const styles = StyleSheet.create({
  particle: {
    position: 'absolute',
    fontWeight: '800',
    textAlign: 'center',
    pointerEvents: 'none',
  },
});

export default ZikirParticles;
