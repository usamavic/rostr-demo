import type { Flag, RulesConfig, SwapBlockingReason } from "../rules";

export type Lang = "en" | "ar";

export const POSITION_LABELS: Record<Lang, Record<string, string>> = {
  en: {
    "Check-in Counter": "Check-in Counter",
    "Check-out": "Check-out",
    "Check Visa": "Check Visa",
    "Baggage Services": "Baggage Services",
    "Gate Control": "Gate Control",
    "Flight Control": "Flight Control",
    "Load Control": "Load Control",
    "Transfer Desk": "Transfer Desk",
  },
  ar: {
    "Check-in Counter": "كاونتر التسجيل",
    "Check-out": "إنهاء الإجراءات",
    "Check Visa": "فحص التأشيرات",
    "Baggage Services": "خدمات الأمتعة",
    "Gate Control": "إدارة البوابات",
    "Flight Control": "مراقبة الرحلات",
    "Load Control": "مراقبة الحمولة",
    "Transfer Desk": "مكتب الترانزيت",
  },
};

export const SHIFT_LABELS: Record<Lang, Record<string, string>> = {
  en: {
    M: "Morning",
    E: "Evening",
    N: "Night",
  },
  ar: {
    M: "صباحية",
    E: "مسائية",
    N: "ليلية",
  },
};

export const RULE_TITLES: Record<Lang, Record<string, string>> = {
  en: {
    R01: "Minimum Rest Between Shifts",
    R02: "Maximum Duty Per Shift",
    R03: "Qualified for the Position",
    R04: "No Double Booking",
    R05: "Every Position Covered",
    R06: "Maximum Weekly Working Hours",
    R07: "Maximum Consecutive Night Shifts",
  },
  ar: {
    R01: "الحد الأدنى للراحة بين الورديات",
    R02: "الحد الأقصى لساعات الوردية",
    R03: "التأهيل المطلوب للموقع",
    R04: "منع الازدواجية في الورديات",
    R05: "تغطية جميع المواقع",
    R06: "الحد الأقصى لساعات العمل الأسبوعية",
    R07: "الحد الأقصى للورديات الليلية المتتالية",
  },
};

export const STRINGS = {
  en: {
    banner: "Demo. Invented data only.",
    brandTagline: "Ground Ops Roster Checker",
    steps: {
      import: "Import",
      check: "Check",
      fixExport: "Fix & Export",
    },
    stepAria: "Workflow steps",
    langSwitchAria: "Switch language",
    import: {
      title: "Import roster",
      subtitle: "Files are read locally in your browser. Nothing is uploaded and no data leaves this page.",
      loadDemo: "Load demo data",
      loadDemoHint: "Demo Handling · 36 invented staff · 14 days · 3 shifts",
      dropTitle: "Drop an .xlsx or .csv file here, or click to select",
      dropSub: "Supports Excel (.xlsx) and CSV (.csv) rosters",
      selectedFile: "Selected",
      unsupportedType: "Unsupported file type. Please use .xlsx or .csv.",
      readError: "Could not read the file",
      columnMapping: "Column mapping",
      missingCols: "Missing required columns",
      missingColsHint: "Choose the matching column from your file below.",
      allColsFound: "All 8 required columns found. You can still adjust the mapping.",
      notMapped: "— not mapped —",
      columnFallback: "column",
      noHeader: "no header",
      previewTitle: "Preview",
      previewCount: (shown: number, total: number) => `first ${shown} of ${total} rows`,
      resultTitle: "Import result",
      rowsRead: (n: number) => `${n} rows read`,
      rowsFailed: (n: number) => `${n} rows could not be read`,
      line: "Line",
      reason: "Reason",
      continueToCheck: "Continue to Check",
      loadedReady: "Roster loaded and ready to check.",
    },
    board: {
      checkTitle: "Check roster rules",
      checkSubtitle: "Review every flagged rule break and uncovered shift across the schedule.",
      fixTitle: "Fix conflicts & export",
      fixSubtitle: "Select any red or uncovered cell to find a zero-conflict replacement, then export to Excel.",
      cards: {
        conflicts: "Conflicts",
        conflictsDesc: "Rule breaks on assigned shifts",
        uncovered: "Uncovered shifts",
        uncoveredDesc: "Positions missing staff",
        staffAffected: "Staff affected",
        staffAffectedDesc: "Unique staff with flags",
        rulesChecked: "Rules checked",
        rulesCheckedDesc: "Active rules from config",
      },
      legend: {
        title: "Legend",
        ok: "OK",
        okDesc: "Clean shift",
        conflict: "Rule break",
        conflictDesc: "Conflict",
        uncovered: "Uncovered",
        uncoveredDesc: "Missing staff",
      },
      shiftPositionCol: "Shift / Position",
      uncoveredCell: "Uncovered",
      allRules: "All rules",
      allPositions: "All positions",
      filterByRule: "Filter by rule",
      filterByPosition: "Filter by position",
      flagsCount: (shown: number, total: number) => `${shown} of ${total} flags`,
      noFlags: "No flags to show. Everything is clear.",
      nobodyAssigned: "Nobody assigned",
      shiftLabel: "Shift",
      openFlagsDrawer: (n: number) => `Flags & Filters (${n})`,
      flagsPanelTitle: "Flags",
      close: "Close",
      backToImport: "Back to Import",
      backToCheck: "Back to Check",
      proceedToFix: "Proceed to Fix & Export",
      findSwap: "Find a swap",
      fixInStep3: "Fix in Step 3",
      whatIfMode: (n: number) => `What-if mode: ${n} swap${n === 1 ? "" : "s"} applied (not saved)`,
      allClearBanner: "All clear — 0 conflicts and 0 uncovered shifts. Ready to export.",
      undo: "Undo",
      exportXlsx: "Export to Excel (.xlsx)",
      noSafeSwap: "No safe swap available. Every qualified staff member would break at least one rule. The final call is yours.",
      noSafeSwapTitle: "No safe swap available",
      noSafeSwapSub: "No qualified staff member can take this shift without triggering a new rule break. The final call is yours.",
      blockingReasonsTitle: "Top blocking reasons:",
      safeSwapsHeading: (n: number) => `Safe swap suggestions (${n})`,
      zeroNewProblems: "0 new problems",
      samePositionFit: "Same position",
      crossTrainedFit: (pos: string) => `Cross-trained · usually ${pos}`,
      qualifiedFit: "Qualified",
      restAvailable: (hours: number, cap: number) => `${hours >= cap ? `${cap}h+` : `${hours}h`} rest available`,
      affectedPersonLabel: "Affected person",
      positionLabel: "Position",
      dateShiftLabel: "Date & shift",
      ruleMathLabel: "Rule check",
      swapLogTitle: (n: number) => `Applied swaps (${n})`,
      swapLogReplaced: (replacement: string, replaced: string | null) =>
        replaced ? `${replacement} replaced ${replaced}` : `${replacement} covered open shift`,
      swapLogResolved: (ruleId: string) => `Resolved ${ruleId}`,
      undoLastSwap: "Undo last swap",
      apply: "Apply",
      whatIfNote: "What-if only. Nothing is published. You can undo after applying.",
      clickCellHint: "Tap or click any red or dark red cell to inspect or find a safe swap.",
      selectFlagHint: "Select a flag below or click a highlighted cell in the grid.",
    },
  },
  ar: {
    banner: "نسخة تجريبية. بيانات افتراضية فقط.",
    brandTagline: "فاحص جداول عمليات المحطة",
    steps: {
      import: "استيراد",
      check: "فحص",
      fixExport: "تعديل وتصدير",
    },
    stepAria: "خطوات العمل",
    langSwitchAria: "تبديل اللغة",
    import: {
      title: "استيراد جدول الورديات",
      subtitle: "تُقرأ الملفات محلياً داخل المتصفح فقط. لا يتم رفع أي ملف ولا تغادر البيانات هذه الصفحة.",
      loadDemo: "تحميل البيانات التجريبية",
      loadDemoHint: "Demo Handling · 36 موظفاً افتراضياً · 14 يوماً · 3 ورديات",
      dropTitle: "اسحب ملف .xlsx أو .csv هنا، أو اضغط للاختيار",
      dropSub: "يدعم جداول Excel (.xlsx) و CSV (.csv)",
      selectedFile: "الملف المحدد",
      unsupportedType: "نوع الملف غير مدعوم. يرجى استخدام .xlsx أو .csv.",
      readError: "تعذّرت قراءة الملف",
      columnMapping: "مطابقة الأعمدة",
      missingCols: "أعمدة مطلوبة مفقودة",
      missingColsHint: "اختر العمود المطابق من ملفك أدناه.",
      allColsFound: "تم العثور على جميع الأعمدة الـ 8 المطلوبة. يمكنك تعديل المطابقة إذا أردت.",
      notMapped: "— غير مطابق —",
      columnFallback: "عمود",
      noHeader: "بدون عنوان",
      previewTitle: "معاينة الجدول",
      previewCount: (shown: number, total: number) => `أول ${shown} من أصل ${total} صف`,
      resultTitle: "نتيجة الاستيراد",
      rowsRead: (n: number) => `تمت قراءة ${n} صف`,
      rowsFailed: (n: number) => `تعذّرت قراءة ${n} صف`,
      line: "السطر",
      reason: "السبب",
      continueToCheck: "المتابعة إلى الفحص",
      loadedReady: "تم تحميل الجدول وهو جاهز للفحص.",
    },
    board: {
      checkTitle: "فحص قواعد الجدول",
      checkSubtitle: "راجع جميع المخالفات والورديات غير المغطاة في الجدول.",
      fixTitle: "تعديل المخالفات والتصدير",
      fixSubtitle: "اختر أي خلية حمراء أو غير مغطاة للبحث عن بديل آمن بلا مخالفات، ثم صدّر الجدول إلى Excel.",
      cards: {
        conflicts: "المخالفات",
        conflictsDesc: "مخالفات القواعد على الورديات المسندة",
        uncovered: "ورديات غير مغطاة",
        uncoveredDesc: "مواقع بدون موظف مسند",
        staffAffected: "الموظفون المتأثرون",
        staffAffectedDesc: "عدد الموظفين الذين لديهم ملاحظات",
        rulesChecked: "القواعد المفحوصة",
        rulesCheckedDesc: "قواعد نشطة من ملف الإعدادات",
      },
      legend: {
        title: "دليل الألوان والرموز",
        ok: "سليم",
        okDesc: "وردية مطابقة",
        conflict: "مخالفة",
        conflictDesc: "كسر قاعدة",
        uncovered: "غير مغطاة",
        uncoveredDesc: "نقص موظف",
      },
      shiftPositionCol: "الوردية / الموقع",
      uncoveredCell: "غير مغطاة",
      allRules: "كل القواعد",
      allPositions: "كل المواقع",
      filterByRule: "تصفية حسب القاعدة",
      filterByPosition: "تصفية حسب الموقع",
      flagsCount: (shown: number, total: number) => `عرض ${shown} من أصل ${total} ملاحظة`,
      noFlags: "لا توجد ملاحظات. الجدول سليم بالكامل.",
      nobodyAssigned: "لا يوجد موظف مسند",
      shiftLabel: "الوردية",
      openFlagsDrawer: (n: number) => `الملاحظات والتصفية (${n})`,
      flagsPanelTitle: "الملاحظات",
      close: "إغلاق",
      backToImport: "العودة للاستيراد",
      backToCheck: "العودة للفحص",
      proceedToFix: "الانتقال للتعديل والتصدير",
      findSwap: "البحث عن بديل",
      fixInStep3: "تعديل في الخطوة 3",
      whatIfMode: (n: number) => `وضع التجربة: تم تطبيق ${n} تبديل (غير محفوظ)`,
      allClearBanner: "الجدول سليم بالكامل — 0 مخالفات و 0 ورديات غير مغطاة. جاهز للتصدير.",
      undo: "تراجع",
      exportXlsx: "تصدير إلى Excel (.xlsx)",
      noSafeSwap: "لا يوجد بديل آمن متاح لهذه الوردية. كل موظف مؤهل سيكسر قاعدة واحدة على الأقل. القرار النهائي لك.",
      noSafeSwapTitle: "لا يوجد بديل آمن متاح",
      noSafeSwapSub: "لا يوجد موظف مؤهل يمكنه استلام هذه الوردية دون التسبب في مخالفة جديدة. القرار التشغيلي النهائي لك.",
      blockingReasonsTitle: "أهم الأسباب المانعة:",
      safeSwapsHeading: (n: number) => `اقتراحات التبديل الآمن (${n})`,
      zeroNewProblems: "0 مشاكل جديدة",
      samePositionFit: "نفس الموقع",
      crossTrainedFit: (pos: string) => `مؤهل من موقع آخر · غالباً ${pos}`,
      qualifiedFit: "مؤهل للموقع",
      restAvailable: (hours: number, cap: number) => `متاح ${hours >= cap ? `${cap}+` : hours} ساعة راحة`,
      affectedPersonLabel: "الموظف المتأثر",
      positionLabel: "الموقع",
      dateShiftLabel: "التاريخ والوردية",
      ruleMathLabel: "تفاصيل الفحص",
      swapLogTitle: (n: number) => `سجل التبديلات المطبقة (${n})`,
      swapLogReplaced: (replacement: string, replaced: string | null) =>
        replaced ? `${replacement} حلّ محل ${replaced}` : `${replacement} غطّى الوردية غير المغطاة`,
      swapLogResolved: (ruleId: string) => `عالج ${ruleId}`,
      undoLastSwap: "تراجع عن آخر تبديل",
      apply: "تطبيق",
      whatIfNote: "وضع تجربة فقط. لا يتم نشر أي شيء ويمكنك التراجع بعد التطبيق.",
      clickCellHint: "اضغط على أي خلية حمراء أو داكنة لعرض التفاصيل أو إيجاد بديل آمن.",
      selectFlagHint: "اختر ملاحظة أدناه أو اضغط على خلية مميزة في الجدول.",
    },
  },
} as const;

export function posLabel(lang: Lang, position: string): string {
  return POSITION_LABELS[lang][position] ?? position;
}

export function shiftLabel(lang: Lang, shift: string): string {
  return SHIFT_LABELS[lang][shift] ?? shift;
}

export function ruleTitle(lang: Lang, ruleId: string): string {
  return RULE_TITLES[lang][ruleId] ?? ruleId;
}

export function formatFlagMath(lang: Lang, flag: Flag): string {
  const m = flag.math;
  if (!m) return flag.reason;

  if (lang === "en") {
    switch (m.kind) {
      case "R01":
        return `Previous shift ends ${m.prevEnd}, next shift starts ${m.nextStart}. Rest = ${m.restHours}h (${m.restHours}h < ${m.minRestHours}h minimum).`;
      case "R02":
        return `Shift ${m.start}–${m.end} = ${m.dutyHours}h duty (${m.dutyHours}h > ${m.maxDutyHours}h maximum).`;
      case "R03":
        return `Assigned to restricted position "${posLabel("en", m.position)}". Holds: ${
          m.qualifications.length ? m.qualifications.map((q) => posLabel("en", q)).join(", ") : "none"
        } (missing "${posLabel("en", m.position)}").`;
      case "R04":
        return `Shift ${flag.date} ${flag.shift} (${m.start}–${m.end}) at ${posLabel("en", flag.position)} overlaps ${m.otherDate} ${m.otherShift} (${m.otherStart}–${m.otherEnd}) at ${posLabel("en", m.otherPosition)}.`;
      case "R05":
        return `Assigned staff = ${m.assignedCount} (${m.assignedCount} < ${m.minRequired} minimum required).`;
      case "R06":
        return `Week of ${m.week}: ${m.shiftCount} shifts (${m.shiftHours.join(" + ")}h) = ${m.totalHours}h (${m.totalHours}h > ${m.maxWeeklyHours}h maximum).`;
      case "R07":
        return `${m.consecutiveNights} consecutive night shifts (${m.dates.join(", ")}) (${m.consecutiveNights} > ${m.maxConsecutiveNights} maximum).`;
    }
  }

  switch (m.kind) {
    case "R01":
      return `انتهت الوردية السابقة في ${m.prevEnd} وتبدأ التالية في ${m.nextStart}. الراحة = ${m.restHours} ساعة (أقل من الحد الأدنى ${m.minRestHours} ساعة).`;
    case "R02":
      return `الوردية ${m.start}–${m.end} = ${m.dutyHours} ساعة عمل (أكثر من الحد الأقصى ${m.maxDutyHours} ساعة).`;
    case "R03":
      return `مسند للموقع المقيد «${posLabel("ar", m.position)}». المؤهلات الحالية: ${
        m.qualifications.length ? m.qualifications.map((q) => posLabel("ar", q)).join("، ") : "لا يوجد"
      } (ينقصه تأهيل «${posLabel("ar", m.position)}»).`;
    case "R04":
      return `تتداخل الوردية ${flag.date} ${flag.shift} (${m.start}–${m.end}) في ${posLabel("ar", flag.position)} مع ${m.otherDate} ${m.otherShift} (${m.otherStart}–${m.otherEnd}) في ${posLabel("ar", m.otherPosition)}.`;
    case "R05":
      return `عدد الموظفين المسندين = ${m.assignedCount} (أقل من الحد الأدنى المطلوب: ${m.minRequired}).`;
    case "R06":
      return `أسبوع ${m.week}: ${m.shiftCount} ورديات (${m.shiftHours.join(" + ")} ساعة) = ${m.totalHours} ساعة إجمالاً (أكثر من الحد الأقصى ${m.maxWeeklyHours} ساعة).`;
    case "R07":
      return `${m.consecutiveNights} ورديات ليلية متتالية (${m.dates.join("، ")}) — أكثر من الحد الأقصى المسموح (${m.maxConsecutiveNights}).`;
  }
}

export function formatBlockingReason(
  lang: Lang,
  reason: SwapBlockingReason,
  targetPosition: string,
  config: RulesConfig,
): string {
  const pos = posLabel(lang, targetPosition);
  if (lang === "en") {
    switch (reason.code) {
      case "QUALIFICATION":
        return `${reason.count} staff do not hold the "${pos}" qualification.`;
      case "R01":
        return `${reason.qualifiedAffected} qualified staff would have under ${config.rules.R01.settings.MIN_REST_HOURS}h minimum rest (R01).`;
      case "R02":
        return `${reason.qualifiedAffected} qualified staff would exceed ${config.rules.R02.settings.MAX_DUTY_HOURS}h max shift duty (R02).`;
      case "R03":
        return `${reason.qualifiedAffected} staff are not qualified for restricted position "${pos}" (R03).`;
      case "R04":
        return `${reason.qualifiedAffected} qualified staff are already working an overlapping shift (R04).`;
      case "R05":
        return `${reason.qualifiedAffected} qualified staff would leave another position uncovered (R05).`;
      case "R06":
        return `${reason.qualifiedAffected} qualified staff are at or over the ${config.rules.R06.settings.MAX_WEEKLY_HOURS}h weekly limit (R06).`;
      case "R07":
        return `${reason.qualifiedAffected} qualified staff would exceed ${config.rules.R07.settings.MAX_CONSECUTIVE_NIGHTS} consecutive night shifts (R07).`;
      case "UNRESOLVED":
        return `${reason.qualifiedAffected} qualified staff would not resolve the current rule break.`;
    }
  }

  switch (reason.code) {
    case "QUALIFICATION":
      return `${reason.count} موظف لا يحملون تأهيل «${pos}».`;
    case "R01":
      return `${reason.qualifiedAffected} موظفين مؤهلين ستقل راحتهم عن الحد الأدنى ${config.rules.R01.settings.MIN_REST_HOURS} ساعة (R01).`;
    case "R02":
      return `${reason.qualifiedAffected} موظفين مؤهلين سيتجاوزون الحد الأقصى ${config.rules.R02.settings.MAX_DUTY_HOURS} ساعة للوردية (R02).`;
    case "R03":
      return `${reason.qualifiedAffected} موظفين غير مؤهلين للموقع المقيد «${pos}» (R03).`;
    case "R04":
      return `${reason.qualifiedAffected} موظفين مؤهلين مسندون بالفعل لوردية متداخلة (R04).`;
    case "R05":
      return `${reason.qualifiedAffected} موظفين مؤهلين سيتركون موقعاً آخر بدون تغطية (R05).`;
    case "R06":
      return `${reason.qualifiedAffected} موظفين مؤهلين عند أو فوق الحد الأقصى الأسبوعي ${config.rules.R06.settings.MAX_WEEKLY_HOURS} ساعة (R06).`;
    case "R07":
      return `${reason.qualifiedAffected} موظفين مؤهلين سيتجاوزون ${config.rules.R07.settings.MAX_CONSECUTIVE_NIGHTS} ورديات ليلية متتالية (R07).`;
    case "UNRESOLVED":
      return `${reason.qualifiedAffected} موظفين مؤهلين لن يعالجوا المخالفة الحالية.`;
  }
}
