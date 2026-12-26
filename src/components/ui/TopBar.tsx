import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';

interface Props {
  onOpenMenu: () => void;
  hapticsEnabled: boolean;
  onToggleHaptics: () => void;
  onOpenThemeModal: () => void;
  isNightMode: boolean;
  onToggleNightMode: () => void;
  onEnterPocketMode: () => void;
  topBtnBg?: string;
}

const ICONS: {
  name: keyof typeof Ionicons.glyphMap;
  key: string;
}[] = [
  { name: 'menu-outline',           key: 'menu'       },
  { name: 'phone-portrait-outline', key: 'haptics'    },
  { name: 'color-palette-outline',  key: 'theme'      },
  { name: 'sunny-outline',          key: 'nightMode'  },
  { name: 'eye-off-outline',        key: 'pocketMode' },
];

const TopBar: React.FC<Props> = React.memo(({
  onOpenMenu,
  hapticsEnabled,
  onToggleHaptics,
  onOpenThemeModal,
  isNightMode,
  onToggleNightMode,
  onEnterPocketMode,
  topBtnBg,
}) => {
  const handlers: Record<string, () => void> = {
    menu:       onOpenMenu,
    haptics:    onToggleHaptics,
    theme:      onOpenThemeModal,
    nightMode:  onToggleNightMode,
    pocketMode: onEnterPocketMode,
  };

  return (
    <View style={styles.container}>
      {ICONS.map((btn) => {
        const isHaptics = btn.key === 'haptics';
        const isNightBtn = btn.key === 'nightMode';
        const iconName: keyof typeof Ionicons.glyphMap = isNightBtn
          ? (isNightMode ? 'moon' : 'sunny-outline')
          : btn.name;

        return (
          <TouchableOpacity
            key={btn.key}
            style={[
              styles.iconBtn,
              topBtnBg ? { backgroundColor: topBtnBg } : null,
              isNightMode && styles.iconBtnNight,
              isNightBtn && isNightMode && styles.nightModeBtnActive,
            ]}
            onPress={handlers[btn.key]}
            activeOpacity={0.75}
          >
            {isHaptics ? (
              <MaterialCommunityIcons
                name={hapticsEnabled ? 'vibrate' : 'vibrate-off'}
                size={27}
                color={
                  hapticsEnabled
                    ? (isNightMode ? 'rgba(255, 255, 255, 0.58)' : colors.textOnDark)
                    : (isNightMode ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.45)')
                }
              />
            ) : (
              <Ionicons
                name={iconName}
                size={24}
                color={
                  isNightBtn && isNightMode
                    ? '#B59238'
                    : (isNightMode ? 'rgba(255, 255, 255, 0.58)' : colors.textOnDark)
                }
              />
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  iconBtn: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  iconBtnNight: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    shadowOpacity: 0.15,
    elevation: 2,
  },
  nightModeBtnActive: {
    borderColor: 'rgba(181, 146, 56, 0.45)',
    borderWidth: 1,
  },
});

export default TopBar;
