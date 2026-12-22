import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../../contexts/LanguageContext';

export type BackupModalMode = 'export' | 'import' | null;

interface Props {
  mode: BackupModalMode;
  accentColor: string;
  busy: boolean;
  onSaveToDevice: () => void;
  onShare: () => void;
  onPickFile: () => void;
  onClose: () => void;
}

const BackupModal: React.FC<Props> = React.memo(({
  mode,
  accentColor,
  busy,
  onSaveToDevice,
  onShare,
  onPickFile,
  onClose,
}) => {
  const { t } = useLanguage();

  if (!mode) return null;

  const isExport = mode === 'export';
  const iconColor = isExport ? accentColor : '#64D2FF';
  const iconName = isExport ? 'cloud-upload-outline' : 'cloud-download-outline';

  return (
    <Modal
      visible={mode !== null}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={busy ? undefined : onClose}
    >
      <Pressable style={styles.overlay} onPress={busy ? undefined : onClose}>
        <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
          <View
            style={[
              styles.iconWrap,
              { backgroundColor: iconColor + '22', borderColor: iconColor + '55' },
            ]}
          >
            <Ionicons name={iconName} size={28} color={iconColor} />
          </View>

          <Text style={styles.title}>
            {isExport ? t.backupExportModalTitle : t.backupImportModalTitle}
          </Text>
          <Text style={styles.desc}>
            {isExport ? t.backupExportModalDesc : t.backupImportModalDesc}
          </Text>

          {busy ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="small" color={iconColor} />
            </View>
          ) : isExport ? (
            <View style={styles.stackActions}>
              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: accentColor }]}
                onPress={onSaveToDevice}
                activeOpacity={0.8}
              >
                <Ionicons name="folder-outline" size={19} color="#0D1F0E" />
                <Text style={styles.primaryText}>{t.backupSaveDeviceBtn}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={onShare}
                activeOpacity={0.8}
              >
                <Ionicons name="share-social-outline" size={19} color="#FFFFFF" />
                <Text style={styles.secondaryText}>{t.backupShareBtn}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.cancelLink} onPress={onClose} activeOpacity={0.7}>
                <Text style={styles.cancelText}>{t.resetConfirmCancel}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.stackActions}>
              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: '#64D2FF' }]}
                onPress={onPickFile}
                activeOpacity={0.8}
              >
                <Ionicons name="document-outline" size={19} color="#081C26" />
                <Text style={styles.primaryText}>{t.backupSelectFileBtn}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.cancelLink} onPress={onClose} activeOpacity={0.7}>
                <Text style={styles.cancelText}>{t.resetConfirmCancel}</Text>
              </TouchableOpacity>
            </View>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
});

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.68)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 344,
    backgroundColor: '#181A1B',
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 16,
  },
  iconWrap: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 10,
  },
  desc: {
    fontSize: 13.5,
    color: 'rgba(255,255,255,0.78)',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 18,
  },
  loadingWrap: {
    paddingVertical: 18,
  },
  stackActions: {
    width: '100%',
    gap: 10,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  primaryText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#0D1F0E',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  secondaryText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cancelLink: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
  },
});

export default BackupModal;

