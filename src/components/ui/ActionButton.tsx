import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { Theme } from '../../theme/themes';
import { colors } from '../../theme/colors';

interface Props {
  label: string;
  onPress: () => void;
  theme?: Theme;
  isNightMode?: boolean;
  style?: ViewStyle;
}

const ActionButton: React.FC<Props> = React.memo(({ label, onPress, theme, isNightMode, style }) => {
  const btnBg = theme
    ? (isNightMode ? theme.nightTopBtnBg : theme.topBtnBg)
    : colors.primaryDark;

  const borderColor = theme
    ? (isNightMode ? theme.nightOuterBorder : theme.outerBorder)
    : 'rgba(255, 255, 255, 0.2)';

  const textColor = theme
    ? (isNightMode ? theme.nightLcdText : '#FFFFFF')
    : colors.textOnDark;

  const shadowColor = theme
    ? (isNightMode ? theme.nightGlowShadow : theme.glowShadow)
    : '#000';

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: btnBg,
          borderColor: borderColor,
          borderWidth: 1.5,
          shadowColor: shadowColor,
        },
        isNightMode && styles.buttonNight,
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text style={[styles.text, { color: textColor }]}>{label}</Text>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  button: {
    flex: 1,
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  buttonNight: {
    shadowOpacity: 0.14,
    shadowRadius: 4,
    elevation: 2,
  },
  text: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
});

export default ActionButton;
