import React, { useRef } from 'react';
import { TouchableOpacity, StyleSheet, Animated, View } from 'react-native';

interface Props {
  onPress: () => void;
  disabled?: boolean;
  isNightMode?: boolean;
}

const CounterButton: React.FC<Props> = React.memo(({ onPress, disabled = false, isNightMode = false }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.94,
      useNativeDriver: true,
      speed: 50,
      bounciness: 0,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 30,
      bounciness: 10,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.wrap,
        isNightMode && styles.wrapNight,
        { transform: [{ scale: scaleAnim }], opacity: disabled ? 0.35 : 1 },
      ]}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={disabled ? undefined : handlePressIn}
        onPressOut={disabled ? undefined : handlePressOut}
        onPress={disabled ? undefined : onPress}
        disabled={disabled}
        style={styles.btn}
      >
        {/* En dış gölge halkası */}
        <View style={[styles.ring4, isNightMode && styles.ring4Night]}>
          {/* Koyu gri dış kenar */}
          <View style={[styles.ring3, isNightMode && styles.ring3Night]}>
            {/* Orta gümüş / koyu füme */}
            <View style={[styles.ring2, isNightMode && styles.ring2Night]}>
              {/* İç yüzey */}
              <View style={[styles.ring1, isNightMode && styles.ring1Night]}>
                {/* Üst parlaklık yansıması */}
                <View style={[styles.shine, isNightMode && styles.shineNight]} />
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
});

const SIZE = 150;

const styles = StyleSheet.create({
  wrap: {
    shadowColor: '#000',
    shadowOpacity: 0.6,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
    borderRadius: SIZE / 2,
  },
  wrapNight: {
    shadowOpacity: 0.85,
    shadowRadius: 8,
    elevation: 6,
  },
  btn: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
  },
  ring4: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: '#5A5A5A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring4Night: {
    backgroundColor: '#121212',
  },
  ring3: {
    width: SIZE - 8,
    height: SIZE - 8,
    borderRadius: (SIZE - 8) / 2,
    backgroundColor: '#888',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring3Night: {
    backgroundColor: '#1B1B1B',
  },
  ring2: {
    width: SIZE - 18,
    height: SIZE - 18,
    borderRadius: (SIZE - 18) / 2,
    backgroundColor: '#C8C8C8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring2Night: {
    backgroundColor: '#242424',
  },
  ring1: {
    width: SIZE - 30,
    height: SIZE - 30,
    borderRadius: (SIZE - 30) / 2,
    backgroundColor: '#E8E8E8',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  ring1Night: {
    backgroundColor: '#171717',
  },
  shine: {
    position: 'absolute',
    top: 8,
    left: 14,
    width: 48,
    height: 28,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.65)',
    transform: [{ rotate: '-25deg' }],
  },
  shineNight: {
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
});

export default CounterButton;
