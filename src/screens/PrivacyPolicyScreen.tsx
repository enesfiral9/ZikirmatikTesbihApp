import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

import { RootStackParamList } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'PrivacyPolicy'>;
  route: RouteProp<RootStackParamList, 'PrivacyPolicy'>;
};

const SECTIONS_TR = [
  {
    title: '1. Toplanan ve Yerel Olarak Saklanan Veriler',
    icon: 'phone-portrait-outline' as const,
    color: '#34C759',
    text: 'Uygulama; zikir sayacı, kayıtlı zikirler, hedefler ve uygulama tercihleri gibi kullanım verilerini cihazınızda yerel olarak saklayabilir. Bu veriler, uygulamanın temel özelliklerini sunmak amacıyla kullanılır ve geliştiriciye ait bir sunucuya gönderilmez.\n\nUygulamayı kaldırmanız veya uygulama verilerini temizlemeniz hâlinde yerel olarak saklanan bilgiler silinebilir.',
  },
  {
    title: '2. Google AdMob ve Reklamlar',
    icon: 'megaphone-outline' as const,
    color: '#FF9F0A',
    text: 'Zikirmatik Tesbih, reklam göstermek için Google AdMob hizmetini kullanabilir. Google ve reklam iş ortakları; reklam sunma, reklam performansını ölçme, sahtekârlığı önleme ve uygun olduğu durumlarda reklamları kişiselleştirme amacıyla reklam kimliği, cihaz bilgileri, yaklaşık konum, IP adresi ve uygulamayla etkileşim gibi verileri işleyebilir.\n\nBu işlemler Google\'ın kendi gizlilik kurallarına tabidir. Reklam tercihlerinizi cihazınızın gizlilik veya reklam ayarlarından yönetebilirsiniz.',
  },
  {
    title: '3. Verilerin Kullanımı ve Paylaşımı',
    icon: 'people-outline' as const,
    color: '#007AFF',
    text: 'Geliştirici, uygulamada yerel olarak tutulan zikir kayıtlarını üçüncü taraflara satmaz, kiralamaz veya pazarlama amacıyla paylaşmaz. Bununla birlikte AdMob gibi üçüncü taraf hizmet sağlayıcılar, kendi hizmetlerini sunabilmek için yukarıda açıklanan teknik verileri kendi politikaları doğrultusunda işleyebilir.\n\nBilgiler yalnızca yasal bir yükümlülüğün yerine getirilmesi, kullanıcıların güvenliğinin korunması veya yasal hakların savunulması için gerekli olması hâlinde yetkili mercilerle paylaşılabilir.',
  },
  {
    title: '4. Çocukların Gizliliği',
    icon: 'happy-outline' as const,
    color: '#64D2FF',
    text: 'Uygulama bilerek çocuklardan kişisel bilgi talep etmez. Bir çocuğa ait kişisel bilginin yanlışlıkla toplandığını düşünüyorsanız, bilginin incelenip gerekli işlemlerin yapılabilmesi için aşağıdaki iletişim adresinden bize ulaşabilirsiniz.',
  },
  {
    title: '5. Veri Güvenliği',
    icon: 'shield-outline' as const,
    color: '#30D158',
    text: 'Kullanıcı bilgilerinin korunmasına önem verilir ve makul teknik önlemler uygulanır. Bununla birlikte hiçbir elektronik saklama veya aktarım yönteminin tamamen güvenli olduğu garanti edilemez. Cihaz güvenliğiniz ve yedekleme tercihleriniz de yerel verilerinizin korunmasında önem taşır.',
  },
  {
    title: '6. Gizlilik Politikasındaki Değişiklikler',
    icon: 'refresh-outline' as const,
    color: '#BF5AF2',
    text: 'Bu politika; uygulamadaki, kullanılan hizmetlerdeki veya yasal gerekliliklerdeki değişikliklere göre güncellenebilir. Yeni metin bu sayfada yayımlanır ve "Son güncelleme" tarihi değiştirilir. Politikayı belirli aralıklarla gözden geçirmeniz önerilir.',
  },
  {
    title: '7. İletişim',
    icon: 'mail-outline' as const,
    color: '#FF6B6B',
    text: 'Bu Gizlilik Politikasıyla ilgili soru, talep veya geri bildirimleriniz için:\n\nGeliştirici: Enes Firal\nE-posta: enesfiral@gmail.com',
  },
];

const SECTIONS_EN = [
  {
    title: '1. Data Collected & Stored Locally',
    icon: 'phone-portrait-outline' as const,
    color: '#34C759',
    text: 'The app may store usage data such as dhikr counter, saved dhikrs, goals, and app preferences locally on your device. This data is used solely to provide the app\'s core features and is not sent to any developer-owned server.\n\nIf you uninstall the app or clear its data, locally stored information may be deleted.',
  },
  {
    title: '2. Google AdMob & Advertising',
    icon: 'megaphone-outline' as const,
    color: '#FF9F0A',
    text: 'Zikirmatik Tasbih may use Google AdMob to display advertisements. Google and its advertising partners may process data such as advertising ID, device information, approximate location, IP address, and app interactions to serve ads, measure ad performance, prevent fraud, and personalize ads where applicable.\n\nThese processes are subject to Google\'s own privacy policies. You can manage your ad preferences through your device\'s privacy or ad settings.',
  },
  {
    title: '3. Data Use & Sharing',
    icon: 'people-outline' as const,
    color: '#007AFF',
    text: 'The developer does not sell, rent, or share dhikr records stored locally in the app with third parties for marketing purposes. However, third-party service providers such as AdMob may process the technical data described above in accordance with their own policies.\n\nInformation may be shared with authorities only when required by law, to protect user safety, or to defend legal rights.',
  },
  {
    title: '4. Children\'s Privacy',
    icon: 'happy-outline' as const,
    color: '#64D2FF',
    text: 'The app does not knowingly collect personal information from children. If you believe a child\'s personal information has been collected inadvertently, please contact us at the address below so we can review and take appropriate action.',
  },
  {
    title: '5. Data Security',
    icon: 'shield-outline' as const,
    color: '#30D158',
    text: 'We take the protection of user information seriously and apply reasonable technical measures. However, no method of electronic storage or transmission can be guaranteed to be completely secure. Your device security and backup preferences also play an important role in protecting your local data.',
  },
  {
    title: '6. Changes to This Policy',
    icon: 'refresh-outline' as const,
    color: '#BF5AF2',
    text: 'This policy may be updated in response to changes in the app, the services used, or legal requirements. The updated text will be published on this page and the "Last updated" date will be revised. We recommend reviewing this policy periodically.',
  },
  {
    title: '7. Contact',
    icon: 'mail-outline' as const,
    color: '#FF6B6B',
    text: 'For questions, requests, or feedback regarding this Privacy Policy:\n\nDeveloper: Enes Firal\nEmail: enesfiral@gmail.com',
  },
];

const PrivacyPolicyScreen: React.FC<Props> = ({ navigation }) => {
  const { language, t } = useLanguage();
  const sections = language === 'tr' ? SECTIONS_TR : SECTIONS_EN;

  // Sabit yeşil gradient (Settings ekranı gibi temaya bağlı değil)
  const bgGradient: [string, string, string] = ['#0A1F0F', '#0D2E18', '#0A1A0C'];
  const accentColor = '#22C55E';

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient
        colors={bgGradient}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      <SafeAreaView style={{ flex: 1 }}>
        {/* ── Header ── */}
        <View style={ppStyles.header}>
          <TouchableOpacity
            style={[ppStyles.backBtn, { borderColor: accentColor + '55' }]}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color={accentColor} />
          </TouchableOpacity>

          <View style={ppStyles.headerTitleGroup}>
            <Text style={ppStyles.headerTitle}>{t.privacyTitle}</Text>
            <Text style={[ppStyles.headerSubtitle, { color: accentColor }]}>
              {t.privacyLastUpdated}
            </Text>
          </View>

          <View style={[ppStyles.headerDecor, { backgroundColor: accentColor + '22' }]}>
            <Ionicons name="shield-checkmark-outline" size={22} color={accentColor} />
          </View>
        </View>

        <ScrollView
          contentContainerStyle={ppStyles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* ── Intro Badge ── */}
          <View style={ppStyles.introBadge}>
            <Ionicons name="lock-closed-outline" size={18} color={accentColor} />
            <Text style={ppStyles.introBadgeText}>
              {language === 'tr'
                ? 'Bu uygulama kişisel verilerinizi toplamaz veya paylaşmaz.'
                : 'This app does not collect or share your personal data.'}
            </Text>
          </View>

          {/* ── Sections ── */}
          {sections.map((section, index) => (
            <View key={index} style={ppStyles.sectionCard}>
              {/* Section Header */}
              <View style={ppStyles.sectionHeader}>
                <View style={[ppStyles.sectionIconWrap, { backgroundColor: section.color + '22' }]}>
                  <Ionicons name={section.icon} size={18} color={section.color} />
                </View>
                <Text style={[ppStyles.sectionTitle, { color: section.color }]}>
                  {section.title}
                </Text>
              </View>
              {/* Divider */}
              <View style={[ppStyles.sectionDivider, { backgroundColor: section.color + '33' }]} />
              {/* Content */}
              <Text style={ppStyles.sectionText}>{section.text}</Text>
            </View>
          ))}

          {/* ── Footer ── */}
          <View style={ppStyles.footer}>
            <Ionicons name="leaf-outline" size={14} color="rgba(255,255,255,0.25)" />
            <Text style={ppStyles.footerText}>Zikirmatik & Tesbih</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

// ─── Styles ─────────────────────────────────────────────────────────────────

const ppStyles = StyleSheet.create({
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
    color: '#FFF',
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
    gap: 12,
  },

  // ── Intro Badge ──
  introBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(34,197,94,0.12)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.25)',
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 4,
  },
  introBadgeText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.75)',
    lineHeight: 18,
  },

  // ── Section Card ──
  sectionCard: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
    overflow: 'hidden',
    paddingBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  sectionIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
    letterSpacing: 0.1,
  },
  sectionDivider: {
    height: 1,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  sectionText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.72)',
    lineHeight: 22,
    paddingHorizontal: 16,
  },

  // ── Footer ──
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 8,
    paddingVertical: 4,
  },
  footerText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.25)',
    fontWeight: '500',
  },
});

export default PrivacyPolicyScreen;
