import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Props {
  count: number;
  target: number;
  isNightMode?: boolean;
  nightLcdOuter?: string;
  nightLcdInner?: string;
  nightLcdText?: string;
  nightDimText?: string;
}

const CounterDisplay: React.FC<Props> = React.memo(({
  count,
  target,
  isNightMode = false,
  nightLcdOuter,
  nightLcdInner,
  nightLcdText,
  nightDimText,
}) => {
  const displayStr = String(count);
  const progress = target > 0 ? Math.min(count / target, 1) : 0;
  const barWidth = `${Math.round(progress * 100)}%` as any;

  return (
    <View style={styles.wrapper}>
      {/* LCD Gri/Gümüş veya Gece OLED Ekranı */}
      <View
        style={[
          styles.lcdOuter,
          isNightMode && styles.lcdOuterNight,
          isNightMode && nightLcdOuter ? { backgroundColor: nightLcdOuter } : null,
        ]}
      >
        <View
          style={[
            styles.lcdInner,
            isNightMode && styles.lcdInnerNight,
            isNightMode && nightLcdInner ? { backgroundColor: nightLcdInner } : null,
          ]}
        >
          {/* Gerçek değer */}
          <Text
            style={[
              styles.valueText,
              isNightMode && styles.valueTextNight,
              isNightMode && nightLcdText
                ? { color: nightLcdText }
                : null,
            ]}
          >
            {displayStr}
          </Text>
        </View>
      </View>

      {/* Hedef progress — sadece hedef varsa */}
      {target > 0 && (
        <View style={[styles.progressTrack, isNightMode && styles.progressTrackNight]}>
          <View
            style={[
              styles.progressBar,
              { width: barWidth },
              isNightMode && {
                backgroundColor: nightLcdText ?? 'rgba(255,255,255,0.3)',
                opacity: 0.6,
              },
            ]}
          />
        </View>
      )}
      {target > 0 && (
        <Text style={[styles.targetLabel, isNightMode && styles.targetLabelNight]}>
          {count} / {target}
        </Text>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    alignItems: 'center',
  },
  lcdOuter: {
    width: '100%',
    backgroundColor: '#8A9A7B',   // dış çerçeve — koyu gri yeşil
    borderRadius: 8,
    padding: 4,
    shadowColor: '#000',
    shadowOpacity: 0.6,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  lcdOuterNight: {
    backgroundColor: '#0E1A0D',
    shadowOpacity: 0.3,
    elevation: 2,
  },
  lcdInner: {
    backgroundColor: '#B5C4A0',   // referanstaki açık gri-yeşim LCD yüzeyi
    borderRadius: 5,
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  lcdInnerNight: {
    backgroundColor: '#050B05',
  },
  valueText: {
    fontSize: 44,
    fontFamily: 'monospace',
    color: '#1A2A12',              // koyu yeşil-siyah — referanstaki aktif segment
    letterSpacing: 6,
    includeFontPadding: false,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowRadius: 2,
    textShadowOffset: { width: 1, height: 1 },
  },
  valueTextNight: {
    color: '#48A84C',              // yumuşak gece yeşili (parlamayan)
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowRadius: 1,
  },
  progressTrack: {
    height: 4,
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 2,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressTrackNight: {
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: 2,
  },
  targetLabel: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 10,
    fontFamily: 'monospace',
    marginTop: 4,
  },
  targetLabelNight: {
    color: 'rgba(255,255,255,0.32)',
  },
});

export default CounterDisplay;
