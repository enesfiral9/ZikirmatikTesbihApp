import React, { useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Zikir } from '../../types';
import ZikirBadge from './ZikirBadge';
import { colors } from '../../theme/colors';

interface Props {
  item: Zikir;
  isActive?: boolean;
  onSelect?: (item: Zikir) => void;
  onDelete: (id: number) => void;
}

const ZikirListItem: React.FC<Props> = ({
  item,
  isActive = false,
  onSelect,
  onDelete,
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const handleMenu = () => {
    Alert.alert(item.name, item.arabicName ? item.arabicName : undefined, [
      {
        text: 'Devam Et',
        onPress: () => onSelect?.(item),
      },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: () => onDelete(item.id),
      },
      { text: 'İptal', style: 'cancel' },
    ]);
  };

  return (
    <TouchableOpacity
      style={[styles.row, isActive && styles.activeRow]}
      onPress={() => onSelect?.(item)}
      activeOpacity={0.7}
    >
      {/* Sol — isim + tarih */}
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={[styles.name, isActive && styles.activeName]}>
            {item.name}
          </Text>
          {isActive && (
            <View style={styles.activeTag}>
              <Text style={styles.activeTagText}>Devam Ediliyor</Text>
            </View>
          )}
        </View>
        {item.arabicName ? (
          <Text style={styles.arabic}>{item.arabicName}</Text>
        ) : null}
        <Text style={styles.date}>{item.createdAt}</Text>
        {item.target > 0 && (
          <Text style={styles.target}>Hedef: {item.target}</Text>
        )}
      </View>

      {/* Sağ — rozet + menü veya play */}
      <View style={styles.right}>
        <ZikirBadge count={item.count} />
        <TouchableOpacity onPress={handleMenu} style={styles.menuBtn}>
          <Ionicons
            name={isActive ? 'play' : 'menu'}
            size={22}
            color={isActive ? colors.primaryMid : colors.primaryLight}
          />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  activeRow: {
    backgroundColor: '#F3F9F3',
    borderLeftWidth: 4,
    borderLeftColor: colors.primaryMid,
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
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  activeName: {
    fontWeight: '700',
    color: colors.primaryDark,
  },
  activeTag: {
    backgroundColor: 'rgba(46, 125, 50, 0.12)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(46, 125, 50, 0.25)',
  },
  activeTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.primaryMid,
  },
  arabic: {
    fontSize: 14,
    color: colors.primaryMid,
    marginBottom: 2,
    fontStyle: 'italic',
  },
  date: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  target: {
    fontSize: 11,
    color: colors.primaryLight,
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
