import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Props {
  count: number;
}

const ZikirBadge: React.FC<Props> = React.memo(({ count }) => {
  return (
    <View style={styles.badge}>
      <Text style={styles.text} numberOfLines={1} adjustsFontSizeToFit>
        {count}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  badge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  text: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 16,
    textAlign: 'center',
  },
});

export default ZikirBadge;
