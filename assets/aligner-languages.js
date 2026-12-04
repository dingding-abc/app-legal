/* AlignerDiary document chrome. Build-time only; no browser dependency. */
const legacy = require('./i18n.js').messages;
const supported = Object.freeze(['ar', 'de', 'en', 'es', 'fr', 'it', 'ja', 'ko', 'pt', 'zh-Hans', 'zh-Hant']);
const labels = Object.freeze({ ar: 'العربية', de: 'Deutsch', en: 'English', es: 'Español', fr: 'Français', it: 'Italiano', ja: '日本語', ko: '한국어', pt: 'Português', 'zh-Hans': '简体中文', 'zh-Hant': '繁體中文' });
// Each row supplies localized chrome, never legal/support body copy or store names.
const rows = {
  ar: ['الخصوصية والدعم', 'سياسة الخصوصية', 'شروط الاستخدام', 'الدعم', 'انتقل إلى المحتوى', 'اللغة', 'مستندات AlignerDiary', 'الخصوصية', 'الشروط', 'الدعم', 'جميع التطبيقات', 'الصفحة الرئيسية', 'آخر تحديث: {date}', '© 2026 مطوّر مستقل. جميع الحقوق محفوظة.'],
  de: ['App-Rechtliches & Support', 'Datenschutzerklärung', 'Nutzungsbedingungen', 'Support', 'Zum Inhalt', 'Sprache', 'AlignerDiary-Dokumente', 'Datenschutz', 'Bedingungen', 'Support', 'Alle Apps', 'Startseite', 'Zuletzt aktualisiert: {date}', '© 2026 Unabhängiger Entwickler. Alle Rechte vorbehalten.'],
  es: ['Información legal y soporte', 'Política de privacidad', 'Condiciones de uso', 'Soporte', 'Ir al contenido', 'Idioma', 'Documentos de AlignerDiary', 'Privacidad', 'Condiciones', 'Soporte', 'Todas las apps', 'Inicio', 'Última actualización: {date}', '© 2026 Desarrollador independiente. Todos los derechos reservados.'],
  fr: ['Informations légales et assistance', 'Politique de confidentialité', 'Conditions d’utilisation', 'Assistance', 'Aller au contenu', 'Langue', 'Documents AlignerDiary', 'Confidentialité', 'Conditions', 'Assistance', 'Toutes les apps', 'Accueil', 'Dernière mise à jour : {date}', '© 2026 Développeur indépendant. Tous droits réservés.'],
  it: ['Informazioni legali e assistenza', 'Informativa sulla privacy', 'Condizioni d’uso', 'Assistenza', 'Vai al contenuto', 'Lingua', 'Documenti di AlignerDiary', 'Privacy', 'Condizioni', 'Assistenza', 'Tutte le app', 'Home', 'Ultimo aggiornamento: {date}', '© 2026 Sviluppatore indipendente. Tutti i diritti riservati.'],
  ko: ['앱 법적 정보 및 지원', '개인정보 처리방침', '이용약관', '지원', '본문으로 이동', '언어', 'AlignerDiary 문서', '개인정보', '이용약관', '지원', '모든 앱', '홈', '최종 업데이트: {date}', '© 2026 독립 개발자. 모든 권리 보유.'],
  pt: ['Informações legais e suporte', 'Política de privacidade', 'Termos de uso', 'Suporte', 'Ir para o conteúdo', 'Idioma', 'Documentos do AlignerDiary', 'Privacidade', 'Termos', 'Suporte', 'Todos os apps', 'Início', 'Última atualização: {date}', '© 2026 Desenvolvedor independente. Todos os direitos reservados.'],
  'zh-Hant': ['應用程式法律與支援', '隱私權政策', '使用條款', '支援', '跳至正文', '語言', 'AlignerDiary 文件', '隱私權', '條款', '支援', '所有應用程式', '首頁', '最後更新：{date}', '© 2026 獨立開發者。保留所有權利。'],
};
const changelogChrome = Object.freeze({
  ar: ['سجل التحديثات', 'التحديثات', 'الأحدث', 'سجل التحديثات المنشورة على App Store، مطابق لما يظهر في قسم «ما الجديد» بالمتجر.', 'هل لديك استفسار حول أحد التحديثات؟ تواصل عبر {{EMAIL}}.'],
  de: ['Versionsverlauf', 'Updates', 'Aktuell', 'Offizieller Versionsverlauf aus dem App Store – identisch mit „Neue Funktionen“ im Store.', 'Fragen zu einem Update? Schreib an {{EMAIL}}.'],
  en: ['Release Notes', 'Updates', 'Latest', 'Official App Store release history, matching What’s New on the App Store.', 'Questions about a release? Contact {{EMAIL}}.'],
  es: ['Novedades', 'Novedades', 'Actual', 'Historial de versiones publicadas en el App Store, igual que en «Novedades» de la tienda.', '¿Tienes dudas sobre una versión? Escribe a {{EMAIL}}.'],
  fr: ['Nouveautés', 'Nouveautés', 'Actuelle', 'Historique des versions publiées sur l’App Store, identique à la rubrique « Nouveautés ».', 'Une question sur une mise à jour ? Écrivez à {{EMAIL}}.'],
  it: ['Novità', 'Novità', 'Attuale', 'Cronologia delle versioni pubblicate su App Store, uguale alla sezione «Novità» dello store.', 'Domande su un aggiornamento? Scrivi a {{EMAIL}}.'],
  ja: ['更新履歴', '更新履歴', '最新', 'App Store で公開したバージョンの更新履歴です。ストアの「新機能」と同じ内容を掲載しています。', 'アップデートに関するお問い合わせは {{EMAIL}} までご連絡ください。'],
  ko: ['업데이트 내역', '업데이트', '최신', 'App Store에 정식 출시된 버전의 업데이트 내역입니다. 스토어의 ‘새로운 기능’과 동일합니다.', '업데이트 관련 문의는 {{EMAIL}} 로 연락해 주세요.'],
  pt: ['Novidades', 'Novidades', 'Atual', 'Histórico de versões publicadas na App Store, igual à seção “Novidades” da loja.', 'Dúvidas sobre alguma atualização? Escreva para {{EMAIL}}.'],
  'zh-Hans': ['更新履历', '更新履历', '当前版本', '这里记录 App Store 正式上线版本的更新内容，与商店页「本次更新」保持一致。', '如有版本更新相关问题，请联系 {{EMAIL}}。'],
  'zh-Hant': ['更新紀錄', '更新紀錄', '目前版本', '這裡記錄 App Store 正式上架版本的更新內容，與商店頁「新功能」保持一致。', '如有版本更新相關問題，請聯絡 {{EMAIL}}。'],
});
const messages = {};
for (const [locale, row] of Object.entries(rows)) {
  const [title, privacy, terms, support, skip, languageLabel, navDocs, privacyShort, termsShort, supportShort, allApps, brandHome, lastUpdated, footer] = row;
  const [changelogTitle, changelogShort, latestRelease, changelogIntro, changelogContact] = changelogChrome[locale];
  messages[locale] = {
    title,
    page: { privacy: [privacy, `${privacy} · AlignerDiary`], terms: [terms, `${terms} · AlignerDiary`], support: [support, `${support} · AlignerDiary`], changelog: [changelogTitle, `${changelogTitle} · AlignerDiary`] },
    ui: { skip, brandHome, languageLabel, navDocs, privacyShort, termsShort, supportShort, changelogShort, latestRelease, changelogIntro, changelogContact, allApps, lastUpdated, footer },
  };
}
for (const locale of ['en', 'zh-Hans', 'ja']) {
  const lastUpdated = { en: 'Last updated: {date}', 'zh-Hans': '最后更新：{date}', ja: '最終更新日：{date}' }[locale];
  const [changelogTitle, changelogShort, latestRelease, changelogIntro, changelogContact] = changelogChrome[locale];
  messages[locale] = {
    ...legacy[locale],
    page: { ...legacy[locale].page, changelog: [changelogTitle, `${changelogTitle} · AlignerDiary`] },
    ui: { ...legacy[locale].ui, lastUpdated, changelogShort, latestRelease, changelogIntro, changelogContact },
  };
}
module.exports = Object.freeze({ supported, labels, messages: Object.freeze(messages) });
