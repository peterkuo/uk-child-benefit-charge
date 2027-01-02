'use strict';

const messages = {
  en: {
    appName: 'UK High Income Child Benefit Charge',
    appSub: '2026/27 · HMRC ITEPA 2003 ss.681B–681H',
    title: 'UK High Income Child Benefit Charge Calculator (2026/27)',
    lawBadge: '2026/27 Tax Year · £60k–£80k Taper · 53 Mondays',
    skipToMain: 'Skip to calculator',
    langLabel: 'Language',
    about: 'About',
    close: 'Close',
    offlineSave: 'Offline Copy',
    offlineTitle: 'Download standalone offline HTML (Ctrl+S)',
    printBtn: 'Print A4',
    copyBtn: 'Copy Summary',
    csvBtn: 'Export CSV',
    shareBtn: 'Share Link',
    resetBtn: 'Reset',
    copied: 'Summary copied',
    shared: 'Clean tool link copied (no personal numbers included)',
    csvDone: 'CSV exported',
    copyFailed: 'Copy failed — please copy manually',
    saveToggle: 'Save locally in this browser',
    clearSaved: 'Clear saved data',
    confirmClear: 'Confirm clear?',
    cancelBtn: 'Cancel',
    undoNotice: 'Inputs updated.',
    undoBtn: 'Undo',
    savedNotice: 'Saved locally on this device only.',
    conflictNotice: 'Another tab changed your saved data. Choose to reload the latest saved state or overwrite it with your current inputs.',
    reloadLatest: 'Reload latest',
    overwriteSaved: 'Overwrite saved',
    corruptNotice: 'Saved browser data was unreadable or incomplete. Auto-save is paused until you recover or clear it.',
    recoverDefaults: 'Reset & recover',
    invalidHash: 'The shared URL parameters were invalid and have been ignored.',
    presetHeading: 'Quick Scenarios (2026/27)',
    presetMidpoint: '2 kids · £70k (50%)',
    presetRescue: '£70k + £8k SIPP Rescue',
    presetBoundary: '£79.8k (99% s.681C)',
    presetHighAA: '£125k (AA Alert)',
    inputsHeading: 'Higher-Earner & Family Inputs',
    lblChildren: 'Qualifying Children',
    hintChildren: 'Eldest £27.05/wk, each additional £17.90/wk (SI 2026/232)',
    lblWeeks: 'Child Benefit Weeks (2026/27)',
    hintWeeks: 'Full 2026/27 year has 53 Mondays (6 Apr 2026 – 5 Apr 2027); 0 = opted out',
    lblGrossIncome: 'Higher Earner Taxable Income (£ / yr)',
    hintGrossIncome: 'Net income before personal allowance, after existing salary sacrifice, and including any ITA 2007 s.58 Step 4 add-backs (e.g. trade union/police reliefs)',
    lblSalarySac: 'Extra Salary Sacrifice / Net-Pay Pension (£ / yr)',
    hintSalarySac: 'Reduces Adjusted Net Income pound-for-pound (subject to NMW)',
    lblRasPension: 'Relief-at-Source Personal Pension — Net Paid (£ / yr)',
    hintRasPension: 'e.g. SIPP net cash paid; grossed up ×1.25 (20% UK basic rate)',
    lblGiftAid: 'Gift Aid Donations — Net Cash Paid (£ / yr)',
    hintGiftAid: 'Grossed up ×1.25 under ITA 2007 ss.58 & 998',
    resultsHeading: '2026/27 HICBC & Pension Rescue Results',
    kpiCharge: 'Annual HICBC Tax Charge',
    kpiNetKept: 'Net Child Benefit Kept',
    kpiAni: 'Adjusted Net Income (ANI)',
    kpiPct: 'Clawback Rate',
    breakdownHeading: 'Statutory Calculation Breakdown (ITEPA 2003 s.681C)',
    rowWeeklyCb: 'Weekly Child Benefit Rate',
    rowAnnualCb: 'Gross Annual Child Benefit',
    rowWholeCb: 'Statutory Whole-Pound Base (s.681C(3)(a))',
    rowAni: 'Adjusted Net Income (ITA 2007 s.58)',
    rowPct: 'Appropriate Percentage (1% per £200 over £60k)',
    rowCharge: 'HICBC Charge (floored to whole £1)',
    rowNetKept: 'Net Child Benefit Retained',
    rescueHeading: 'Pension Rescue to £60,000 ANI (Keep 100% Benefit)',
    rowSacNeeded: 'Salary Sacrifice / Net-Pay Pension Needed (Gross)',
    rowRasNeeded: 'Relief-at-Source (SIPP) Net Cash Needed (80%)',
    aaWarning: 'Warning: Gross pension needed exceeds the standard £60,000 UK Annual Allowance (ANI > £120,000). Check Tapered Annual Allowance, MPAA, relevant UK earnings, and 3-year carry-forward rules.',
    statusNoChildren: 'No qualifying children entered — £0 Child Benefit and £0 charge.',
    statusNoWeeks: '0 entitlement weeks (opted out of payments) — £0 charge. Claiming without payments still protects State Pension NI credits.',
    statusNoCharge: 'ANI is £60,000 or less — no High Income Child Benefit Charge applies. You keep 100% of your Child Benefit.',
    statusBelowStep: 'ANI is above £60,000 but under £60,200 — statutory floor yields 0% (£0 charge under ITEPA 2003 s.681C(3)).',
    statusPartial: 'Partial HICBC clawback applies (1% per full £200 above £60,000, floored to whole pounds).',
    statusFull: '100% HICBC rate applies (ANI ≥ £80,000). Because s.681C(3)(a) floors both base and charge to whole pounds, odd pence remain unclawed back.',
    sourcesHeading: 'Official 2026/27 Primary Sources & Caveats',
    caveatText: 'Assesses individual Adjusted Net Income of the higher-earning partner for 2026/27 (6 April 2026 – 5 April 2027). Excludes Child Benefit overpayments (pending Finance Bill 2026–27) and split-year partner changes. For informational planning only; confirm final liability via HMRC Self Assessment or PAYE.',
    errInvalidInput: 'Please enter a valid non-negative number within the allowed range.',
    aboutBody: 'Offline-first 2026/27 UK High Income Child Benefit Charge calculator using exact quarter-pence BigInt arithmetic and all three ITEPA 2003 s.681C(3) statutory floor roundings.',
    browserUpdates: 'Updates load automatically when online.',
    updates: 'Installed app can check for updates.',
    fixedVersion: 'Standalone offline snapshot (fixed version).',
    checkUpdate: 'Check update',
    checking: 'Checking…',
    latest: 'Up to date',
    updated: 'Updated — ready to reload',
    updateFailed: 'Update check failed',
    shareApp: "Share this app"
  },
  'zh-TW': {
    appName: '英國高收入兒童福利追回稅',
    appSub: '2026/27 · HMRC ITEPA 2003 ss.681B–681H',
    title: '英國高收入兒童福利追回稅試算 (HICBC 2026/27)',
    lawBadge: '2026/27 稅年 · £60k–£80k 退場 · 53 個星期一',
    skipToMain: '跳至試算表',
    langLabel: '語言',
    about: '關於',
    close: '關閉',
    offlineSave: '離線保存',
    offlineTitle: '下載單檔離線版 HTML (Ctrl+S)',
    printBtn: '列印 A4',
    copyBtn: '複製摘要',
    csvBtn: '匯出 CSV',
    shareBtn: '分享連結',
    resetBtn: '重設',
    copied: '已複製摘要',
    shared: '已複製乾淨工具網址（不含個人財務數字）',
    csvDone: '已匯出 CSV',
    copyFailed: '複製失敗，請手動複製',
    saveToggle: '在此瀏覽器本機保存輸入',
    clearSaved: '清除本機資料',
    confirmClear: '確認清除？',
    cancelBtn: '取消',
    undoNotice: '已更新輸入內容。',
    undoBtn: '復原',
    savedNotice: '僅存於本裝置瀏覽器，不會上傳伺服器。',
    conflictNotice: '另一個分頁已更新本機保存資料。請選擇重新載入最新資料，或以目前輸入覆蓋。',
    reloadLatest: '載入最新',
    overwriteSaved: '覆蓋保存',
    corruptNotice: '本機保存資料損毀或不完整，已暫停自動保存，請重設復原或清除。',
    recoverDefaults: '重設並復原',
    invalidHash: '分享網址參數無效，已自動忽略。',
    presetHeading: '快速情境（2026/27 稅年）',
    presetMidpoint: '2 孩 · £70k（50%）',
    presetRescue: '£70k + £8k 退休金全保',
    presetBoundary: '£79.8k（99% 法定捨去）',
    presetHighAA: '£125k（年金上限警示）',
    inputsHeading: '較高所得者與家庭輸入',
    lblChildren: '合資格子女數',
    hintChildren: '長子女 £27.05/週、其餘每名 £17.90/週（SI 2026/232）',
    lblWeeks: '本稅年請領週數（2026/27）',
    hintWeeks: '2026/27 完整年度含 53 個星期一（2026/4/6–2027/4/5）；0 = 全年停領',
    lblGrossIncome: '較高所得者應稅所得（£ / 年）',
    hintGrossIncome: '扣除個人免稅額前之淨應稅所得（已扣既有薪資犧牲，且須已加回適用之 ITA 2007 s.58 Step 4 工會／警察減免）',
    lblSalarySac: '額外薪資犧牲 / 稅前退休金（£ / 年）',
    hintSalarySac: '1:1 扣減調整後淨所得 ANI（不得低於法定最低工資）',
    lblRasPension: '稅源減免個人退休金 SIPP 實付淨額（£ / 年）',
    hintRasPension: '按英國 20% 基本稅率自動還原 ×1.25 總額',
    lblGiftAid: 'Gift Aid 慈善捐款實付淨額（£ / 年）',
    hintGiftAid: '依 ITA 2007 ss.58 & 998 自動還原 ×1.25',
    resultsHeading: '2026/27 HICBC 追回稅與退休金全保試算',
    kpiCharge: '年度 HICBC 應繳追回稅',
    kpiNetKept: '實際淨保留兒童福利金',
    kpiAni: '調整後淨所得 (ANI)',
    kpiPct: '追回比例',
    breakdownHeading: '法定計算明細（ITEPA 2003 s.681C）',
    rowWeeklyCb: '每週兒童福利金費率',
    rowAnnualCb: '年度兒童福利金總額',
    rowWholeCb: '法定整鎊計稅基準（s.681C(3)(a)）',
    rowAni: '調整後淨所得 ANI（ITA 2007 s.58）',
    rowPct: '適用追回比例（超 £60k 每 £200 加 1%）',
    rowCharge: 'HICBC 應繳稅額（無條件捨去至整鎊）',
    rowNetKept: '實際淨保留兒童福利金',
    rescueHeading: '反推自提退休金降回 £60,000（100% 保全福利）',
    rowSacNeeded: '所需薪資犧牲 / 稅前退休金（總額）',
    rowRasNeeded: '所需 SIPP 稅源減免實付淨現金（80%）',
    aaWarning: '提醒：所需總退休金提撥超過英國標準 £60,000 年度上限（ANI > £120,000），請留意 Tapered AA、MPAA、相關英國薪資上限與三年結轉額度。',
    statusNoChildren: '未輸入合資格子女——兒童福利金與追回稅均為 £0。',
    statusNoWeeks: '請領週數為 0（選擇停領款項）——無追回稅。即使停領仍建議登記申請以保留國民保險 NI 年資。',
    statusNoCharge: 'ANI 未超過 £60,000——免繳 HICBC 追回稅，完整保留 100% 兒童福利金。',
    statusBelowStep: 'ANI 介於 £60,000.01 至 £60,199.99——依 s.681C(3) 無條件捨去後追回比例為 0%，應繳 £0。',
    statusPartial: '適用部分追回（超 £60,000 每滿 £200 追回 1%，計稅基準與最終稅額均無條件捨去至整鎊）。',
    statusFull: '已達 100% 追回比例（ANI ≥ £80,000）。因 s.681C(3)(a) 均向下取整至整鎊，零頭便士仍會保留。',
    sourcesHeading: '2026/27 官方一次法源與適用邊界',
    caveatText: '依較高所得配偶個人調整後淨所得（ANI）試算 2026/27 稅年（2026/4/6–2027/4/5）。不含溢領追回特案（待 Finance Bill 2026–27 定案）與年中婚姻變動分攤；僅供規劃參考，實際稅額以 HMRC 申報為準。',
    errInvalidInput: '請輸入有效且在允許範圍內的非負數值。',
    aboutBody: '100% 離線運作之 2026/27 英國高收入兒童福利追回稅試算器，採用精確四分之一便士 BigInt 運算與 ITEPA 2003 s.681C(3) 三重法定向下取整。',
    browserUpdates: '連線時自動載入更新。',
    updates: '已安裝版本可手動檢查更新。',
    fixedVersion: '單檔離線快照（固定版本）。',
    checkUpdate: '檢查更新',
    checking: '檢查中…',
    latest: '已是最新版',
    updated: '已更新——可重新載入',
    updateFailed: '檢查更新失敗',
    shareApp: "分享這個 App"
  }
};


/* taione-brand-footer */
;(function(){
  var _b = {"en":{"author":"TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.","moreApps":"More apps by TaiOne ↗","feedback":"Report issue / suggestion / wish"},"zh-TW":{"author":"TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。","moreApps":"查看 TaiOne 的其他應用程式 ↗","feedback":"回報問題／建議／敲碗"},"zh-CN":{"author":"TaiOne，谐音“台湾”。希望你喜欢这些小工具，也因此多喜欢台湾一点。","moreApps":"查看 TaiOne 的其他应用 ↗","feedback":"反馈问题／建议／许愿"},"ja":{"author":"TaiOne は「台湾」と響きが似ています。この小さなツールを気に入って、台湾のことも少し好きになってくれたらうれしいです。","moreApps":"TaiOne の他のアプリを見る ↗","feedback":"不具合報告・ご提案・リクエスト"},"ko":{"author":"TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.","moreApps":"TaiOne의 다른 앱 보기 ↗","feedback":"문제 신고 / 제안 / 새 앱 요청"},"es":{"author":"TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.","moreApps":"Más apps de TaiOne ↗","feedback":"Reportar problema / sugerencia / idea"},"pt":{"author":"TaiOne soa como Taiwan. Se você gostar destas pequenas ferramentas, espero que goste um pouquinho mais de Taiwan também.","moreApps":"Mais apps de TaiOne ↗","feedback":"Relatar problema / sugestão / ideia"},"fr":{"author":"TaiOne se prononce presque comme Taïwan. Si ces petits outils vous plaisent, j’espère qu’ils vous feront aimer Taïwan un peu plus.","moreApps":"Plus d’apps de TaiOne ↗","feedback":"Signaler un bug / suggestion / idée"},"de":{"author":"TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.","moreApps":"Weitere Apps von TaiOne ↗","feedback":"Problem melden / Vorschlag / Wunsch"},"it":{"author":"TaiOne suona come Taiwan. Se questi piccoli strumenti ti piacciono, spero che ti facciano amare un po’ di più anche Taiwan.","moreApps":"Altre app di TaiOne ↗","feedback":"Segnala problema / suggerimento / idea"},"ru":{"author":"TaiOne созвучно слову «Тайвань». Надеюсь, если вам понравятся эти маленькие инструменты, Тайвань тоже станет вам чуточку ближе.","moreApps":"Другие приложения TaiOne ↗","feedback":"Сообщить о проблеме / идея / пожелание"},"tr":{"author":"TaiOne, Tayvan gibi okunuyor. Umarım bu küçük araçları beğenir ve Tayvan’ı da biraz daha seversiniz.","moreApps":"TaiOne’un diğer uygulamaları ↗","feedback":"Sorun bildir / öneri / yeni uygulama isteği"},"ar":{"author":"يُشبه نطق TaiOne اسم تايوان. إذا أعجبتك هذه الأدوات الصغيرة، فأتمنى أن تحبّ تايوان أكثر قليلًا أيضًا.","moreApps":"المزيد من تطبيقات TaiOne ↗","feedback":"الإبلاغ عن مشكلة / اقتراح / أمنية"},"hi":{"author":"TaiOne सुनने में ताइवान जैसा लगता है। उम्मीद है कि अगर आपको ये छोटे-छोटे टूल पसंद आएँ, तो ताइवान भी थोड़ा और प्यारा लगेगा।","moreApps":"TaiOne के अन्य ऐप ↗","feedback":"समस्या रिपोर्ट / सुझाव / नए ऐप का अनुरोध"},"bn":{"author":"TaiOne নামটি শুনতে তাইওয়ানের মতো। আশা করি এই ছোট ছোট টুলগুলো আপনার ভালো লাগলে তাইওয়ানকেও আরেকটু বেশি ভালো লাগবে।","moreApps":"TaiOne-এর অন্যান্য অ্যাপ ↗","feedback":"সমস্যা জানান / পরামর্শ / নতুন অ্যাপের অনুরোধ"},"id":{"author":"TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.","moreApps":"Aplikasi TaiOne lainnya ↗","feedback":"Laporkan masalah / saran / ide aplikasi"},"vi":{"author":"TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.","moreApps":"Ứng dụng khác của TaiOne ↗","feedback":"Báo lỗi / góp ý / đề xuất ứng dụng"},"th":{"author":"TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย","moreApps":"แอปอื่น ๆ ของ TaiOne ↗","feedback":"แจ้งปัญหา / ข้อเสนอแนะ / ขอแอปใหม่"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _b[_k] || _b[_k.split('-')[0]] || _b.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.author) _add.author = _src.author;
      if (!_o.moreApps) _add.moreApps = _src.moreApps;
      if (!_o.feedback) _add.feedback = _src.feedback;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-AU":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-CA":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-GB":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-NZ":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-SG":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-US":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"de-AT":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"de-CH":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"fr-BE":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"fr-CA":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"fr-CH":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"es-MX":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Partilhar resultado","shareCopied":"Resultado e link copiados"},"pt-BR":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"nl-BE":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"tl":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();

if (typeof module === 'object' && module.exports) {
  module.exports = { messages };
}
