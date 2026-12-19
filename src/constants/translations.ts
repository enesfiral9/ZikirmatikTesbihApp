export type Language = 'tr' | 'en';

export const translations = {
  tr: {
    menuTitle: 'Zikirmatik & Tesbih',
    menuSubtitle: 'Ayarlar ve Seçenekler',
    language: 'Dil Desteği',
    fullScreenTouch: 'Tam Ekran Dokunma',
    fullScreenTouchDesc: 'Ekranda herhangi bir yere dokunarak sayın',
    volumeKeyCount: 'Ses Tuşlarıyla Say',
    volumeKeyCountDesc: 'Ses açma/kapama tuşlarına basarak zikir çekin',
    pocketModeTitle: 'Cep Modu Aktif',
    pocketModeDesc: 'Ses açma / kapama tuşlarıyla zikir çekebilirsiniz',
    pocketModeUnlockHint: 'Çıkmak için ekrana basılı tutun',
    pocketModeUnlocking: 'Açılıyor...',
    miniScreenBtn: 'Küçük Ekran',
    overlayPermTitle: 'Küçük Ekran İzni',
    overlayPermDesc: 'Kur\'an, PDF veya başka bir uygulama okurken ekranın köşesinde mini Zikirmatik penceresini gösterebilmek için "Diğer uygulamaların üzerinde göster" iznini açmanız gerekir.\n\nBu izin yalnızca siz Küçük Ekran butonuna bastığınızda kullanılır.',
    overlayPermAllow: 'Ayarları Aç',
    shareApp: 'Uygulamayı Paylaş',
    shareMessage: 'Zikirlerinizi ve dualarınızı kolayca takip edebileceğiniz Zikirmatik & Tesbih uygulamasını indirin!',
    rateApp: 'Uygulamaya Puan Ver',
    contactUs: 'İletişim',
    privacyPolicy: 'Gizlilik Politikası',
    close: 'Kapat',
    activeLanguage: 'Türkçe',
    privacyTitle: 'Gizlilik Politikası',
    privacyLastUpdated: 'Son Güncelleme: 2026',
    privacyContent: `Zikirmatik & Tesbih Uygulaması Gizlilik Politikası

1. Veri Gizliliği ve Toplama:
Zikirmatik & Tesbih uygulaması, kullanıcılarının kişisel verilerini gizli tutmayı taahhüt eder. Uygulamamız hiçbir kişisel veriyi, kimlik bilgisini veya konum verisini sunuculara TOPLAMAZ ve işleme tabi tutmaz.

2. Verilerin Saklanması:
Çektiğiniz zikirler, hedefleriniz, sayacınız ve uygulama ayarlarınız tamamen cihazınızın yerel hafızasında (SQLite / LocalStorage) saklanır. Cihazınızı temizlediğinizde veya uygulamayı kaldırdığınızda bu veriler silinebilir.

3. Üçüncü Taraf Paylaşımı:
Verileriniz hiçbir şekilde üçüncü taraf kurum, kuruluş veya kişilerle paylaşılmaz, satılmaz veya aktarılmaz.

4. İletişim:
Gizlilik politikamız veya uygulamamız ile ilgili her türlü soru, görüş ve bildirimleriniz için bizimle iletişime geçebilirsiniz:
E-posta: enesfiral@gmail.com`,
    appTitle: 'AKILLI ZİKİRMATİK',
    saveBtn: 'KAYDET',
    addOnBtn: 'ÜZERİNE EKLE',
    myZikirBtn: 'ZİKİRLERİM',
    finishZikirBtn: 'ZİKİRİ BİTİR',
    resetConfirmTitle: 'Sıfırla',
    resetConfirmMsg: 'Sayacı sıfırlamak istiyor musunuz?',
    resetConfirmCancel: 'İptal',
    resetConfirmOk: 'Sıfırla',
    nowPraying: 'Şu Zikirdesiniz',
    myZikirTitle: 'Zikirlerim',
    otherApps: 'Diğer Uygulamalarımız',
    emptyList: 'Henüz kayıt yok',
    emptyListSub: 'Ana ekrandan KAYDET butonuna basarak zikir kaydedebilirsiniz.',
    interaction: 'Etkileşim',
    hapticFeedback: 'Güçlü Titreşim',
    hapticFeedbackDesc: 'Sayaç dokunuşunda güçlü titreşim verir',
    aboutSupport: 'Hakkında & Destek',
    settings: 'Ayarlar',
    recommendFriends: 'Arkadaşlarına öner',
    rateOnStore: 'Uygulama mağazasında değerlendir',
    dataPrivacy: 'Veri gizliliği ve kullanım şartları',
    targetReachedTitle: 'Hedefe Ulaştınız!',
    targetReachedSub: 'zikir tamamlandı',
    targetReachedBlessing: 'Allah kalplerinizi zikirle nurlandırsın.',
    continueBtn: 'DEVAM ET',
    saveModalTitleUpdate: 'Zikri Güncelle / Üzerine Ekle',
    saveModalTitleNew: 'Listeye Kaydet',
    countInfo: 'Sayım',
    quickSelect: 'Hızlı Seç',
    targetNumber: 'Hedef Sayı',
    customTarget: 'Özel',
    cancelBtn: 'VAZGEÇ',
    namePlaceholder: 'Lütfen bir isim belirleyin...',
    arabicPlaceholder: 'اسم عربي (isteğe bağlı)',
    customTargetPlaceholder: 'Hedef sayıyı girin...',
    addedOnToast: 'Üzerine Eklendi ✓',
    itemCountToast: 'adet',
    inProgressTag: 'Devam Ediliyor',
    deleteBtn: 'Sil',
  },
  en: {
    menuTitle: 'Dhikr & Tasbih',
    menuSubtitle: 'Settings & Options',
    language: 'Language',
    fullScreenTouch: 'Full Screen Touch',
    fullScreenTouchDesc: 'Tap anywhere on screen to count',
    volumeKeyCount: 'Count with Volume Keys',
    volumeKeyCountDesc: 'Press volume up/down buttons to count dhikr',
    pocketModeTitle: 'Pocket Mode Active',
    pocketModeDesc: 'Use volume up / down buttons to count dhikr',
    pocketModeUnlockHint: 'Press and hold screen to exit',
    pocketModeUnlocking: 'Unlocking...',
    miniScreenBtn: 'Mini Screen',
    overlayPermTitle: 'Floating Window Permission',
    overlayPermDesc: 'To show the mini Zikirmatik window while reading Quran, PDF, or using another app, please enable "Display over other apps" permission.\n\nThis permission is only used when you tap Mini Screen.',
    overlayPermAllow: 'Open Settings',
    shareApp: 'Share App',
    shareMessage: 'Download the Dhikr & Tasbih app to easily track your dhikr and prayers!',
    rateApp: 'Rate App',
    contactUs: 'Contact Us',
    privacyPolicy: 'Privacy Policy',
    close: 'Close',
    activeLanguage: 'English',
    privacyTitle: 'Privacy Policy',
    privacyLastUpdated: 'Last Updated: 2026',
    privacyContent: `Dhikr & Tasbih App Privacy Policy

1. Data Privacy & Collection:
The Dhikr & Tasbih app is committed to keeping user data private. Our app DOES NOT collect, transmit, or process any personal data, user identity, or location data on external servers.

2. Data Storage:
Your dhikr counts, goals, custom dhikrs, and app settings are stored strictly locally on your device (SQLite / Local Storage). Uninstalling the app may delete this local data.

3. Third-Party Sharing:
Your data is never shared, sold, or transferred to third-party entities, organizations, or individuals.

4. Contact:
For any questions, feedback, or inquiries regarding our privacy policy or app features, please contact us:
Email: enesfiral@gmail.com`,
    appTitle: 'SMART DHIKR COUNTER',
    saveBtn: 'SAVE',
    addOnBtn: 'ADD ON',
    myZikirBtn: 'MY DHIKR',
    finishZikirBtn: 'FINISH DHIKR',
    resetConfirmTitle: 'Reset',
    resetConfirmMsg: 'Do you want to reset the counter?',
    resetConfirmCancel: 'Cancel',
    resetConfirmOk: 'Reset',
    nowPraying: 'Currently Doing',
    myZikirTitle: 'My Dhikr',
    otherApps: 'Our Other Apps',
    emptyList: 'No records yet',
    emptyListSub: 'Press the SAVE button on the main screen to save a dhikr.',
    interaction: 'Interaction',
    hapticFeedback: 'Strong Vibration',
    hapticFeedbackDesc: 'Strong vibration on counter tap',
    aboutSupport: 'About & Support',
    settings: 'Settings',
    recommendFriends: 'Recommend to friends',
    rateOnStore: 'Rate on the app store',
    dataPrivacy: 'Data privacy & terms of use',
    targetReachedTitle: 'Target Reached!',
    targetReachedSub: 'dhikr completed',
    targetReachedBlessing: 'May Allah illuminate your heart with dhikr.',
    continueBtn: 'CONTINUE',
    saveModalTitleUpdate: 'Update Dhikr / Add On',
    saveModalTitleNew: 'Save to List',
    countInfo: 'Count',
    quickSelect: 'Quick Select',
    targetNumber: 'Target Number',
    customTarget: 'Custom',
    cancelBtn: 'CANCEL',
    namePlaceholder: 'Please enter a name...',
    arabicPlaceholder: 'اسم عربي (optional)',
    customTargetPlaceholder: 'Enter target number...',
    addedOnToast: 'Added On ✓',
    itemCountToast: 'count',
    inProgressTag: 'In Progress',
    deleteBtn: 'Delete',
  },
};

