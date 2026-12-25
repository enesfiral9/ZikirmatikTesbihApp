import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Share,
  Linking,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { Language, translations } from '../../constants/translations';

interface Props {
  visible: boolean;
  onClose: () => void;
  language: Language;
  onSelectLanguage: (lang: Language) => void;
  fullScreenTouchEnabled: boolean;
  onToggleFullScreenTouch: () => void;
  onOpenPrivacyPolicy: () => void;
  isNightMode?: boolean;
}

const SideMenuModal: React.FC<Props> = ({
  visible,
  onClose,
  language,
  onSelectLanguage,
  fullScreenTouchEnabled,
  onToggleFullScreenTouch,
  onOpenPrivacyPolicy,
  isNightMode = false,
}) => {
  const t = translations[language];

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${t.shareMessage}\n\nhttps://play.google.com/store/apps/details?id=com.zikirmatik.tesbihapp`,
      });
    } catch (error) {
      console.log('Share error:', error);
    }
  };

  const handleRateApp = () => {
    Alert.alert(
      t.rateApp,
      language === 'tr'
        ? 'Uygulamamızı değerlendirdiğiniz ve desteklediğiniz için teşekkür ederiz!'
        : 'Thank you for rating and supporting our app!',
      [{ text: 'OK' }]
    );
  };

  const handleContact = () => {
    Linking.openURL(
      'mailto:enesfiral@gmail.com?subject=Zikirmatik%20App%20Feedback'
    ).catch(() => {
      Alert.alert(
        t.contactUs,
        'enesfiral@gmail.com'
      );
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        {/* Backdrop Tappable Area to Close */}
        <TouchableOpacity
          style={styles.backdropTouchable}
          activeOpacity={1}
          onPress={onClose}
        />

        {/* Drawer Panel Sliding from Left */}
        <View
          style={[
            styles.drawer,
            isNightMode ? styles.drawerNight : styles.drawerNormal,
          ]}
        >
          <SafeAreaView style={styles.safeArea}>
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerTitleGroup}>
                <Ionicons
                  name="rose-outline"
                  size={26}
                  color={colors.accent}
                  style={styles.headerLogo}
                />
                <View>
                  <Text
                    style={[
                      styles.headerTitle,
                      { color: isNightMode ? colors.textOnDark : colors.primaryDark },
                    ]}
                  >
                    {t.menuTitle}
                  </Text>
                  <Text style={styles.headerSubtitle}>{t.menuSubtitle}</Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.closeBtn}
                onPress={onClose}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="close"
                  size={22}
                  color={isNightMode ? '#BBB' : '#555'}
                />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.contentScroll}
              showsVerticalScrollIndicator={false}
            >
              {/* 1. Language Support */}
              <View style={styles.sectionCard}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="language-outline" size={20} color={colors.accent} />
                  <Text
                    style={[
                      styles.sectionTitle,
                      { color: isNightMode ? '#EEE' : '#222' },
                    ]}
                  >
                    {t.language}
                  </Text>
                </View>

                <View style={styles.langSelector}>
                  <TouchableOpacity
                    style={[
                      styles.langBtn,
                      language === 'tr' && styles.langBtnActive,
                    ]}
                    onPress={() => onSelectLanguage('tr')}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.flagText}>🇹🇷</Text>
                    <Text
                      style={[
                        styles.langText,
                        language === 'tr' && styles.langTextActive,
                      ]}
                    >
                      Türkçe
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.langBtn,
                      language === 'en' && styles.langBtnActive,
                    ]}
                    onPress={() => onSelectLanguage('en')}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.flagText}>🇬🇧</Text>
                    <Text
                      style={[
                        styles.langText,
                        language === 'en' && styles.langTextActive,
                      ]}
                    >
                      English
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* 2. Full Screen Touch Mode */}
              <View style={styles.sectionCard}>
                <View style={styles.switchRow}>
                  <View style={styles.switchLabelGroup}>
                    <View style={styles.rowTitleIcon}>
                      <Ionicons
                        name="hand-left-outline"
                        size={20}
                        color={colors.accent}
                      />
                      <Text
                        style={[
                          styles.sectionTitle,
                          { color: isNightMode ? '#EEE' : '#222' },
                        ]}
                      >
                        {t.fullScreenTouch}
                      </Text>
                    </View>
                    <Text style={styles.switchDesc}>{t.fullScreenTouchDesc}</Text>
                  </View>

                  <Switch
                    value={fullScreenTouchEnabled}
                    onValueChange={onToggleFullScreenTouch}
                    trackColor={{ false: '#767577', true: colors.accent }}
                    thumbColor={fullScreenTouchEnabled ? colors.primaryDark : '#f4f3f4'}
                  />
                </View>
              </View>

              {/* 3. Action List Items */}
              <View style={styles.sectionCard}>
                {/* Share App */}
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={handleShare}
                  activeOpacity={0.7}
                >
                  <Ionicons name="share-social-outline" size={20} color={colors.accent} />
                  <Text
                    style={[
                      styles.menuItemText,
                      { color: isNightMode ? '#EEE' : '#333' },
                    ]}
                  >
                    {t.shareApp}
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color="#888" />
                </TouchableOpacity>

                <View style={styles.divider} />

                {/* Rate App */}
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={handleRateApp}
                  activeOpacity={0.7}
                >
                  <Ionicons name="star-outline" size={20} color={colors.accent} />
                  <Text
                    style={[
                      styles.menuItemText,
                      { color: isNightMode ? '#EEE' : '#333' },
                    ]}
                  >
                    {t.rateApp}
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color="#888" />
                </TouchableOpacity>

                <View style={styles.divider} />

                {/* Contact */}
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={handleContact}
                  activeOpacity={0.7}
                >
                  <Ionicons name="mail-outline" size={20} color={colors.accent} />
                  <View style={styles.contactTextGroup}>
                    <Text
                      style={[
                        styles.menuItemText,
                        { color: isNightMode ? '#EEE' : '#333' },
                      ]}
                    >
                      {t.contactUs}
                    </Text>
                    <Text style={styles.contactEmail}>enesfiral@gmail.com</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#888" />
                </TouchableOpacity>

                <View style={styles.divider} />

                {/* Privacy Policy */}
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={onOpenPrivacyPolicy}
                  activeOpacity={0.7}
                >
                  <Ionicons name="shield-checkmark-outline" size={20} color={colors.accent} />
                  <Text
                    style={[
                      styles.menuItemText,
                      { color: isNightMode ? '#EEE' : '#333' },
                    ]}
                  >
                    {t.privacyPolicy}
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color="#888" />
                </TouchableOpacity>
              </View>
            </ScrollView>

            <View style={styles.footerVersion}>
              <Text style={styles.versionText}>v1.0.0 • Zikirmatik & Tesbih</Text>
            </View>
          </SafeAreaView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    flexDirection: 'row',
  },
  backdropTouchable: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  drawer: {
    width: '82%',
    maxWidth: 340,
    height: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 12,
    shadowOffset: { width: 4, height: 0 },
    elevation: 16,
  },
  drawerNormal: {
    backgroundColor: '#F8F9FA',
  },
  drawerNight: {
    backgroundColor: '#18181C',
    borderRightColor: '#2C2C32',
    borderRightWidth: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(150, 150, 150, 0.15)',
  },
  headerTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerLogo: {
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#888',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(150, 150, 150, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentScroll: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 14,
  },
  sectionCard: {
    backgroundColor: 'rgba(150, 150, 150, 0.08)',
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 8,
  },
  langSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  langBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(150, 150, 150, 0.12)',
    gap: 6,
  },
  langBtnActive: {
    backgroundColor: colors.primaryDark,
  },
  flagText: {
    fontSize: 16,
  },
  langText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  langTextActive: {
    color: colors.textOnDark,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchLabelGroup: {
    flex: 1,
    marginRight: 8,
  },
  rowTitleIcon: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  switchDesc: {
    fontSize: 11,
    color: '#888',
    marginTop: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  menuItemText: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
    marginLeft: 10,
  },
  contactTextGroup: {
    flex: 1,
    marginLeft: 10,
  },
  contactEmail: {
    fontSize: 11,
    color: colors.accent,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(150, 150, 150, 0.12)',
    marginVertical: 2,
  },
  footerVersion: {
    paddingVertical: 12,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(150, 150, 150, 0.15)',
  },
  versionText: {
    fontSize: 11,
    color: '#999',
  },
});

export default SideMenuModal;
