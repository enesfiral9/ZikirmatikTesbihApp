import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  visible: boolean;
  message: string;
  subMessage?: string;
  accentColor: string;
  glowColor: string;
  onHide: () => void;
}

const Toast: React.FC<Props> = React.memo(({
  visible,
  message,
  subMessage,
  accentColor,
  glowColor,
  onHide,
}) => {
  const translateY = useRef(new Animated.Value(60)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scaleX = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (visible) {
      // Temizle
      if (timerRef.current) clearTimeout(timerRef.current);
      scaleX.setValue(0);

      // Giriş
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          friction: 8,
          tension: 120,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        // İlerleme çubuğu
        Animated.timing(scaleX, {
          toValue: 1,
          duration: 2400,
          useNativeDriver: true,
        }).start();
      });

      // 2.8s sonra çık
      timerRef.current = setTimeout(() => {
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: 60,
            duration: 250,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 250,
            useNativeDriver: true,
          }),
        ]).start(() => onHide());
      }, 2800);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity,
          transform: [{ translateY }],
          borderLeftColor: accentColor,
          shadowColor: glowColor,
          backgroundColor: '#1A1A1A',
        },
      ]}
      pointerEvents="none"
    >
      {/* İkon */}
      <View style={[styles.iconWrap, { backgroundColor: accentColor + '22', borderColor: accentColor + '55' }]}>
        <Ionicons name="checkmark-done" size={18} color={accentColor} />
      </View>

      {/* Metin */}
      <View style={styles.textWrap}>
        <Text style={[styles.message, { color: accentColor }]} numberOfLines={1}>
          {message}
        </Text>
        {subMessage ? (
          <Text style={styles.subMessage} numberOfLines={1}>
            {subMessage}
          </Text>
        ) : null}
      </View>

      {/* Alt ilerleme çubuğu */}
      <Animated.View
        style={[
          styles.progressBar,
          {
            backgroundColor: accentColor,
            transform: [
              {
                scaleX: scaleX.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 1],
                }),
              },
            ],
          },
        ]}
      />
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 90,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderLeftWidth: 4,
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 12,
    shadowOpacity: 0.5,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 12,
    overflow: 'hidden',
    zIndex: 999,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
  },
  message: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  subMessage: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 1,
  },
  progressBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    transformOrigin: 'left',
  },
});

export default Toast;
