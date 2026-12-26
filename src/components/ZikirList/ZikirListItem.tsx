import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Zikir } from '../../types';
import ZikirBadge from './ZikirBadge';

interface Props {
  item: Zikir;
  isActive?: boolean;
  isNightMode?: boolean;
  onSelect?: (item: Zikir) => void;
  onOpenMenu: (item: Zikir) => void;
}

const ZikirListItem: React.FC<Props> = React.memo(({
  item,
  isActive = false,
  isNightMode = false,
  onSelect,
  onOpenMenu,
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.row,
        isNightMode && styles.rowNight,
        isActive && (isNightMode ? styles.activeRowNight : styles.activeRow),
      ]}
      onPress={() => onSelect?.(item)}
      activeOpacity={0.7}
    >
      {/* Aktifse sol şerit */}
      {isActive && (
        <View style={[styles.activeStripe, isNightMode && { backgroundColor: 'rgba(255,255,255,0.45)' }]} />
      )}

      {/* Sol — isim + tarih */}
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text
            style={[
              styles.name,
              isNightMode && { color: 'rgba(255,255,255,0.75)' },
              isActive && (isNightMode ? { fontWeight: '800', color: 'rgba(255,255,255,0.85)' } : styles.activeName),
            ]}
          >
            {item.name}
          </Text>
          {isActive && (
            <View style={[styles.activeTag, isNightMode && styles.activeTagNight]}>
              <Text style={[styles.activeTagText, isNightMode && { color: 'rgba(255,255,255,0.78)' }]}>
                ▶ Devam
              </Text>
            </View>
          )}
        </View>
        {item.arabicName ? (
          <Text style={[styles.arabic, isNightMode && { color: 'rgba(255,255,255,0.45)' }]}>
            {item.arabicName}
          </Text>
        ) : null}
        <Text style={[styles.date, isNightMode && { color: 'rgba(255,255,255,0.32)' }]}>
          {item.createdAt}
        </Text>
        {item.target > 0 && (
          <Text style={[styles.target, isNightMode && { color: 'rgba(255,255,255,0.38)' }]}>
            Hedef: {item.target}
          </Text>
        )}
      </View>

      {/* Sağ — rozet + menü */}
      <View style={styles.right}>
        <ZikirBadge count={item.count} isNightMode={isNightMode} />
        <TouchableOpacity onPress={() => onOpenMenu(item)} style={styles.menuBtn}>
          <Ionicons
            name={isActive ? 'play-circle' : 'menu'}
            size={24}
            color={
              isActive
                ? (isNightMode ? 'rgba(255,255,255,0.68)' : 'rgba(255,255,255,0.9)')
                : (isNightMode ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.5)')
            }
          />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'transparent',
    position: 'relative',
  },
  rowNight: {
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  activeRow: {
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  activeRowNight: {
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  activeStripe: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 2,
  },
  info: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    marginBottom: 2,
  },
  name: {
    fontSize: 17,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  activeName: {
    fontWeight: '800',
    color: '#FFFFFF',
  },
  activeTag: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  activeTagNight: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderColor: 'rgba(255,255,255,0.14)',
  },
  activeTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  arabic: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 3,
    fontStyle: 'italic',
  },
  date: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.4)',
  },
  target: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 2,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuBtn: {
    padding: 4,
  },
});

export default ZikirListItem;
