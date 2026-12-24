import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Share,
  Linking,
  Alert,
  ScrollView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

import { RootStackParamList } from '../types';
import { THEMES, Theme } from '../theme/themes';
import * as repo from '../database/zikirRepository';
import { exportBackupToShare, pickAndParseBackup, saveBackupToDevice } from '../utils/backup';
import BackupModal, { BackupModalMode } from '../components/modals/BackupModal';
import { useLanguage } from '../contexts/LanguageContext';
import { Language } from '../constants/translations';
import { useSQLiteContext } from 'expo-sqlite';
import * as Updates from 'expo-updates';

const ANDROID_PACKAGE = 'com.zikirmatik.tesbihapp';
const PLAY_STORE_APP_URL = `market://details?id=${ANDROID_PACKAGE}`;
const PLAY_STORE_WEB_URL = `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}`;
const PLAY_STORE_REVIEW_WEB_URL = `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}&showAllReviews=true`;
const IOS_APP_STORE_ID = '';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Settings'>;
  route: RouteProp<RootStackParamList, 'Settings'>;
};

// ─── Sub-components ─────────────────────────────────────────────────────────

const SectionHeader = ({
  icon,
  title,
  color,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  color: string;
}) => (
  <View style={sStyles.sectionHeader}>
    <View style={[sStyles.sectionIconWrap, { backgroundColor: color + '22' }]}>
      <Ionicons name={icon} size={16} color={color} />
    </View>
    <Text style={sStyles.sectionTitle}>{title}</Text>
  </View>
);

const RowItem = ({
  icon,
  iconColor,
  label,
  sublabel,
  right,
  onPress,
  showDivider = true,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  label: string;
  sublabel?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  showDivider?: boolean;
}) => (
  <>
    <TouchableOpacity
      style={sStyles.row}
      onPress={onPress}
      activeOpacity={onPress ? 0.6 : 1}
      disabled={!onPress && !right}
    >
      <View style={[sStyles.rowIconWrap, { backgroundColor: iconColor + '1A' }]}>
        <Ionicons name={icon} size={20} color={iconColor} />
      </View>
      <View style={sStyles.rowContent}>
        <Text style={sStyles.rowLabel}>{label}</Text>
        {sublabel ? <Text style={sStyles.rowSublabel}>{sublabel}</Text> : null}
      </View>
      {right ?? (
        onPress ? <Ionicons name="chevron-forward" size={16} color="#555" /> : null
      )}
    </TouchableOpacity>
    {showDivider && <View style={sStyles.rowDivider} />}
  </>
);

// ─── Main Screen ─────────────────────────────────────────────────────────────

const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const { language, t, setLanguage } = useLanguage();
  const db = useSQLiteContext();
  const [fullScreenTouch, setFullScreenTouch] = useState(false);
  const [volumeKeyEnabled, setVolumeKeyEnabled] = useState(true);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [isNightMode, setIsNightMode] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<Theme>(THEMES[0]);
  const [backupBusy, setBackupBusy] = useState(false);
  const [backupModalMode, setBackupModalMode] = useState<BackupModalMode>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);

  const loadSettings = useCallback(() => {
    Promise.all([
      repo.getThemeId(db),
      repo.getNightMode(db),
      repo.getHapticsIntensity(db),
      repo.getFullScreenTouchEnabled(db),
      repo.getVolumeKeyEnabled(db),
    ]).then(([themeId, nightMode, haptics, fst, vke]) => {
      const found = THEMES.find((th) => th.id === themeId) ?? THEMES[0];
      setCurrentTheme(found);
      setIsNightMode(nightMode);
      setHapticsEnabled(haptics !== 'off');
      setFullScreenTouch(fst);
      setVolumeKeyEnabled(vke);
    });
  }, [db]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleToggleHaptics = (val: boolean) => {
    setHapticsEnabled(val);
    repo.setHapticsIntensity(db, val ? 'heavy' : 'off');
  };

  const handleOpenExportModal = () => {
    if (backupBusy) return;
    setBackupModalMode('export');
  };

  const handleOpenImportModal = () => {
    if (backupBusy) return;
    setBackupModalMode('import');
  };

  const handleCloseBackupModal = () => {
    if (backupBusy) return;
    setBackupModalMode(null);
  };

  const handleSaveToDevice = async () => {
    if (backupBusy) return;
    setBackupBusy(true);
    try {
      const res = await saveBackupToDevice(db);
      if (res.status === 'empty') {
        setBackupModalMode(null);
        Alert.alert(t.backupEmptyTitle, t.backupEmptyMsg);
      } else if (res.status === 'saved') {
        setBackupModalMode(null);
        Alert.alert(
          t.backupSaveSuccessTitle,
          `${res.fileName} (${res.count})\n${t.backupSaveSuccessMsg}`
        );
      }
    } catch {
      setBackupModalMode(null);
      Alert.alert(t.backupErrorTitle, t.backupExportErrorMsg);
    } finally {
      setBackupBusy(false);
    }
  };

  const handleShareBackup = async () => {
    if (backupBusy) return;
    setBackupBusy(true);
    try {
      const res = await exportBackupToShare(db, t.backupDialogTitle);
      setBackupModalMode(null);
      if (res.status === 'empty') {
        Alert.alert(t.backupEmptyTitle, t.backupEmptyMsg);
      } else if (res.status === 'unavailable') {
        Alert.alert(t.backupErrorTitle, t.backupUnavailableMsg);
      }
    } catch {
      setBackupModalMode(null);
      Alert.alert(t.backupErrorTitle, t.backupExportErrorMsg);
    } finally {
      setBackupBusy(false);
    }
  };

  const runRestore = async (
    zikirler: repo.BackupZikir[],
    settings: repo.BackupSettings | undefined,
    mode: 'merge' | 'replace'
  ) => {
    setBackupBusy(true);
    try {
      const { importedCount, skippedCount } = await repo.importAllData(db, zikirler, settings, mode);
      if (mode === 'replace') {
        if (settings?.app_language === 'tr' || settings?.app_language === 'en') {
          setLanguage(settings.app_language);
        }
        loadSettings();
        Alert.alert(t.backupRestoreDoneTitle, `${importedCount} ${t.backupReplacedDone}`);
      } else {
        const msg =
          skippedCount > 0
            ? `${importedCount} ${t.backupMergedAdded}\n${skippedCount} ${t.backupMergedSkipped}`
            : `${importedCount} ${t.backupMergedAdded}`;
        Alert.alert(t.backupRestoreDoneTitle, msg);
      }
    } catch {
      Alert.alert(t.backupErrorTitle, t.backupInvalidMsg);
    } finally {
      setBackupBusy(false);
    }
  };

  const handlePickImportFile = async () => {
    if (backupBusy) return;
    setBackupBusy(true);
    try {
      const picked = await pickAndParseBackup();
      setBackupBusy(false);
      setBackupModalMode(null);
      if (picked.status === 'canceled') return;
      if (picked.status === 'invalid') {
        Alert.alert(t.backupInvalidTitle, t.backupInvalidMsg);
        return;
      }

      Alert.alert(
        t.backupRestoreTitle,
        `${picked.zikirler.length} ${t.backupFoundSuffix}`,
        [
          { text: t.cancelBtn, style: 'cancel' },
          {
            text: t.backupMergeBtn,
            onPress: () => {
              runRestore(picked.zikirler, picked.settings, 'merge');
            },
          },
          {
            text: t.backupReplaceBtn,
            style: 'destructive',
            onPress: () => {
              runRestore(picked.zikirler, picked.settings, 'replace');
            },
          },
        ]
      );
    } catch {
      setBackupBusy(false);
      setBackupModalMode(null);
      Alert.alert(t.backupInvalidTitle, t.backupInvalidMsg);
    }
  };

  const accentColor = isNightMode ? currentTheme.nightLcdText : currentTheme.outerBorder;

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${t.shareMessage}\n\nhttps://github.com/enesfiral9/ZikirmatikTesbihApp`,
        title: t.menuTitle,
      });
    } catch (_) {}
  };

  const openStorePage = async (forReview = false): Promise<boolean> => {
    if (Platform.OS === 'ios') {
      if (!IOS_APP_STORE_ID) return false;
      const suffix = forReview ? '?action=write-review' : '';
      const nativeUrl = `itms-apps://itunes.apple.com/app/id${IOS_APP_STORE_ID}${suffix}`;
      const webUrl = `https://apps.apple.com/app/id${IOS_APP_STORE_ID}${suffix}`;
      try {
        await Linking.openURL(nativeUrl);
        return true;
      } catch {
        try {
          await Linking.openURL(webUrl);
          return true;
        } catch {
          return false;
        }
      }
    }

    const webFallback = forReview ? PLAY_STORE_REVIEW_WEB_URL : PLAY_STORE_WEB_URL;
    try {
      await Linking.openURL(PLAY_STORE_APP_URL);
      return true;
    } catch {
      try {
        await Linking.openURL(webFallback);
        return true;
      } catch {
        return false;
      }
    }
  };

  const handleRateApp = async () => {
    const opened = await openStorePage(true);
    if (!opened) {
      Alert.alert(
        t.rateApp,
        language === 'tr'
          ? 'Uygulamamızı değerlendirdiğiniz için teşekkür ederiz!'
          : 'Thank you for rating our app!',
      );
    }
  };

  const handleCheckUpdate = async () => {
    if (checkingUpdate) return;

    if (__DEV__ || !Updates.isEnabled) {
      await openStorePage(false);
      return;
    }

    setCheckingUpdate(true);
    try {
      const checkResult = await Updates.checkForUpdateAsync();
      if (checkResult.isAvailable || checkResult.isRollBackToEmbedded) {
        const fetchResult = await Updates.fetchUpdateAsync();
        if (fetchResult.isNew || fetchResult.isRollBackToEmbedded) {
          Alert.alert(t.updateReadyTitle, t.updateReadyMsg, [
            { text: t.laterBtn, style: 'cancel' },
            {
              text: t.restartNowBtn,
              onPress: () => {
                Updates.reloadAsync().catch(() => {});
              },
            },
          ]);
          return;
        }
      }

      Alert.alert(t.updateUpToDateTitle, t.updateUpToDateMsg, [
        { text: t.close, style: 'cancel' },
        {
          text: t.openStoreBtn,
          onPress: () => {
            openStorePage(false);
          },
        },
      ]);
    } catch {
      Alert.alert(t.updateErrorTitle, t.updateErrorMsg, [
        { text: t.close, style: 'cancel' },
        {
          text: t.openStoreBtn,
          onPress: () => {
            openStorePage(false);
          },
        },
      ]);
    } finally {
      setCheckingUpdate(false);
    }
  };

  const handleContact = () => {
    Linking.openURL('mailto:enesfiral@gmail.com?subject=Zikirmatik%20Feedback').catch(() => {
      Alert.alert(t.contactUs, 'enesfiral@gmail.com');
    });
  };

  const bgGradient = (
    isNightMode ? currentTheme.nightBgGradient : currentTheme.bgGradient
  ) as [string, string, string];

  return (
    <View style={{ flex: 1 }}>
      {/* Dynamic background gradient */}
      <LinearGradient
        colors={bgGradient}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      <SafeAreaView style={{ flex: 1 }}>
        {/* ── Header ── */}
        <View style={sStyles.header}>
          <TouchableOpacity
            style={[sStyles.backBtn, { borderColor: accentColor + '55' }]}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color={accentColor} />
          </TouchableOpacity>

          <View style={sStyles.headerTitleGroup}>
            <Text style={[sStyles.headerTitle, { color: '#FFF' }]}>
              {t.settings}
            </Text>
            <Text style={[sStyles.headerSubtitle, { color: accentColor }]}>
              {t.menuTitle}
            </Text>
          </View>

          {/* Decorative icon */}
          <View style={[sStyles.headerDecor, { backgroundColor: accentColor + '22' }]}>
            <Ionicons name="settings-outline" size={22} color={accentColor} />
          </View>
        </View>

        <ScrollView
          contentContainerStyle={sStyles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* ── Language ── */}
          <View style={sStyles.card}>
            <SectionHeader icon="language-outline" title={t.language} color={accentColor} />
            <View style={sStyles.langRow}>
              {(['tr', 'en'] as Language[]).map((lang) => {
                const isActive = language === lang;
                const flag = lang === 'tr' ? '🇹🇷' : '🇬🇧';
                const label = lang === 'tr' ? 'Türkçe' : 'English';
                return (
                  <TouchableOpacity
                    key={lang}
                    style={[
                      sStyles.langBtn,
                      isActive && { backgroundColor: accentColor, borderColor: accentColor },
                    ]}
                    onPress={() => setLanguage(lang)}
                    activeOpacity={0.75}
                  >
                    <Text style={sStyles.langFlag}>{flag}</Text>
                    <Text style={[sStyles.langLabel, isActive && { color: '#111', fontWeight: '700' }]}>
                      {label}
                    </Text>
                    {isActive && (
                      <Ionicons name="checkmark-circle" size={16} color="#111" style={{ marginLeft: 4 }} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* ── Interaction ── */}
          <View style={sStyles.card}>
            <SectionHeader icon="hand-left-outline" title={t.interaction} color={accentColor} />

            <RowItem
              icon="hand-left-outline"
              iconColor={accentColor}
              label={t.fullScreenTouch}
              sublabel={t.fullScreenTouchDesc}
              showDivider
              right={
                <Switch
                  value={fullScreenTouch}
                  onValueChange={(val) => {
                    setFullScreenTouch(val);
                    repo.setFullScreenTouchEnabled(db, val);
                  }}
                  trackColor={{ false: '#444', true: accentColor }}
                  thumbColor={fullScreenTouch ? '#FFF' : '#888'}
                />
              }
            />

            <RowItem
              icon="volume-medium-outline"
              iconColor={accentColor}
              label={t.volumeKeyCount}
              sublabel={t.volumeKeyCountDesc}
              showDivider
              right={
                <Switch
                  value={volumeKeyEnabled}
                  onValueChange={(val) => {
                    setVolumeKeyEnabled(val);
                    repo.setVolumeKeyEnabled(db, val);
                  }}
                  trackColor={{ false: '#444', true: accentColor }}
                  thumbColor={volumeKeyEnabled ? '#FFF' : '#888'}
                />
              }
            />

            {/* Tek Mod: Güçlü Titreşim Aç/Kapat */}
            <View style={sStyles.row}>
              <View style={[sStyles.rowIconWrap, { backgroundColor: accentColor + '1A' }]}>
                <MaterialCommunityIcons name="vibrate" size={20} color={accentColor} />
              </View>
              <View style={sStyles.rowContent}>
                <Text style={sStyles.rowLabel}>{t.hapticFeedback}</Text>
                <Text style={sStyles.rowSublabel}>{t.hapticFeedbackDesc}</Text>
              </View>
              <Switch
                value={hapticsEnabled}
                onValueChange={handleToggleHaptics}
                trackColor={{ false: '#444', true: accentColor }}
                thumbColor={hapticsEnabled ? '#FFF' : '#888'}
              />
            </View>
          </View>

          {/* ── Data Backup (Export / Import) ── */}
          <View style={sStyles.card}>
            <SectionHeader
              icon="cloud-outline"
              title={t.dataBackup}
              color={accentColor}
            />

            <RowItem
              icon="cloud-upload-outline"
              iconColor={accentColor}
              label={t.exportBackup}
              sublabel={t.exportBackupDesc}
              onPress={backupBusy ? undefined : handleOpenExportModal}
              right={backupBusy ? <ActivityIndicator size="small" color={accentColor} /> : undefined}
              showDivider
            />

            <RowItem
              icon="cloud-download-outline"
              iconColor="#64D2FF"
              label={t.importBackup}
              sublabel={t.importBackupDesc}
              onPress={backupBusy ? undefined : handleOpenImportModal}
              right={backupBusy ? <ActivityIndicator size="small" color={accentColor} /> : undefined}
              showDivider={false}
            />
          </View>

          {/* ── About & Support ── */}
          <View style={sStyles.card}>
            <SectionHeader
              icon="information-circle-outline"
              title={t.aboutSupport}
              color={accentColor}
            />

            <RowItem
              icon="share-social-outline"
              iconColor="#34C759"
              label={t.shareApp}
              sublabel={t.recommendFriends}
              onPress={handleShare}
              showDivider
            />

            <RowItem
              icon="star-outline"
              iconColor="#FF9F0A"
              label={t.rateApp}
              sublabel={t.rateOnStore}
              onPress={handleRateApp}
              showDivider
            />

            <RowItem
              icon="arrow-up-circle-outline"
              iconColor="#5AC8FA"
              label={t.updateApp}
              sublabel={checkingUpdate ? t.updateCheckingDesc : t.updateAppDesc}
              onPress={checkingUpdate ? undefined : handleCheckUpdate}
              right={checkingUpdate ? <ActivityIndicator size="small" color={accentColor} /> : undefined}
              showDivider
            />

            <RowItem
              icon="mail-outline"
              iconColor="#007AFF"
              label={t.contactUs}
              sublabel="enesfiral@gmail.com"
              onPress={handleContact}
              showDivider
            />

            <RowItem
              icon="shield-checkmark-outline"
              iconColor="#8E8E93"
              label={t.privacyPolicy}
              sublabel={t.dataPrivacy}
              onPress={() => navigation.navigate('PrivacyPolicy')}
              showDivider={false}
            />
          </View>
        </ScrollView>
      </SafeAreaView>

      <BackupModal
        mode={backupModalMode}
        accentColor={accentColor}
        busy={backupBusy}
        onSaveToDevice={handleSaveToDevice}
        onShare={handleShareBackup}
        onPickFile={handlePickImportFile}
        onClose={handleCloseBackupModal}
      />
    </View>
  );
};


// ─── Styles ──────────────────────────────────────────────────────────────────

const sStyles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  headerTitleGroup: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 1,
    opacity: 0.85,
  },
  headerDecor: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
    gap: 14,
  },

  // ── Card ──
  card: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
    paddingVertical: 4,
  },

  // ── Section Header ──
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
  },
  sectionIconWrap: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.5)',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },

  // ── Language ──
  langRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  langBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.15)',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  langFlag: {
    fontSize: 18,
  },
  langLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#DDD',
  },

  // ── Row Item ──
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12,
  },
  rowIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowContent: {
    flex: 1,
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFF',
  },
  rowSublabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.45)',
    marginTop: 2,
  },
  rowDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.07)',
    marginLeft: 62,
  },

  // ── App Info ──
  appInfoCard: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  appIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginBottom: 14,
  },
  appName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: -0.2,
  },
  appVersion: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.45)',
    marginTop: 4,
  },
  appAuthor: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.3)',
    marginTop: 2,
    marginBottom: 16,
  },
  appTagRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  appTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  appTagText: {
    fontSize: 11,
    fontWeight: '600',
  },
});

export default SettingsScreen;
