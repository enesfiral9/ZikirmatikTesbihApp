import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { Language, translations } from '../../constants/translations';

interface Props {
  visible: boolean;
  onClose: () => void;
  language: Language;
  isNightMode?: boolean;
}

const PrivacyPolicyModal: React.FC<Props> = ({
  visible,
  onClose,
  language,
  isNightMode = false,
}) => {
  const t = translations[language];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <SafeAreaView style={styles.safeArea}>
          <View
            style={[
              styles.container,
              isNightMode ? styles.containerNight : styles.containerNormal,
            ]}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.titleRow}>
                <Ionicons
                  name="shield-checkmark"
                  size={24}
                  color={colors.accent}
                  style={styles.headerIcon}
                />
                <Text
                  style={[
                    styles.title,
                    { color: isNightMode ? colors.textOnDark : colors.primaryDark },
                  ]}
                >
                  {t.privacyTitle}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.closeBtn}
                onPress={onClose}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="close"
                  size={22}
                  color={isNightMode ? '#CCC' : '#666'}
                />
              </TouchableOpacity>
            </View>

            <Text style={styles.lastUpdated}>{t.privacyLastUpdated}</Text>

            {/* Scrollable Content */}
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={true}
            >
              <Text
                style={[
                  styles.contentText,
                  { color: isNightMode ? '#E0E0E0' : '#333' },
                ]}
              >
                {t.privacyContent}
              </Text>
            </ScrollView>

            {/* Footer Button */}
            <TouchableOpacity
              style={styles.footerBtn}
              onPress={onClose}
              activeOpacity={0.85}
            >
              <Text style={styles.footerBtnText}>{t.close}</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  safeArea: {
    width: '100%',
    maxHeight: '85%',
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxHeight: '100%',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 10,
  },
  containerNormal: {
    backgroundColor: '#FFFFFF',
  },
  containerNight: {
    backgroundColor: '#1E1E24',
    borderColor: '#333',
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(150, 150, 150, 0.2)',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    marginRight: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(150, 150, 150, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lastUpdated: {
    fontSize: 12,
    color: '#888',
    marginTop: 8,
    marginBottom: 12,
  },
  scroll: {
    flexGrow: 0,
    marginBottom: 16,
  },
  scrollContent: {
    paddingVertical: 4,
  },
  contentText: {
    fontSize: 14,
    lineHeight: 22,
  },
  footerBtn: {
    backgroundColor: colors.primaryDark,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerBtnText: {
    color: colors.textOnDark,
    fontSize: 15,
    fontWeight: '600',
  },
});

export default PrivacyPolicyModal;
