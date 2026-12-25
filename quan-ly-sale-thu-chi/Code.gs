// ====================================================================
// HỆ THỐNG QUẢN LÝ SALE, THU TIỀN, CÔNG NỢ & BÁO CÁO VIETINVOICE
// Backend: Google Apps Script + Google Sheet Database
// ====================================================================

const PROJECT_CONFIG = {
  appName: "ARMY ENGLISH — English for future leaders",
  defaultSheetName: "[CSDL] Quan Ly Sale Thu Chi Đa Chi Nhánh",
  // Khi tạo Google Sheet thành công, dán ID vào đây hoặc lưu trong ScriptProperties('SPREADSHEET_ID')
  defaultSpreadsheetId: "1lWdVtSQE9UC0DplXszA4fWp6WgNHS0c-kF1NThAMEcI",
  defaultWebAppUrl: "https://script.google.com/macros/s/AKfycbwwx5ndhpUqDjDrBzAXXU2IrxBAWj8X2ob9b9uuXrwV-lRb1733LJD9ciEYkhR8t0we/exec",
  sessionTtlSeconds: 21600 // 6 giờ
};

const DATABASE_SCHEMA = {
  "CHI_NHANH": [
    "MA_CHI_NHANH", "TEN_CHI_NHANH", "DIA_CHI", "SO_DIEN_THOAI", "TRANG_THAI"
  ],
  "DM_NGAN_HANG": [
    "MA_NGAN_HANG", "LOAI_PHUONG_THUC", "TEN_NGAN_HANG", "SO_TAI_KHOAN", "CHU_TAI_KHOAN", "CHI_NHANH", "TRANG_THAI", "SO_DU_DAU_KY"
  ],
  "SALE": [
    "MA_SALE", "CHI_NHANH", "NGAY", "TEN_HOC_SINH", "TRINH_DO", "TEN_PHU_HUYNH",
    "SO_DIEN_THOAI", "DIA_CHI", "TRANG_THAI", "KHUYEN_MAI", "TONG_SO_BUOI", "SO_BUOI", "DON_VI", "HOC_PHI",
    "DISCOUNT", "HOC_PHI_SAU_UU_DAI", "DA_THU", "NGAY_THU", "THANG_THU",
    "HINH_THUC_THANH_TOAN", "TRANG_THAI_GUI", "NGUOI_TAO", "NGAY_TAO",
    "NGUOI_GUI", "NGAY_GUI", "GHI_CHU"
  ],
  "DM_LUA_CHON": [
    "MA_DANH_MUC", "LOAI_DANH_MUC", "GIA_TRI", "TRANG_THAI", "GHI_CHU"
  ],
  "THU": [
    "MA_PHIEU_THU", "LOAI_THU", "CHI_NHANH", "NGAY_THU", "THANG_THU", "MA_SALE",
    "DOI_TUONG", "TAI_KHOAN_NOI_BO", "SO_TIEN", "PHI_NGAN_HANG", "HINH_THUC_THANH_TOAN",
    "MA_NGAN_HANG", "TEN_NGAN_HANG", "SO_TAI_KHOAN", "NOI_DUNG",
    "TRANG_THAI_GUI", "TRANG_THAI_PHIEU", "LY_DO_HUY", "PHIEU_THU_THAY_THE_CHO",
    "NGUOI_TAO", "NGAY_TAO", "NGUOI_GUI", "NGAY_GUI", "NGUOI_HUY", "NGAY_HUY",
    "PHAN_LOAI_THU", "MA_CONG_NO_KHAC"
  ],
  "CONG_NO_KHAC": [
    "ID", "MA_SALE", "CHI_NHANH", "NGAY_PHAT_SINH", "NOI_DUNG", "SO_LUONG",
    "DON_GIA", "THANH_TIEN", "NGUOI_TAO", "NGAY_TAO"
  ],
  "PHAN_QUYEN": [
    "MA_NHOM", "TEN_NHOM", "PHAM_VI", "QUYEN_CHI_TIET_JSON", "MO_TA", "DUOC_PHEP_CHON"
  ],
  "TAI_KHOAN": [
    "TEN_DANG_NHAP", "MAT_KHAU_HASH", "HO_TEN", "SO_DIEN_THOAI", "EMAIL",
    "CHI_NHANH", "MA_NHOM_QUYEN", "TRANG_THAI", "NGAY_TAO",
    "DIA_CHI", "NGAY_SINH", "DIA_CHI_KHAI_SINH", "CHUC_DANH", "TINH_TRANG_LAM_VIEC",
    "NGAY_KY_HD", "SO_HDLD", "GIOI_TINH", "SO_CCCD", "MA_SO_BHXH", "NOI_KCB_BAN_DAU",
    "LUONG_DONG_BHXH", "THANG_BAO_TANG", "THANG_BAO_GIAM", "TRANG_THAI_BHXH",
    "FILE_HO_SO", "GHI_CHU_BHXH", "LUONG_CO_BAN_NGAY", "PHAN_TRAM_THUE",
    "GIO_VAO_CHUAN", "GIO_RA_CHUAN", "PHUT_CHO_PHEP_TRE", "PHUT_CHO_PHEP_SOM",
    "PHAT_DI_MUON", "FACE_DESCRIPTOR_JSON"
  ],
  "BHXH_LICH_SU": [
    "ID", "TEN_DANG_NHAP", "TU_THANG", "DEN_THANG", "CHUC_DANH",
    "MUC_LUONG_DONG", "NOI_KCB", "TRANG_THAI", "GHI_CHU", "NGUOI_TAO", "NGAY_TAO"
  ],
  "CHI": [
    "MA_PHIEU_CHI", "CHI_NHANH", "NGAY_CHI", "THANG_CHI", "NOI_DUNG", "SO_TIEN",
    "HINH_THUC", "MA_NGAN_HANG", "TEN_NGAN_HANG", "SO_TAI_KHOAN_CHI",
    "NGUOI_NHAN", "TEN_NGUOI_NHAN", "TRANG_THAI",
    "NGUOI_TAO", "THOI_GIAN_TAO", "NGUOI_DUYET", "THOI_GIAN_DUYET",
    "NGUOI_CHI", "THOI_GIAN_CHI", "LY_DO_TU_CHOI", "MA_KPI", "GHI_CHU"
  ],
  "CHAM_CONG": [
    "ID", "TEN_DANG_NHAP", "HO_TEN", "CHI_NHANH", "NGAY", "THANG",
    "GIO_VAO", "GIO_RA", "PHUT_DI_MUON", "PHUT_VE_SOM", "SO_CONG",
    "PHUONG_THUC", "DO_TIN_CAY_3D", "TRANG_THAI", "GHI_CHU", "NGAY_CAP_NHAT"
  ],
  "KPI_CONFIG": [
    "MA_KPI", "LOAI_KPI", "DOI_TUONG", "TEN_DOI_TUONG", "CHI_NHANH",
    "KY_HAN", "NAM", "KY_SO", "MUC_TIEU", "MUC_THUONG",
    "TRANG_THAI", "GHI_CHU", "NGUOI_TAO", "NGAY_TAO"
  ],
  "CAU_HINH": [
    "KEY", "VALUE_JSON", "NGUOI_CAP_NHAT", "NGAY_CAP_NHAT"
  ],
  "SAO_KE_NGAN_HANG": [
    "MA_GIAO_DICH", "NGAY_GIAO_DICH", "CHI_NHANH", "MA_NGAN_HANG", "TEN_NGAN_HANG",
    "SO_TIEN", "NOI_DUNG", "MA_DOT_DOI_CHIEU", "NGUOI_IMPORT", "NGAY_IMPORT"
  ],
  "DOI_CHIEU_SAO_KE": [
    "MA_DOI_CHIEU", "MA_DOT_DOI_CHIEU", "NGAY_DOI_CHIEU", "CHI_NHANH",
    "TIEN_THU_APP", "TIEN_SAO_KE", "CHENH_LECH", "TRANG_THAI_KHOP",
    "SO_GD_SAO_KE", "SO_PHIEU_THU", "NGUOI_THUC_HIEN", "NGAY_THUC_HIEN", "GHI_CHU"
  ],
  "BIEN_DONG_NGAN_HANG": [
    "MA_BIEN_DONG", "NGAY_GIAO_DICH", "THOI_GIAN_GD", "NGAN_HANG_NGUON",
    "SO_TAI_KHOAN", "MA_NGAN_HANG", "TEN_NGAN_HANG", "CHI_NHANH",
    "LOAI_BIEN_DONG", "SO_TIEN", "SO_DU", "NOI_DUNG",
    "MA_THAM_CHIEU", "EMAIL_NGUOI_GUI", "NGAY_DONG_BO"
  ]
};

const DEFAULT_ROLE_PERMISSIONS = {
  ADMIN: {
    dashboard: { view: true },
    sale: { view: true, create: true, edit: true, delete: true, send: true, returnStatus: true, editDate: true },
    cong_no: { view: true, createThu: true },
    thu: { view: true, create: true, edit: true, delete: true, send: true, returnStatus: true, cancel: true },
    chi: { view: true, create: true, edit: true, delete: true, submit: true, approve: true, pay: true },
    kpi: { view: true, manage: true, claimBonus: true },
    cham_cong: { view: true, checkin: true, manageSchedule: true, manageAll: true, viewPayroll: true },
    ngan_hang: { view: true, create: true, edit: true, delete: true, viewAll: true },
    dm_chi_nhanh: { view: true, create: true, edit: true },
    dm_lua_chon: { view: true, create: true, edit: true, delete: true },
    bao_cao: { view: true, export: true },
    tai_khoan: { view: true, create: true, edit: true, delete: true },
    phan_quyen: { view: true, create: true, edit: true, delete: true }
  },
  QUAN_LY_TONG: {
    dashboard: { view: true },
    sale: { view: true, create: true, edit: true, delete: true, send: true, returnStatus: true, editDate: true },
    cong_no: { view: true, createThu: true },
    thu: { view: true, create: true, edit: true, delete: true, send: true, returnStatus: true, cancel: true },
    chi: { view: true, create: true, edit: true, delete: false, submit: true, approve: true, pay: false },
    kpi: { view: true, manage: true, claimBonus: true },
    cham_cong: { view: true, checkin: true, manageSchedule: true, manageAll: true, viewPayroll: true },
    ngan_hang: { view: true, create: true, edit: true, delete: false, viewAll: true },
    dm_chi_nhanh: { view: true, create: true, edit: true },
    dm_lua_chon: { view: true, create: true, edit: true, delete: false },
    bao_cao: { view: true, export: true },
    tai_khoan: { view: false, create: false, edit: false, delete: false },
    phan_quyen: { view: false, create: false, edit: false, delete: false }
  },
  KE_TOAN_CN: {
    dashboard: { view: true },
    sale: { view: true, create: false, edit: false, delete: false, send: false, returnStatus: false },
    cong_no: { view: true, createThu: true },
    thu: { view: true, create: true, edit: true, delete: true, send: true, returnStatus: false, cancel: true },
    chi: { view: true, create: true, edit: true, delete: true, submit: true, approve: false, pay: true },
    kpi: { view: true, manage: false, claimBonus: true },
    cham_cong: { view: true, checkin: true, manageSchedule: false, manageAll: false, viewPayroll: true },
    ngan_hang: { view: true, create: false, edit: false, delete: false, viewAll: false },
    dm_chi_nhanh: { view: true, create: false, edit: false },
    dm_lua_chon: { view: true, create: false, edit: false, delete: false },
    bao_cao: { view: true, export: true },
    tai_khoan: { view: false, create: false, edit: false, delete: false },
    phan_quyen: { view: false, create: false, edit: false, delete: false }
  },
  SALE_CN: {
    dashboard: { view: true },
    sale: { view: true, create: true, edit: true, delete: true, send: true, returnStatus: false },
    cong_no: { view: true, createThu: false },
    thu: { view: false, create: false, edit: false, delete: false, send: false, returnStatus: false, cancel: false },
    chi: { view: true, create: true, edit: false, delete: false, submit: true, approve: false, pay: false },
    kpi: { view: true, manage: false, claimBonus: true },
    cham_cong: { view: true, checkin: true, manageSchedule: false, manageAll: false, viewPayroll: false },
    ngan_hang: { view: false, create: false, edit: false, delete: false, viewAll: false },
    dm_chi_nhanh: { view: false, create: false, edit: false },
    dm_lua_chon: { view: false, create: false, edit: false, delete: false },
    bao_cao: { view: false, export: false },
    tai_khoan: { view: false, create: false, edit: false, delete: false },
    phan_quyen: { view: false, create: false, edit: false, delete: false }
  }
};

// ====================================================================
// 1. WEBAPP ENTRYPOINT
// ====================================================================
function doGet(e) {
  if (e && e.parameter && (e.parameter.code || e.parameter.error) && e.parameter.state) {
    return handleGmailOAuthCallback_(e);
  }
  let execUrl = "";
  try { execUrl = ScriptApp.getService().getUrl() || ""; } catch (_) {}
  const inject = '<script>window.__SERVER_NOW_MS__=' + Date.now() + ';window.__WEBAPP_EXEC_URL__=' + JSON.stringify(execUrl) + ';</script></head>';
  const html = HtmlService.createHtmlOutputFromFile('Index')
    .getContent()
    .replace('</head>', inject);
  return HtmlService.createHtmlOutput(html)
    .setTitle(PROJECT_CONFIG.appName)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function doPost(e) {
  let out = { success: false, message: "Yêu cầu không hợp lệ." };
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const body = JSON.parse(raw);
    const action = String(body.action || "").trim();
    const token = String(body.token || "").trim();

    if (action === "face_get_profile") {
      const { ss } = getDb_();
      const ctx = getAuthContext_(ss, token);
      const accounts = readSheetRows_(ss, "TAI_KHOAN");
      const acc = accounts.find(a => a.TEN_DANG_NHAP === ctx.user.TEN_DANG_NHAP);
      if (!acc) throw new Error("Không tìm thấy tài khoản.");
      const todayStr = formatDate_(new Date());
      const ccRows = readSheetRows_(ss, "CHAM_CONG");
      const todayRec = ccRows.find(r => r.TEN_DANG_NHAP === ctx.user.TEN_DANG_NHAP && String(r.NGAY).slice(0, 10) === todayStr) || null;
      const appConfig = readAppConfigMap_(ss);
      const attCfg = appConfig.ATTENDANCE_DEFAULT_CONFIG || {};
      const wifiAllowedIps = normalizeWifiIpList_(attCfg.allowedWifiIps);
      const wifiExemptUsers = normalizeUsernameList_(attCfg.wifiExemptUsers);
      const isWifiExempt = wifiExemptUsers.some(u => u.toLowerCase() === String(ctx.user.TEN_DANG_NHAP || "").toLowerCase());
      out = {
        success: true,
        serverNowMs: Date.now(),
        user: { TEN_DANG_NHAP: acc.TEN_DANG_NHAP, HO_TEN: acc.HO_TEN, CHUC_DANH: acc.CHUC_DANH || "" },
        hasFace: Boolean(String(acc.FACE_DESCRIPTOR_JSON || "").trim()),
        faceDescriptorJson: acc.FACE_DESCRIPTOR_JSON || "",
        todayRecord: todayRec,
        wifiAllowedIps: wifiAllowedIps,
        isWifiExempt: isWifiExempt
      };
    } else if (action === "face_enroll") {
      out = apiRegisterFaceDescriptor(token, { DESCRIPTOR: body.descriptor });
    } else if (action === "face_checkinout") {
      out = apiCheckInOutFace(token, {
        MODE: body.mode === "CHECK_OUT" ? "CHECK_OUT" : "CHECK_IN",
        PHUONG_THUC: "FACE_3D_EKYC",
        DO_TIN_CAY_3D: Number(body.confidence) || 0,
        CLIENT_IP: String(body.clientIp || "").trim()
      });
    } else if (action === "android_bank_ping") {
      out = handleAndroidBankPing_(body);
    } else if (action === "android_bank_notify") {
      out = handleAndroidBankNotify_(body);
    } else {
      out = { success: false, message: "Action không được hỗ trợ: " + action };
    }
  } catch (err) {
    out = { success: false, message: err.toString() };
  }
  return ContentService.createTextOutput(JSON.stringify(out))
    .setMimeType(ContentService.MimeType.JSON);
}

// ====================================================================
// 2. SPREADSHEET INITIALIZATION & SCHEMA HELPERS
// ====================================================================
let _runtimeSsCache = null;
let _runtimeSchemaKey = "";

function getSchemaCacheKey_() {
  return "SCHEMA_V2_" + Object.keys(DATABASE_SCHEMA).map(k => k + ":" + DATABASE_SCHEMA[k].join(",")).join("|");
}

function getSheetMap_(ss) {
  const map = {};
  ss.getSheets().forEach(sh => { map[sh.getName()] = sh; });
  return map;
}

function openDbSpreadsheet_() {
  if (_runtimeSsCache) return _runtimeSsCache;
  const props = PropertiesService.getScriptProperties();
  let ssId = props.getProperty('SPREADSHEET_ID') || PROJECT_CONFIG.defaultSpreadsheetId;
  if (ssId) {
    try {
      const ss = SpreadsheetApp.openById(ssId);
      _runtimeSsCache = { ss: ss, ssId: ssId };
      return _runtimeSsCache;
    } catch (e) {
      ssId = "";
    }
  }
  const created = createAndSetupNewDatabase();
  if (!created.success) throw new Error(created.message);
  _runtimeSsCache = { ss: SpreadsheetApp.openById(created.spreadsheetId), ssId: created.spreadsheetId };
  return _runtimeSsCache;
}

function getDb_() {
  const db = openDbSpreadsheet_();
  const key = getSchemaCacheKey_();
  const memSig = db.ssId + "|" + key;
  if (_runtimeSchemaKey === memSig) return db;

  // Lưu trạng thái schema vĩnh viễn theo ssId trong ScriptProperties để không lặp lại ensureAllSheets_ khi CacheService hết hạn
  const props = PropertiesService.getScriptProperties();
  const propKey = "SCHEMA_VER_" + db.ssId;
  if (props.getProperty(propKey) !== key) {
    ensureAllSheets_(db.ss);
    props.setProperty(propKey, key);
  }
  _runtimeSchemaKey = memSig;
  return db;
}

function getDbFast_() {
  return openDbSpreadsheet_();
}

function ensureSheetColumns_(ss, sheetName, sheetMap) {
  const expectedHeaders = DATABASE_SCHEMA[sheetName];
  if (!expectedHeaders) return null;
  let sheet = sheetMap ? sheetMap[sheetName] : ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    if (sheetMap) sheetMap[sheetName] = sheet;
    sheet.getRange(1, 1, 1, expectedHeaders.length).setValues([expectedHeaders]);
    formatHeaderRow_(sheet, expectedHeaders.length);
  } else {
    const lastCol = Math.max(1, sheet.getLastColumn());
    const currentHeaders = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(String);
    const missing = expectedHeaders.filter(h => currentHeaders.indexOf(h) === -1);
    if (missing.length > 0) {
      const startCol = lastCol + 1;
      sheet.getRange(1, startCol, 1, missing.length).setValues([missing]);
      sheet.getRange(1, startCol, 1, missing.length)
        .setFontWeight("bold").setFontColor("#FFFFFF").setBackground("#0F6B4E").setHorizontalAlignment("center");
    }
  }
  return sheet;
}

function ensureAllSheets_(ss) {
  const sheetMap = getSheetMap_(ss);

  // Di chuyển tên cột KHOA_HOC -> TRINH_DO trên sheet SALE (giữ nguyên dữ liệu hiện có)
  const saleSheet = sheetMap["SALE"];
  if (saleSheet && saleSheet.getLastColumn() >= 1) {
    const lastCol = saleSheet.getLastColumn();
    const saleHeaders = saleSheet.getRange(1, 1, 1, lastCol).getValues()[0].map(String);
    const oldIdx = saleHeaders.indexOf("KHOA_HOC");
    if (oldIdx !== -1 && saleHeaders.indexOf("TRINH_DO") === -1) {
      saleSheet.getRange(1, oldIdx + 1).setValue("TRINH_DO");
    }
  }

  // Di chuyển LOAI_DANH_MUC KHOA_HOC -> TRINH_DO trên sheet DM_LUA_CHON
  const optSheetExisting = sheetMap["DM_LUA_CHON"];
  if (optSheetExisting && optSheetExisting.getLastRow() > 1) {
    const optVals = optSheetExisting.getDataRange().getValues();
    const loaiIdx = optVals[0].map(String).indexOf("LOAI_DANH_MUC");
    if (loaiIdx !== -1) {
      let changed = false;
      const colVals = [];
      for (let r = 1; r < optVals.length; r++) {
        const cur = String(optVals[r][loaiIdx] || "").trim();
        if (cur === "KHOA_HOC") {
          colVals.push(["TRINH_DO"]);
          changed = true;
        } else {
          colVals.push([optVals[r][loaiIdx]]);
        }
      }
      if (changed) {
        optSheetExisting.getRange(2, loaiIdx + 1, colVals.length, 1).setValues(colVals);
      }
    }
  }

  Object.keys(DATABASE_SCHEMA).forEach((sheetName) => {
    const sheet = ensureSheetColumns_(ss, sheetName, sheetMap);
    if (sheetName === "DM_LUA_CHON" && sheet.getLastRow() <= 1) {
      sheet.getRange(2, 1, 9, 5).setValues([
        ["KH_01", "TRINH_DO", "IELTS Intensive 6.5+", "ACTIVE", "Trình độ mẫu"],
        ["KH_02", "TRINH_DO", "Giao tiếp Cơ bản", "ACTIVE", "Trình độ mẫu"],
        ["KH_03", "TRINH_DO", "Tiếng Anh Thiếu nhi", "ACTIVE", "Trình độ mẫu"],
        ["DV_01", "DON_VI", "Khóa", "ACTIVE", "Đơn vị tính"],
        ["DV_02", "DON_VI", "Buổi", "ACTIVE", "Đơn vị tính"],
        ["DV_03", "DON_VI", "Tháng", "ACTIVE", "Đơn vị tính"],
        ["NH_01", "TEN_NGAN_HANG", "Tiền mặt tại quỹ", "ACTIVE", "Quỹ tiền mặt"],
        ["NH_02", "TEN_NGAN_HANG", "Vietcombank", "ACTIVE", "Ngân hàng"],
        ["NH_03", "TEN_NGAN_HANG", "Techcombank", "ACTIVE", "Ngân hàng"]
      ]);
    }
  });
  // Tự động đồng bộ các Chủ tài khoản hiện có trong DM_NGAN_HANG sang DM_LUA_CHON (nếu chưa có mục CHU_TAI_KHOAN nào)
  try {
    const existingOpts = readSheetRows_(ss, "DM_LUA_CHON", sheetMap);
    const hasOwnerOpts = existingOpts.some(o => o.LOAI_DANH_MUC === "CHU_TAI_KHOAN");
    if (!hasOwnerOpts) {
      const banks = readSheetRows_(ss, "DM_NGAN_HANG", sheetMap);
      const seenOwners = {};
      const ownerRecords = [];
      let idx = 1;
      banks.forEach(b => {
        const owner = String(b.CHU_TAI_KHOAN || "").trim();
        if (owner && !seenOwners[owner.toLowerCase()]) {
          seenOwners[owner.toLowerCase()] = true;
          ownerRecords.push({
            MA_DANH_MUC: "CTK_" + String(idx++).padStart(2, "0"),
            LOAI_DANH_MUC: "CHU_TAI_KHOAN",
            GIA_TRI: owner,
            TRANG_THAI: "ACTIVE",
            GHI_CHU: "Tự động đồng bộ từ Danh mục Ngân hàng"
          });
        }
      });
      if (ownerRecords.length > 0) {
        appendRowsBulk_(ss, "DM_LUA_CHON", ownerRecords);
      }
    }
  } catch (e) {}
}

function formatHeaderRow_(sheet, colCount) {
  sheet.getRange(1, 1, 1, colCount)
    .setFontWeight("bold")
    .setFontColor("#FFFFFF")
    .setBackground("#0F6B4E")
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle");
  sheet.setFrozenRows(1);
}

function sha256Hex_(input) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(input), Utilities.Charset.UTF_8);
  return bytes.map(b => {
    const v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? "0" + v : v;
  }).join("");
}

function createAndSetupNewDatabase(customName) {
  try {
    const title = (customName || PROJECT_CONFIG.defaultSheetName) + " - " + Utilities.formatDate(new Date(), "GMT+7", "yyyy-MM-dd");
    const ss = SpreadsheetApp.create(title);
    const ssId = ss.getId();

    Object.keys(DATABASE_SCHEMA).forEach((sheetName, index) => {
      const sheet = index === 0 ? ss.getSheets()[0] : ss.insertSheet(sheetName);
      if (index === 0) sheet.setName(sheetName);
      const headers = DATABASE_SCHEMA[sheetName];
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      formatHeaderRow_(sheet, headers.length);
    });

    seedDefaultData_(ss);
    PropertiesService.getScriptProperties().setProperty('SPREADSHEET_ID', ssId);

    return {
      success: true,
      spreadsheetId: ssId,
      spreadsheetUrl: ss.getUrl(),
      message: "Đã khởi tạo CSDL Google Sheet thành công!"
    };
  } catch (err) {
    return { success: false, message: "Lỗi tạo CSDL: " + err.toString() };
  }
}

function seedDefaultData_(ss) {
  const nowStr = formatDateTime_(new Date());
  const todayStr = formatDate_(new Date());

  // 1. Chi nhánh mẫu
  const cnSheet = ss.getSheetByName("CHI_NHANH");
  if (cnSheet && cnSheet.getLastRow() <= 1) {
    cnSheet.getRange(2, 1, 3, 5).setValues([
      ["CN_A", "Chi nhánh A", "Số 12 Nguyễn Trãi, Hà Nội", "0901000111", "ACTIVE"],
      ["CN_B", "Chi nhánh B", "Số 88 Lê Lợi, TP.HCM", "0902000222", "ACTIVE"],
      ["CN_C", "Chi nhánh C", "Số 45 Bạch Đằng, Đà Nẵng", "0903000333", "ACTIVE"]
    ]);
  }

  // 2. Danh mục ngân hàng
  const bankSheet = ss.getSheetByName("DM_NGAN_HANG");
  if (bankSheet && bankSheet.getLastRow() <= 1) {
    bankSheet.getRange(2, 1, 3, 8).setValues([
      ["TM_QUY", "TIEN_MAT", "Tiền mặt tại quỹ", "QUY-TM", "Thủ quỹ chi nhánh", "ALL", "ACTIVE", 0],
      ["NH_VCB", "NGAN_HANG", "Vietcombank", "1029384756", "CONG TY GIAO DUC ABC", "ALL", "ACTIVE", 0],
      ["NH_TCB", "NGAN_HANG", "Techcombank", "1903456789012", "CONG TY GIAO DUC ABC", "ALL", "ACTIVE", 0]
    ]);
  }

  // 3. Phân quyền
  const roleSheet = ss.getSheetByName("PHAN_QUYEN");
  if (roleSheet && roleSheet.getLastRow() <= 1) {
    roleSheet.getRange(2, 1, 4, 6).setValues([
      ["ADMIN", "Quản trị viên Tổng", "TONG", JSON.stringify(DEFAULT_ROLE_PERMISSIONS.ADMIN), "Toàn quyền hệ thống, xem tất cả chi nhánh, phân quyền & trả trạng thái", true],
      ["QUAN_LY_TONG", "Quản lý / Kế toán Tổng", "TONG", JSON.stringify(DEFAULT_ROLE_PERMISSIONS.QUAN_LY_TONG), "Xem tổng tất cả chi nhánh, trả trạng thái, hủy phiếu & xuất báo cáo", true],
      ["KE_TOAN_CN", "Kế toán Chi nhánh", "CHI_NHANH", JSON.stringify(DEFAULT_ROLE_PERMISSIONS.KE_TOAN_CN), "Thu tiền, hủy/xuất lại phiếu, xem công nợ & xuất báo cáo thuộc chi nhánh mình", true],
      ["SALE_CN", "Nhân viên Sale Chi nhánh", "CHI_NHANH", JSON.stringify(DEFAULT_ROLE_PERMISSIONS.SALE_CN), "Nhập/gửi dữ liệu Sale và xem công nợ thuộc chi nhánh mình", true]
    ]);
  }

  // 4. Tài khoản
  const accSheet = ss.getSheetByName("TAI_KHOAN");
  if (accSheet && accSheet.getLastRow() <= 1) {
    const adminHash = sha256Hex_("admin123");
    const userHash = sha256Hex_("123456");
    accSheet.getRange(2, 1, 4, 9).setValues([
      ["admin", adminHash, "Quản Trị Viên Tổng", "0900000000", "admin@system.vn", "ALL", "ADMIN", "ACTIVE", todayStr],
      ["ketoan_a", userHash, "Nguyễn Thị Lan (KT CN A)", "0911111111", "ketoan.a@system.vn", "CN_A", "KE_TOAN_CN", "ACTIVE", todayStr],
      ["sale_a", userHash, "Trần Minh Tuấn (Sale CN A)", "0922222222", "sale.a@system.vn", "CN_A", "SALE_CN", "ACTIVE", todayStr],
      ["ketoan_b", userHash, "Lê Hoàng Nam (KT CN B)", "0933333333", "ketoan.b@system.vn", "CN_B", "KE_TOAN_CN", "ACTIVE", todayStr]
    ]);
  }

  // 5. Danh mục chọn mặc định
  const optSheet = ss.getSheetByName("DM_LUA_CHON");
  if (optSheet && optSheet.getLastRow() <= 1) {
    optSheet.getRange(2, 1, 9, 5).setValues([
      ["KH_01", "TRINH_DO", "IELTS Intensive 6.5+", "ACTIVE", "Trình độ mẫu"],
      ["KH_02", "TRINH_DO", "Giao tiếp Cơ bản", "ACTIVE", "Trình độ mẫu"],
      ["KH_03", "TRINH_DO", "Tiếng Anh Thiếu nhi", "ACTIVE", "Trình độ mẫu"],
      ["DV_01", "DON_VI", "Khóa", "ACTIVE", "Đơn vị tính"],
      ["DV_02", "DON_VI", "Buổi", "ACTIVE", "Đơn vị tính"],
      ["DV_03", "DON_VI", "Tháng", "ACTIVE", "Đơn vị tính"],
      ["NH_01", "TEN_NGAN_HANG", "Tiền mặt tại quỹ", "ACTIVE", "Quỹ tiền mặt"],
      ["NH_02", "TEN_NGAN_HANG", "Vietcombank", "ACTIVE", "Ngân hàng"],
      ["NH_03", "TEN_NGAN_HANG", "Techcombank", "ACTIVE", "Ngân hàng"]
    ]);
  }
}

// ====================================================================
// 3. SERIALIZATION & GENERIC TABLE HELPERS
// ====================================================================
const VN_OFFSET_MS = 25200000;

function formatDate_(d) {
  return new Date(d.getTime() + VN_OFFSET_MS).toISOString().slice(0, 10);
}

function formatDateTime_(d) {
  return new Date(d.getTime() + VN_OFFSET_MS).toISOString().slice(0, 19).replace("T", " ");
}

function serializeCell_(val, header) {
  if (val === null || val === undefined) return "";
  if (val instanceof Date) {
    if (header === "NGAY_TAO" || header === "NGAY_GUI" || header === "NGAY_HUY") {
      return formatDateTime_(val);
    }
    return formatDate_(val);
  }
  return val;
}

function readSheetRows_(ss, sheetName, sheetMap) {
  const sheet = sheetMap ? sheetMap[sheetName] : ss.getSheetByName(sheetName);
  if (!sheet) return [];
  const values = sheet.getDataRange().getValues();
  const rowCount = values.length;
  if (rowCount <= 1) return [];
  const headers = values[0];
  const colCount = headers.length;
  const isDateTimeCol = headers.map(h =>
    h === "NGAY_TAO" || h === "NGAY_GUI" || h === "NGAY_HUY" ||
    h === "THOI_GIAN_TAO" || h === "THOI_GIAN_DUYET" || h === "THOI_GIAN_CHI" ||
    h === "NGAY_CAP_NHAT" || h === "THOI_GIAN_GD" || h === "NGAY_DONG_BO"
  );
  const isTimeCol = headers.map(h =>
    h === "GIO_VAO" || h === "GIO_RA" || h === "GIO_VAO_CHUAN" || h === "GIO_RA_CHUAN"
  );
  const ssTz = ss.getSpreadsheetTimeZone() || "Asia/Ho_Chi_Minh";
  const rows = [];
  for (let i = 1; i < rowCount; i++) {
    const row = values[i];
    let empty = true;
    for (let c = 0; c < colCount; c++) {
      const v = row[c];
      if (v !== "" && v !== null && v !== undefined) {
        empty = false;
        break;
      }
    }
    if (empty) continue;
    const obj = {};
    for (let c = 0; c < colCount; c++) {
      const val = row[c];
      if (val === null || val === undefined) {
        obj[headers[c]] = "";
      } else if (val instanceof Date) {
        if (isNaN(val.getTime())) {
          obj[headers[c]] = "";
        } else if (isTimeCol[c]) {
          obj[headers[c]] = Utilities.formatDate(val, ssTz, "HH:mm");
        } else {
          const iso = new Date(val.getTime() + VN_OFFSET_MS).toISOString();
          obj[headers[c]] = isDateTimeCol[c] ? iso.slice(0, 19).replace("T", " ") : iso.slice(0, 10);
        }
      } else {
        obj[headers[c]] = val;
      }
    }
    rows.push(obj);
  }
  return rows;
}

function upsertRowByPk_(ss, sheetName, pkField, record) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) throw new Error("Không tìm thấy bảng " + sheetName);
  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  const pkIdx = headers.indexOf(pkField);
  if (pkIdx === -1) throw new Error("Không tìm thấy khóa chính " + pkField);

  const pkVal = String(record[pkField] || "").trim();
  if (!pkVal) throw new Error("Giá trị khóa chính không được để trống");

  let targetRow = -1;
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][pkIdx]).trim() === pkVal) {
      targetRow = i + 1;
      break;
    }
  }

  const rowValues = headers.map(h => record[h] !== undefined && record[h] !== null ? record[h] : "");
  if (targetRow > 0) {
    sheet.getRange(targetRow, 1, 1, rowValues.length).setValues([rowValues]);
  } else {
    sheet.appendRow(rowValues);
  }
}

function appendRowsBulk_(ss, sheetName, records) {
  if (!records || records.length === 0) return;
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) throw new Error("Không tìm thấy bảng " + sheetName);
  const lastCol = Math.max(1, sheet.getLastColumn());
  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  const matrix = records.map(rec => headers.map(h => rec[h] !== undefined && rec[h] !== null ? rec[h] : ""));
  const startRow = sheet.getLastRow() + 1;
  sheet.getRange(startRow, 1, matrix.length, headers.length).setValues(matrix);
}

function deleteRowByPk_(ss, sheetName, pkField, pkVal) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return false;
  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  const pkIdx = headers.indexOf(pkField);
  if (pkIdx === -1) return false;
  const target = String(pkVal).trim();
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][pkIdx]).trim() === target) {
      sheet.deleteRow(i + 1);
      return true;
    }
  }
  return false;
}

function nextSequentialCode_(rows, field, prefix) {
  const ym = Utilities.formatDate(new Date(), "GMT+7", "yyyyMM");
  const fullPrefix = prefix + "-" + ym + "-";
  let maxNum = 0;
  rows.forEach(r => {
    const val = String(r[field] || "");
    if (val.indexOf(fullPrefix) === 0) {
      const suffix = parseInt(val.substring(fullPrefix.length), 10);
      if (!isNaN(suffix) && suffix > maxNum) maxNum = suffix;
    }
  });
  const nextStr = String(maxNum + 1).padStart(3, "0");
  return fullPrefix + nextStr;
}

// ====================================================================
// 4. AUTHENTICATION & AUTHORIZATION
// ====================================================================
function isRoleSelectable_(val) {
  if (val === false || val === 0) return false;
  const s = String(val === null || val === undefined ? "" : val).trim().toUpperCase();
  if (s === "FALSE" || s === "0") return false;
  return true;
}

function parseRolePermissions_(jsonStr, maNhom, phamVi) {
  let parsed = null;
  try {
    if (jsonStr && typeof jsonStr === "string") {
      parsed = JSON.parse(jsonStr);
    }
  } catch (e) {}
  const fallback = DEFAULT_ROLE_PERMISSIONS[maNhom] || DEFAULT_ROLE_PERMISSIONS.SALE_CN;
  const perms = parsed || JSON.parse(JSON.stringify(fallback));
  const nh = perms.ngan_hang || {};
  if (nh.viewAll === undefined) {
    nh.viewAll = String(phamVi || "").toUpperCase() === "TONG";
    perms.ngan_hang = nh;
  }
  if (!perms.dm_chi_nhanh) {
    perms.dm_chi_nhanh = { view: Boolean(nh.view), create: Boolean(nh.create), edit: Boolean(nh.edit) };
  }
  if (!perms.dm_lua_chon) {
    perms.dm_lua_chon = { view: Boolean(nh.view), create: Boolean(nh.create), edit: Boolean(nh.edit), delete: Boolean(nh.delete) };
  }
  if (!perms.chi) {
    perms.chi = JSON.parse(JSON.stringify((fallback && fallback.chi) || DEFAULT_ROLE_PERMISSIONS.SALE_CN.chi));
  }
  if (!perms.kpi) {
    perms.kpi = JSON.parse(JSON.stringify((fallback && fallback.kpi) || DEFAULT_ROLE_PERMISSIONS.SALE_CN.kpi));
  }
  if (!perms.cham_cong) {
    perms.cham_cong = JSON.parse(JSON.stringify((fallback && fallback.cham_cong) || DEFAULT_ROLE_PERMISSIONS.SALE_CN.cham_cong));
  }
  return perms;
}

function parseUserBranches_(raw) {
  if (Array.isArray(raw)) {
    return raw.map(s => String(s || "").trim()).filter(Boolean);
  }
  return String(raw || "").split(",").map(s => s.trim()).filter(Boolean);
}

function normalizeBranchList_(raw) {
  const seen = {};
  const out = [];
  parseUserBranches_(raw).forEach(code => {
    const key = code.toUpperCase();
    if (!seen[key]) {
      seen[key] = true;
      out.push(code);
    }
  });
  if (out.some(c => c.toUpperCase() === "ALL")) return "ALL";
  return out.join(",");
}

function userHasBranch_(ctx, branchCode) {
  if (ctx.role.PHAM_VI === "TONG") return true;
  const target = String(branchCode || "").trim();
  if (!target) return false;
  const branches = (ctx.user && ctx.user.CHI_NHANH_LIST) || parseUserBranches_(ctx.user && ctx.user.CHI_NHANH);
  return branches.indexOf("ALL") !== -1 || branches.indexOf(target) !== -1;
}

function accountSharesBranch_(ctx, accountBranchStr) {
  if (ctx.role.PHAM_VI === "TONG") return true;
  return parseUserBranches_(accountBranchStr).some(b => userHasBranch_(ctx, b));
}

function bankMatchesUserBranches_(ctx, bankBranchStr) {
  if (ctx.role.PHAM_VI === "TONG") return true;
  return parseUserBranches_(bankBranchStr).some(b => b.toUpperCase() === "ALL" || userHasBranch_(ctx, b));
}

function userOwnsAllBankBranches_(ctx, bankBranchStr) {
  if (ctx.role.PHAM_VI === "TONG") return true;
  const codes = parseUserBranches_(bankBranchStr);
  if (!codes.length) return false;
  return codes.every(b => b.toUpperCase() !== "ALL" && userHasBranch_(ctx, b));
}

function resolveBranchForCreate_(ctx, requestedBranch) {
  const req = String(requestedBranch || "").trim();
  if (ctx.role.PHAM_VI === "TONG") return req;
  if (req) return req;
  const branches = (ctx.user && ctx.user.CHI_NHANH_LIST) || parseUserBranches_(ctx.user && ctx.user.CHI_NHANH);
  if (branches.length === 1 && branches[0] !== "ALL") return branches[0];
  return "";
}

function normalizePaymentMethod_(raw, defaultVal) {
  const s = String(raw || "").trim();
  const lower = s.toLowerCase();
  if (lower === "tiền mặt" || lower === "tien mat") return "Tiền mặt";
  if (lower.indexOf("trả góp") !== -1 || lower.indexOf("tra gop") !== -1 || lower.indexOf("quẹt thẻ") !== -1 || lower.indexOf("quet the") !== -1) {
    return "Trả góp hoặc quẹt thẻ";
  }
  if (lower === "chuyển khoản" || lower === "chuyen khoan") return "Chuyển khoản";
  return defaultVal || "Chuyển khoản";
}

function buildAuthContext_(user, role) {
  const perms = parseRolePermissions_(role.QUYEN_CHI_TIET_JSON, role.MA_NHOM, role.PHAM_VI);
  const scope = String(role.PHAM_VI || "CHI_NHANH").toUpperCase();
  const effectiveScope = (scope === "TONG" || user.CHI_NHANH === "ALL") && scope === "TONG" ? "TONG" : "CHI_NHANH";
  const normalizedBranches = normalizeBranchList_(user.CHI_NHANH);
  return {
    user: {
      TEN_DANG_NHAP: user.TEN_DANG_NHAP,
      HO_TEN: user.HO_TEN,
      SO_DIEN_THOAI: user.SO_DIEN_THOAI,
      EMAIL: user.EMAIL,
      CHI_NHANH: normalizedBranches,
      CHI_NHANH_LIST: parseUserBranches_(normalizedBranches),
      MA_NHOM_QUYEN: user.MA_NHOM_QUYEN
    },
    role: {
      MA_NHOM: role.MA_NHOM,
      TEN_NHOM: role.TEN_NHOM,
      PHAM_VI: effectiveScope,
      MO_TA: role.MO_TA
    },
    perms: perms
  };
}

function apiLogin(username, password) {
  try {
    const { ss } = getDb_();
    const uName = String(username || "").trim();
    const passHash = sha256Hex_(String(password || ""));

    const accounts = readSheetRows_(ss, "TAI_KHOAN");
    const user = accounts.find(a => String(a.TEN_DANG_NHAP).trim().toLowerCase() === uName.toLowerCase());
    if (!user) {
      return { success: false, message: "Tên đăng nhập không tồn tại." };
    }
    if (String(user.TRANG_THAI).toUpperCase() !== "ACTIVE") {
      return { success: false, message: "Tài khoản đã bị khóa. Vui lòng liên hệ Admin." };
    }
    if (String(user.MAT_KHAU_HASH).trim() !== passHash) {
      return { success: false, message: "Mật khẩu không chính xác." };
    }

    const roles = readSheetRows_(ss, "PHAN_QUYEN");
    const role = roles.find(r => r.MA_NHOM === user.MA_NHOM_QUYEN);
    if (!role) {
      return { success: false, message: "Tài khoản chưa được gán nhóm quyền hợp lệ." };
    }

    const token = Utilities.getUuid();
    CacheService.getScriptCache().put("SESSION_" + token, JSON.stringify({
      username: user.TEN_DANG_NHAP
    }), PROJECT_CONFIG.sessionTtlSeconds);

    return {
      success: true,
      token: token,
      auth: buildAuthContext_(user, role),
      serverNowMs: Date.now(),
      message: "Đăng nhập thành công!"
    };
  } catch (err) {
    return { success: false, message: "Lỗi đăng nhập: " + err.toString() };
  }
}

function apiLogout(token) {
  if (token) {
    CacheService.getScriptCache().remove("SESSION_" + token);
  }
  return { success: true };
}

function verifySessionToken_(token) {
  if (!token) throw new Error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
  const cached = CacheService.getScriptCache().get("SESSION_" + token);
  if (!cached) throw new Error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
  const sessionObj = JSON.parse(cached);
  CacheService.getScriptCache().put("SESSION_" + token, cached, PROJECT_CONFIG.sessionTtlSeconds);
  return sessionObj;
}

function getAuthContext_(ss, token, prefetched) {
  const sessionObj = (prefetched && prefetched.sessionObj) || verifySessionToken_(token);

  const sheetMap = prefetched && prefetched.sheetMap;
  const accounts = (prefetched && prefetched.accounts) || readSheetRows_(ss, "TAI_KHOAN", sheetMap);
  const user = accounts.find(a => a.TEN_DANG_NHAP === sessionObj.username);
  if (!user || String(user.TRANG_THAI).toUpperCase() !== "ACTIVE") {
    throw new Error("Tài khoản không hợp lệ hoặc đã bị khóa.");
  }

  const roles = (prefetched && prefetched.roles) || readSheetRows_(ss, "PHAN_QUYEN", sheetMap);
  const role = roles.find(r => r.MA_NHOM === user.MA_NHOM_QUYEN);
  if (!role) throw new Error("Không tìm thấy nhóm quyền của tài khoản.");

  return buildAuthContext_(user, role);
}

function requirePerm_(ctx, tab, action) {
  const tabPerm = ctx.perms && ctx.perms[tab];
  if (!tabPerm || !tabPerm[action]) {
    throw new Error("Bạn không có quyền thực hiện thao tác này (" + tab + "." + action + ").");
  }
}

function assertBranchAccess_(ctx, branchCode) {
  if (userHasBranch_(ctx, branchCode)) return;
  throw new Error("Bạn chỉ được thao tác trên dữ liệu thuộc chi nhánh của mình (" + ctx.user.CHI_NHANH + ").");
}

function assertDateEditAllowed_(ctx, tabKey, docDateStr) {
  const canReturn = Boolean(ctx.perms && ctx.perms[tabKey] && ctx.perms[tabKey].returnStatus);
  if (canReturn) return;
  const datePart = String(docDateStr || "").slice(0, 10);
  const todayStr = formatDate_(new Date());
  if (datePart && datePart < todayStr) {
    throw new Error("Dữ liệu ngày trước (" + datePart + ") đã tự động khóa! Chỉ tài khoản có quyền Trả trạng thái mới được chỉnh sửa hoặc xóa.");
  }
}

// ====================================================================
// 5. LOAD WORKSPACE DATA (SCOPED BY USER ROLE & BRANCH)
// ====================================================================
function mapSafeAccount_(a) {
  return {
    TEN_DANG_NHAP: a.TEN_DANG_NHAP,
    HO_TEN: a.HO_TEN,
    SO_DIEN_THOAI: a.SO_DIEN_THOAI,
    EMAIL: a.EMAIL,
    CHI_NHANH: a.CHI_NHANH,
    MA_NHOM_QUYEN: a.MA_NHOM_QUYEN,
    TRANG_THAI: a.TRANG_THAI,
    NGAY_TAO: a.NGAY_TAO,
    DIA_CHI: a.DIA_CHI || "",
    NGAY_SINH: a.NGAY_SINH || "",
    DIA_CHI_KHAI_SINH: a.DIA_CHI_KHAI_SINH || "",
    CHUC_DANH: a.CHUC_DANH || "",
    TINH_TRANG_LAM_VIEC: a.TINH_TRANG_LAM_VIEC || "Đang làm việc",
    NGAY_KY_HD: a.NGAY_KY_HD || "",
    SO_HDLD: a.SO_HDLD || "",
    GIOI_TINH: a.GIOI_TINH || "",
    SO_CCCD: a.SO_CCCD || "",
    MA_SO_BHXH: a.MA_SO_BHXH || "",
    NOI_KCB_BAN_DAU: a.NOI_KCB_BAN_DAU || "",
    LUONG_DONG_BHXH: Number(a.LUONG_DONG_BHXH) || 0,
    THANG_BAO_TANG: a.THANG_BAO_TANG || "",
    THANG_BAO_GIAM: a.THANG_BAO_GIAM || "",
    TRANG_THAI_BHXH: a.TRANG_THAI_BHXH || "",
    FILE_HO_SO: a.FILE_HO_SO || "",
    GHI_CHU_BHXH: a.GHI_CHU_BHXH || "",
    LUONG_CO_BAN_NGAY: Number(a.LUONG_CO_BAN_NGAY) || 0,
    PHAN_TRAM_THUE: Number(a.PHAN_TRAM_THUE) || 0,
    GIO_VAO_CHUAN: a.GIO_VAO_CHUAN || "",
    GIO_RA_CHUAN: a.GIO_RA_CHUAN || "",
    PHUT_CHO_PHEP_TRE: a.PHUT_CHO_PHEP_TRE !== "" && a.PHUT_CHO_PHEP_TRE !== undefined ? Number(a.PHUT_CHO_PHEP_TRE) : "",
    PHUT_CHO_PHEP_SOM: a.PHUT_CHO_PHEP_SOM !== "" && a.PHUT_CHO_PHEP_SOM !== undefined ? Number(a.PHUT_CHO_PHEP_SOM) : "",
    PHAT_DI_MUON: a.PHAT_DI_MUON !== "" && a.PHAT_DI_MUON !== undefined ? Number(a.PHAT_DI_MUON) : "",
    HAS_FACE: Boolean(String(a.FACE_DESCRIPTOR_JSON || "").trim())
  };
}

function readAppConfigMap_(ss, sheetMap) {
  const rows = readSheetRows_(ss, "CAU_HINH", sheetMap);
  const map = {
    DASHBOARD_RANK_BRANCHES: { branches: [] },
    ATTENDANCE_DEFAULT_CONFIG: {
      gioVao: "08:00",
      gioRa: "17:30",
      phutTre: 10,
      phutSom: 10,
      phatDiMuon: 0,
      phatVeSom: 0,
      gioNuaCong: 4,
      gioDuCong: 7,
      faceScannerUrl: "https://cold-waterfall-e9de.vtthu-agu.workers.dev/",
      allowedWifiIps: [],
      wifiExemptUsers: []
    }
  };
  rows.forEach(r => {
    const k = String(r.KEY || "").trim();
    if (!k) return;
    try {
      map[k] = JSON.parse(String(r.VALUE_JSON || "{}"));
    } catch (e) {}
  });
  return map;
}

function buildRankingPool_(salesAll, thuAll, accountsRaw, appConfig) {
  const pushed = (appConfig && appConfig.DASHBOARD_RANK_BRANCHES && Array.isArray(appConfig.DASHBOARD_RANK_BRANCHES.branches))
    ? appConfig.DASHBOARD_RANK_BRANCHES.branches.filter(Boolean)
    : [];
  const pushedSet = pushed.length ? pushed.reduce((m, c) => { m[c] = true; return m; }, {}) : null;

  const saleOwnerMap = {};
  salesAll.forEach(s => {
    saleOwnerMap[s.MA_SALE] = s.NGUOI_TAO || "";
  });
  const accNameMap = {};
  accountsRaw.forEach(a => {
    accNameMap[a.TEN_DANG_NHAP] = a.HO_TEN || a.TEN_DANG_NHAP;
  });

  const pool = [];
  thuAll.forEach(t => {
    if (t.TRANG_THAI_PHIEU === "DA_HUY" || t.LOAI_THU !== "KHACH_HANG") return;
    if (pushedSet && !pushedSet[t.CHI_NHANH]) return;
    const owner = (t.MA_SALE && saleOwnerMap[t.MA_SALE]) ? saleOwnerMap[t.MA_SALE] : (t.NGUOI_TAO || "");
    pool.push({
      chiNhanh: t.CHI_NHANH,
      ngayThu: String(t.NGAY_THU || "").slice(0, 10),
      soTien: Number(t.SO_TIEN) || 0,
      owner: owner,
      ownerName: accNameMap[owner] || owner
    });
  });
  return pool;
}

function buildWorkspacePayload_(ss, ssId, ctx, accountsRaw, rolesRaw, sheetMap) {
  const isGlobal = ctx.role.PHAM_VI === "TONG";

  const branches = readSheetRows_(ss, "CHI_NHANH", sheetMap);
  const selectOptions = readSheetRows_(ss, "DM_LUA_CHON", sheetMap);
  const banksAll = readSheetRows_(ss, "DM_NGAN_HANG", sheetMap);
  const canViewAllBanks = Boolean(ctx.perms && ctx.perms.ngan_hang && ctx.perms.ngan_hang.viewAll);
  const banks = (isGlobal || canViewAllBanks)
    ? banksAll
    : banksAll.filter(b => bankMatchesUserBranches_(ctx, b.CHI_NHANH));

  const salesAll = readSheetRows_(ss, "SALE", sheetMap);
  const sales = isGlobal ? salesAll : salesAll.filter(s => userHasBranch_(ctx, s.CHI_NHANH));

  const thuAll = readSheetRows_(ss, "THU", sheetMap);
  const thu = isGlobal ? thuAll : thuAll.filter(t => userHasBranch_(ctx, t.CHI_NHANH));

  const otherDebtsAll = readSheetRows_(ss, "CONG_NO_KHAC", sheetMap);
  const otherDebts = isGlobal ? otherDebtsAll : otherDebtsAll.filter(d => userHasBranch_(ctx, d.CHI_NHANH));

  const chiAll = readSheetRows_(ss, "CHI", sheetMap);
  const chi = isGlobal ? chiAll : chiAll.filter(c => userHasBranch_(ctx, c.CHI_NHANH) || c.NGUOI_NHAN === ctx.user.TEN_DANG_NHAP || c.NGUOI_TAO === ctx.user.TEN_DANG_NHAP);

  const chamCongAll = readSheetRows_(ss, "CHAM_CONG", sheetMap);
  const canManageAllCC = Boolean(ctx.perms && ctx.perms.cham_cong && (ctx.perms.cham_cong.manageAll || ctx.perms.cham_cong.viewPayroll));
  const chamCong = isGlobal
    ? chamCongAll
    : (canManageAllCC
      ? chamCongAll.filter(r => userHasBranch_(ctx, r.CHI_NHANH) || r.TEN_DANG_NHAP === ctx.user.TEN_DANG_NHAP)
      : chamCongAll.filter(r => r.TEN_DANG_NHAP === ctx.user.TEN_DANG_NHAP));

  const kpiAll = readSheetRows_(ss, "KPI_CONFIG", sheetMap);
  const kpiConfigs = isGlobal
    ? kpiAll
    : kpiAll.filter(k =>
      (k.LOAI_KPI === "CA_NHAN" && k.DOI_TUONG === ctx.user.TEN_DANG_NHAP) ||
      userHasBranch_(ctx, k.CHI_NHANH) ||
      (k.LOAI_KPI === "CHI_NHANH" && userHasBranch_(ctx, k.DOI_TUONG))
    );

  const appConfig = readAppConfigMap_(ss, sheetMap);
  const rankingPool = buildRankingPool_(salesAll, thuAll, accountsRaw, appConfig);

  const safeStaffList = accountsRaw
    .filter(a => a.TRANG_THAI === "ACTIVE" && (isGlobal || accountSharesBranch_(ctx, a.CHI_NHANH)))
    .map(a => ({
      TEN_DANG_NHAP: a.TEN_DANG_NHAP,
      HO_TEN: a.HO_TEN,
      CHI_NHANH: a.CHI_NHANH,
      MA_NHOM_QUYEN: a.MA_NHOM_QUYEN,
      CHUC_DANH: a.CHUC_DANH || "",
      LUONG_CO_BAN_NGAY: Number(a.LUONG_CO_BAN_NGAY) || 0,
      PHAN_TRAM_THUE: Number(a.PHAN_TRAM_THUE) || 0,
      LUONG_DONG_BHXH: Number(a.LUONG_DONG_BHXH) || 0,
      TRANG_THAI_BHXH: a.TRANG_THAI_BHXH || "",
      GIO_VAO_CHUAN: a.GIO_VAO_CHUAN || "",
      GIO_RA_CHUAN: a.GIO_RA_CHUAN || "",
      PHUT_CHO_PHEP_TRE: a.PHUT_CHO_PHEP_TRE !== "" && a.PHUT_CHO_PHEP_TRE !== undefined ? Number(a.PHUT_CHO_PHEP_TRE) : "",
      PHUT_CHO_PHEP_SOM: a.PHUT_CHO_PHEP_SOM !== "" && a.PHUT_CHO_PHEP_SOM !== undefined ? Number(a.PHUT_CHO_PHEP_SOM) : "",
      PHAT_DI_MUON: a.PHAT_DI_MUON !== "" && a.PHAT_DI_MUON !== undefined ? Number(a.PHAT_DI_MUON) : "",
      HAS_FACE: Boolean(String(a.FACE_DESCRIPTOR_JSON || "").trim())
    }));

  const myAccRaw = accountsRaw.find(a => a.TEN_DANG_NHAP === ctx.user.TEN_DANG_NHAP);
  const myProfile = myAccRaw ? Object.assign(mapSafeAccount_(myAccRaw), {
    FACE_DESCRIPTOR_JSON: myAccRaw.FACE_DESCRIPTOR_JSON || ""
  }) : null;

  let accounts = [];
  if (ctx.perms.tai_khoan && ctx.perms.tai_khoan.view) {
    accounts = accountsRaw
      .filter(a => isGlobal || accountSharesBranch_(ctx, a.CHI_NHANH))
      .map(mapSafeAccount_);
  }

  let bhxhHistory = [];
  if (ctx.perms.tai_khoan && ctx.perms.tai_khoan.view) {
    const bhxhAll = readSheetRows_(ss, "BHXH_LICH_SU", sheetMap);
    const allowedUsers = accounts.reduce((m, a) => { m[a.TEN_DANG_NHAP] = true; return m; }, {});
    bhxhHistory = isGlobal ? bhxhAll : bhxhAll.filter(h => allowedUsers[h.TEN_DANG_NHAP]);
  }

  let roles = [];
  if ((ctx.perms.phan_quyen && ctx.perms.phan_quyen.view) || (ctx.perms.tai_khoan && ctx.perms.tai_khoan.view)) {
    roles = rolesRaw.map(r => ({
      MA_NHOM: r.MA_NHOM,
      TEN_NHOM: r.TEN_NHOM,
      PHAM_VI: r.PHAM_VI,
      QUYEN_CHI_TIET: parseRolePermissions_(r.QUYEN_CHI_TIET_JSON, r.MA_NHOM, r.PHAM_VI),
      MO_TA: r.MO_TA,
      DUOC_PHEP_CHON: isRoleSelectable_(r.DUOC_PHEP_CHON)
    }));
  }

  return {
    success: true,
    serverNowMs: Date.now(),
    spreadsheetId: ssId,
    spreadsheetUrl: ctx.role.MA_NHOM === "ADMIN" ? ("https://docs.google.com/spreadsheets/d/" + ssId + "/edit") : "",
    auth: ctx,
    myProfile: myProfile,
    appConfig: appConfig,
    rankingPool: rankingPool,
    branches: branches,
    selectOptions: selectOptions,
    banks: banks,
    sales: sales,
    thu: thu,
    chi: chi,
    otherDebts: otherDebts,
    chamCong: chamCong,
    kpiConfigs: kpiConfigs,
    bhxhHistory: bhxhHistory,
    bankStatements: [],
    reconciliations: [],
    staffList: safeStaffList,
    accounts: accounts,
    roles: roles
  };
}

function apiGetWorkspaceData(token) {
  try {
    const sessionObj = verifySessionToken_(token);
    const { ss, ssId } = getDb_();
    const sheetMap = getSheetMap_(ss);
    const accountsRaw = readSheetRows_(ss, "TAI_KHOAN", sheetMap);
    const rolesRaw = readSheetRows_(ss, "PHAN_QUYEN", sheetMap);
    const ctx = getAuthContext_(ss, token, { sessionObj: sessionObj, accounts: accountsRaw, roles: rolesRaw, sheetMap: sheetMap });
    return buildWorkspacePayload_(ss, ssId, ctx, accountsRaw, rolesRaw, sheetMap);
  } catch (err) {
    return { success: false, message: err.toString(), requireAuth: err.toString().indexOf("Phiên đăng nhập") !== -1 };
  }
}

function apiGetBankStatements(token) {
  try {
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "bao_cao", "view");
    const isGlobal = ctx.role.PHAM_VI === "TONG";
    const skAll = readSheetRows_(ss, "SAO_KE_NGAN_HANG");
    const dcAll = readSheetRows_(ss, "DOI_CHIEU_SAO_KE");
    return {
      success: true,
      bankStatements: isGlobal ? skAll : skAll.filter(r => userHasBranch_(ctx, r.CHI_NHANH)),
      reconciliations: isGlobal ? dcAll : dcAll.filter(r => userHasBranch_(ctx, r.CHI_NHANH))
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

// ====================================================================
// 6. SALE CRUD + WORKFLOW TRẠNG THÁI (CHƯA GỬI / ĐÃ GỬI)
// ====================================================================
function getActiveCourseList_(ss) {
  return readSheetRows_(ss, "DM_LUA_CHON")
    .filter(o => o.LOAI_DANH_MUC === "TRINH_DO" && o.TRANG_THAI !== "INACTIVE")
    .map(o => String(o.GIA_TRI || "").trim())
    .filter(Boolean);
}

function resolveValidCourse_(activeCourses, rawCourse, existingCourse) {
  const val = String(rawCourse || "").trim();
  if (!val) throw new Error("Vui lòng nhập Trình độ.");
  if (existingCourse && val === existingCourse) return val;
  const matched = activeCourses.find(c => c.toLowerCase() === val.toLowerCase());
  if (!matched) {
    throw new Error("Trình độ \"" + val + "\" không có trong danh sách gợi ý. Vui lòng chọn Trình độ hợp lệ.");
  }
  return matched;
}

function apiSaveSale(token, payload) {
  if (payload && Array.isArray(payload.__batchRows)) {
    return apiBatchImportSales(token, payload.__batchRows);
  }
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);

    const sales = readSheetRows_(ss, "SALE");
    const isEdit = Boolean(payload.MA_SALE && sales.some(s => s.MA_SALE === payload.MA_SALE));
    requirePerm_(ctx, "sale", isEdit ? "edit" : "create");

    const branchCode = resolveBranchForCreate_(ctx, payload.CHI_NHANH);
    if (!branchCode || branchCode === "ALL" || branchCode.indexOf(",") !== -1) {
      throw new Error("Vui lòng chọn Chi nhánh cụ thể cho bản ghi Sale.");
    }
    assertBranchAccess_(ctx, branchCode);

    const hocPhi = Math.max(0, Number(payload.HOC_PHI) || 0);
    const discount = Math.max(0, Number(payload.DISCOUNT) || 0);
    const sauUuDai = Math.max(0, hocPhi - discount);
    const soThang = Number(payload.TONG_SO_BUOI);
    if (isNaN(soThang) || soThang <= 0) {
      throw new Error("Vui lòng nhập Số tháng hợp lệ (> 0).");
    }
    const soBuoi = Math.max(0, Number(payload.SO_BUOI) || 0);
    const donVi = String(payload.DON_VI || "Tháng").trim() || "Tháng";

    const canEditDate = Boolean(ctx.perms && ctx.perms.sale && ctx.perms.sale.editDate);
    const requestedDate = String(payload.NGAY || "").trim().slice(0, 10);

    let record;
    const nowStr = formatDateTime_(new Date());

    if (isEdit) {
      const existing = sales.find(s => s.MA_SALE === payload.MA_SALE);
      assertBranchAccess_(ctx, existing.CHI_NHANH);
      if (existing.TRANG_THAI_GUI === "DA_GUI") {
        throw new Error("Bản ghi Sale đã gửi! Chỉ người có quyền Trả trạng thái mới có thể mở khóa để sửa.");
      }
      assertDateEditAllowed_(ctx, "sale", existing.NGAY);
      record = Object.assign({}, existing, {
        CHI_NHANH: branchCode,
        NGAY: (canEditDate && requestedDate) ? requestedDate : existing.NGAY,
        TEN_HOC_SINH: String(payload.TEN_HOC_SINH || "").trim(),
        TRINH_DO: String(payload.TRINH_DO || payload.KHOA_HOC || "").trim(),
        TEN_PHU_HUYNH: String(payload.TEN_PHU_HUYNH || "").trim(),
        SO_DIEN_THOAI: String(payload.SO_DIEN_THOAI || "").trim(),
        DIA_CHI: String(payload.DIA_CHI || "").trim(),
        TRANG_THAI: String(payload.TRANG_THAI || "Đăng ký mới").trim(),
        KHUYEN_MAI: String(payload.KHUYEN_MAI || "").trim(),
        TONG_SO_BUOI: soThang,
        SO_BUOI: soBuoi,
        DON_VI: donVi,
        HOC_PHI: hocPhi,
        DISCOUNT: discount,
        HOC_PHI_SAU_UU_DAI: sauUuDai,
        HINH_THUC_THANH_TOAN: existing.DA_THU > 0 ? existing.HINH_THUC_THANH_TOAN : normalizePaymentMethod_(payload.HINH_THUC_THANH_TOAN, "Chuyển khoản"),
        GHI_CHU: String(payload.GHI_CHU || "").trim()
      });
    } else {
      const maSale = nextSequentialCode_(sales, "MA_SALE", "SL");
      record = {
        MA_SALE: maSale,
        CHI_NHANH: branchCode,
        NGAY: (canEditDate && requestedDate) ? requestedDate : formatDate_(new Date()),
        TEN_HOC_SINH: String(payload.TEN_HOC_SINH || "").trim(),
        TRINH_DO: String(payload.TRINH_DO || payload.KHOA_HOC || "").trim(),
        TEN_PHU_HUYNH: String(payload.TEN_PHU_HUYNH || "").trim(),
        SO_DIEN_THOAI: String(payload.SO_DIEN_THOAI || "").trim(),
        DIA_CHI: String(payload.DIA_CHI || "").trim(),
        TRANG_THAI: String(payload.TRANG_THAI || "Đăng ký mới").trim(),
        KHUYEN_MAI: String(payload.KHUYEN_MAI || "").trim(),
        TONG_SO_BUOI: soThang,
        SO_BUOI: soBuoi,
        DON_VI: donVi,
        HOC_PHI: hocPhi,
        DISCOUNT: discount,
        HOC_PHI_SAU_UU_DAI: sauUuDai,
        DA_THU: 0,
        NGAY_THU: "",
        THANG_THU: "",
        HINH_THUC_THANH_TOAN: normalizePaymentMethod_(payload.HINH_THUC_THANH_TOAN, "Chuyển khoản"),
        TRANG_THAI_GUI: "CHUA_GUI",
        NGUOI_TAO: ctx.user.TEN_DANG_NHAP,
        NGAY_TAO: nowStr,
        NGUOI_GUI: "",
        NGAY_GUI: "",
        GHI_CHU: String(payload.GHI_CHU || "").trim()
      };
    }

    if (!record.TEN_HOC_SINH) throw new Error("Vui lòng nhập Tên học sinh.");
    const activeCourses = getActiveCourseList_(ss);
    const existingCourse = isEdit ? (sales.find(s => s.MA_SALE === payload.MA_SALE) || {}).TRINH_DO : "";
    record.TRINH_DO = resolveValidCourse_(activeCourses, record.TRINH_DO, existingCourse);

    let createdThu = null;
    if (!isEdit && payload.THU_NGAY && (Number(payload.THU_NGAY.SO_TIEN) > 0 || Number(payload.THU_NGAY.PHI_NGAN_HANG) > 0)) {
      requirePerm_(ctx, "thu", "create");
      const thuPayload = payload.THU_NGAY;
      const thuAmount = Math.max(0, Number(thuPayload.SO_TIEN) || 0);
      const thuBankFee = Math.max(0, Number(thuPayload.PHI_NGAN_HANG) || 0);
      const reqThuDate = String(thuPayload.NGAY_THU || "").trim().slice(0, 10);
      const thuDate = (canEditDate && reqThuDate) ? reqThuDate : formatDate_(new Date());
      const dParts = thuDate.split("-");
      const thuMonth = dParts.length >= 2 ? (dParts[1] + "/" + dParts[0]) : "";
      const thuMethod = normalizePaymentMethod_(thuPayload.HINH_THUC_THANH_TOAN, "Chuyển khoản");
      const banks = readSheetRows_(ss, "DM_NGAN_HANG");
      let bank = banks.find(b => b.MA_NGAN_HANG === thuPayload.MA_NGAN_HANG);
      if (!bank && thuMethod === "Tiền mặt") {
        bank = banks.find(b => b.LOAI_PHUONG_THUC === "TIEN_MAT") || { MA_NGAN_HANG: "TM_QUY", TEN_NGAN_HANG: "Tiền mặt tại quỹ", SO_TAI_KHOAN: "QUY-TM" };
      }
      if (!bank) throw new Error("Vui lòng chọn Tài khoản / Phương thức từ Danh mục Ngân hàng.");

      const thuRows = readSheetRows_(ss, "THU");
      const maPhieu = nextSequentialCode_(thuRows, "MA_PHIEU_THU", "PT");
      const doiTuong = record.TEN_HOC_SINH + (record.TEN_PHU_HUYNH ? " (PH: " + record.TEN_PHU_HUYNH + ")" : "");

      createdThu = {
        MA_PHIEU_THU: maPhieu,
        LOAI_THU: "KHACH_HANG",
        CHI_NHANH: branchCode,
        NGAY_THU: thuDate,
        THANG_THU: thuMonth,
        MA_SALE: record.MA_SALE,
        DOI_TUONG: doiTuong,
        TAI_KHOAN_NOI_BO: "",
        SO_TIEN: thuAmount,
        PHI_NGAN_HANG: thuBankFee,
        HINH_THUC_THANH_TOAN: thuMethod,
        MA_NGAN_HANG: bank.MA_NGAN_HANG,
        TEN_NGAN_HANG: bank.TEN_NGAN_HANG,
        SO_TAI_KHOAN: bank.SO_TAI_KHOAN,
        NOI_DUNG: String(thuPayload.NOI_DUNG || ("Thu học phí " + record.TRINH_DO)).trim(),
        TRANG_THAI_GUI: "CHUA_GUI",
        TRANG_THAI_PHIEU: "HIEU_LUC",
        LY_DO_HUY: "",
        PHIEU_THU_THAY_THE_CHO: "",
        NGUOI_TAO: ctx.user.TEN_DANG_NHAP,
        NGAY_TAO: nowStr,
        NGUOI_GUI: "",
        NGAY_GUI: "",
        NGUOI_HUY: "",
        NGAY_HUY: "",
        PHAN_LOAI_THU: "HOC_PHI",
        MA_CONG_NO_KHAC: ""
      };
      record.DA_THU = thuAmount + thuBankFee;
      record.NGAY_THU = thuDate;
      record.THANG_THU = thuMonth;
      record.HINH_THUC_THANH_TOAN = thuMethod;
      upsertRowByPk_(ss, "SALE", "MA_SALE", record);
      upsertRowByPk_(ss, "THU", "MA_PHIEU_THU", createdThu);
    } else {
      upsertRowByPk_(ss, "SALE", "MA_SALE", record);
    }

    return {
      success: true,
      message: isEdit
        ? "Đã cập nhật dữ liệu Sale!"
        : (createdThu ? "Đã tạo Sale và lập phiếu thu " + createdThu.MA_PHIEU_THU + "!" : "Đã tạo mới bản ghi Sale!"),
      record: record,
      createdThu: createdThu
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiDeleteSale(token, maSale) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "sale", "delete");

    const sales = readSheetRows_(ss, "SALE");
    const existing = sales.find(s => s.MA_SALE === maSale);
    if (!existing) throw new Error("Không tìm thấy bản ghi Sale.");
    assertBranchAccess_(ctx, existing.CHI_NHANH);

    if (existing.TRANG_THAI_GUI === "DA_GUI") {
      throw new Error("Không thể xóa dòng Đã gửi! Cần trả trạng thái về Chưa gửi trước.");
    }
    assertDateEditAllowed_(ctx, "sale", existing.NGAY);

    const thuRows = readSheetRows_(ss, "THU");
    if (thuRows.some(t => t.MA_SALE === maSale && t.TRANG_THAI_PHIEU !== "DA_HUY")) {
      throw new Error("Bản ghi Sale đã có phiếu thu hiệu lực liên kết, không thể xóa.");
    }

    deleteRowByPk_(ss, "SALE", "MA_SALE", maSale);
    return { success: true, message: "Đã xóa bản ghi Sale!", deletedId: maSale };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiChangeSaleStatus(token, maSale, targetStatus) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);

    const sales = readSheetRows_(ss, "SALE");
    const existing = sales.find(s => s.MA_SALE === maSale);
    if (!existing) throw new Error("Không tìm thấy bản ghi Sale.");
    assertBranchAccess_(ctx, existing.CHI_NHANH);

    const nowStr = formatDateTime_(new Date());
    if (targetStatus === "DA_GUI") {
      requirePerm_(ctx, "sale", "send");
      existing.TRANG_THAI_GUI = "DA_GUI";
      existing.NGUOI_GUI = ctx.user.TEN_DANG_NHAP;
      existing.NGAY_GUI = nowStr;
    } else if (targetStatus === "CHUA_GUI") {
      requirePerm_(ctx, "sale", "returnStatus");
      existing.TRANG_THAI_GUI = "CHUA_GUI";
      existing.NGUOI_GUI = "";
      existing.NGAY_GUI = "";
    } else {
      throw new Error("Trạng thái đích không hợp lệ.");
    }

    upsertRowByPk_(ss, "SALE", "MA_SALE", existing);
    return {
      success: true,
      record: existing,
      message: targetStatus === "DA_GUI" ? "Đã gửi và khóa bản ghi Sale!" : "Đã trả trạng thái về Chưa gửi!"
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiBatchImportSales(token, rows) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "sale", "create");
    if (!Array.isArray(rows) || rows.length === 0) throw new Error("Không có dữ liệu hợp lệ để import.");

    const existingSales = readSheetRows_(ss, "SALE");
    const ym = Utilities.formatDate(new Date(), "GMT+7", "yyyyMM");
    const fullPrefix = "SL-" + ym + "-";
    let maxNum = 0;
    existingSales.forEach(r => {
      const val = String(r.MA_SALE || "");
      if (val.indexOf(fullPrefix) === 0) {
        const suffix = parseInt(val.substring(fullPrefix.length), 10);
        if (!isNaN(suffix) && suffix > maxNum) maxNum = suffix;
      }
    });

    const nowStr = formatDateTime_(new Date());
    const activeCourses = getActiveCourseList_(ss);
    const validRecords = [];
    rows.forEach((payload) => {
      const branchCode = resolveBranchForCreate_(ctx, payload.CHI_NHANH);
      if (!branchCode || branchCode === "ALL" || branchCode.indexOf(",") !== -1) throw new Error("Thiếu mã chi nhánh hợp lệ.");
      assertBranchAccess_(ctx, branchCode);

      const hocPhi = Math.max(0, Number(payload.HOC_PHI) || 0);
      const discount = Math.max(0, Number(payload.DISCOUNT) || 0);
      const sauUuDai = Math.max(0, hocPhi - discount);
      const soThangRaw = payload.SO_THANG !== undefined && payload.SO_THANG !== "" ? payload.SO_THANG : payload.TONG_SO_BUOI;
      const soThang = Number(soThangRaw);
      if (isNaN(soThang) || soThang <= 0) throw new Error("Số tháng phải là số > 0.");
      const soBuoi = Math.max(0, Number(payload.SO_BUOI) || 0);
      maxNum += 1;
      const maSale = fullPrefix + String(maxNum).padStart(3, "0");

      const rec = {
        MA_SALE: maSale,
        CHI_NHANH: branchCode,
        NGAY: String(payload.NGAY || formatDate_(new Date())),
        TEN_HOC_SINH: String(payload.TEN_HOC_SINH || "").trim(),
        TRINH_DO: String(payload.TRINH_DO || payload.KHOA_HOC || "").trim(),
        TEN_PHU_HUYNH: String(payload.TEN_PHU_HUYNH || "").trim(),
        SO_DIEN_THOAI: String(payload.SO_DIEN_THOAI || "").trim(),
        DIA_CHI: String(payload.DIA_CHI || "").trim(),
        TRANG_THAI: String(payload.TRANG_THAI || "Đăng ký mới").trim(),
        KHUYEN_MAI: String(payload.KHUYEN_MAI || "").trim(),
        TONG_SO_BUOI: soThang,
        SO_BUOI: soBuoi,
        DON_VI: String(payload.DON_VI || "Tháng").trim() || "Tháng",
        HOC_PHI: hocPhi,
        DISCOUNT: discount,
        HOC_PHI_SAU_UU_DAI: sauUuDai,
        DA_THU: 0,
        NGAY_THU: "",
        THANG_THU: "",
        HINH_THUC_THANH_TOAN: normalizePaymentMethod_(payload.HINH_THUC_THANH_TOAN, "Chuyển khoản"),
        TRANG_THAI_GUI: "CHUA_GUI",
        NGUOI_TAO: ctx.user.TEN_DANG_NHAP,
        NGAY_TAO: nowStr,
        NGUOI_GUI: "",
        NGAY_GUI: "",
        GHI_CHU: String(payload.GHI_CHU || "").trim()
      };
      if (!rec.TEN_HOC_SINH) throw new Error("Thiếu Tên học sinh.");
      rec.TRINH_DO = resolveValidCourse_(activeCourses, rec.TRINH_DO, "");
      validRecords.push(rec);
    });

    appendRowsBulk_(ss, "SALE", validRecords);
    return {
      success: true,
      importedCount: validRecords.length,
      records: validRecords,
      message: "Đã import thành công " + validRecords.length + " bản ghi Sale!"
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

// ====================================================================
// 7. THU CRUD, ĐỒNG BỘ SANG SALE, HỦY PHIẾU & XUẤT LẠI
// ====================================================================
function recalculateSaleFromReceipts_(ss, maSale) {
  if (!maSale) return null;
  const sales = readSheetRows_(ss, "SALE");
  const sale = sales.find(s => s.MA_SALE === maSale);
  if (!sale) return null;

  const thuRows = readSheetRows_(ss, "THU").filter(
    t => t.MA_SALE === maSale && t.LOAI_THU === "KHACH_HANG" && t.TRANG_THAI_PHIEU !== "DA_HUY"
  );

  if (thuRows.length === 0) {
    sale.DA_THU = 0;
    sale.NGAY_THU = "";
    sale.THANG_THU = "";
  } else {
    let total = 0;
    let latestDate = "";
    const methods = {};
    thuRows.forEach(t => {
      total += (Number(t.SO_TIEN) || 0) + (Number(t.PHI_NGAN_HANG) || 0);
      const d = String(t.NGAY_THU || "");
      if (d >= latestDate) latestDate = d;
      if (t.HINH_THUC_THANH_TOAN) methods[t.HINH_THUC_THANH_TOAN] = true;
    });
    sale.DA_THU = total;
    sale.NGAY_THU = latestDate;
    if (latestDate && latestDate.length >= 7) {
      const parts = latestDate.split("-");
      sale.THANG_THU = parts[1] + "/" + parts[0];
    }
    const methodList = Object.keys(methods);
    if (methodList.length > 0) {
      sale.HINH_THUC_THANH_TOAN = methodList.join(" / ");
    }
  }
  upsertRowByPk_(ss, "SALE", "MA_SALE", sale);
  return sale;
}

function apiSaveThu(token, payload) {
  if (payload && Array.isArray(payload.__batchRows)) {
    return apiBatchImportThu(token, payload.__batchRows);
  }
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);

    const thuRows = readSheetRows_(ss, "THU");
    const isEdit = Boolean(payload.MA_PHIEU_THU && thuRows.some(t => t.MA_PHIEU_THU === payload.MA_PHIEU_THU));
    requirePerm_(ctx, "thu", isEdit ? "edit" : "create");

    const loaiThu = payload.LOAI_THU === "NOI_BO" ? "NOI_BO" : "KHACH_HANG";
    const phanLoaiThu = loaiThu === "KHACH_HANG"
      ? (payload.PHAN_LOAI_THU === "CONG_NO_KHAC" ? "CONG_NO_KHAC" : "HOC_PHI")
      : "";
    const maCongNoKhac = (loaiThu === "KHACH_HANG" && phanLoaiThu === "CONG_NO_KHAC")
      ? String(payload.MA_CONG_NO_KHAC || "").trim()
      : "";
    const soTien = Number(payload.SO_TIEN) || 0;
    const phiNganHang = Number(payload.PHI_NGAN_HANG) || 0;
    if (isNaN(soTien) || isNaN(phiNganHang) || (soTien === 0 && phiNganHang === 0)) {
      throw new Error("Số tiền thu hoặc phí ngân hàng phải khác 0.");
    }

    const canEditDate = Boolean(ctx.perms && ctx.perms.sale && ctx.perms.sale.editDate);
    const reqThuDate = String(payload.NGAY_THU || "").trim().slice(0, 10);
    const ngayThu = (canEditDate && reqThuDate)
      ? reqThuDate
      : formatDate_(new Date());
    const parts = ngayThu.split("-");
    const thangThu = parts.length >= 2 ? (parts[1] + "/" + parts[0]) : "";

    let branchCode = resolveBranchForCreate_(ctx, payload.CHI_NHANH);

    let maSale = "";
    let doiTuong = String(payload.DOI_TUONG || "").trim();
    let taiKhoanNoiBo = "";

    if (loaiThu === "KHACH_HANG") {
      maSale = String(payload.MA_SALE || "").trim();
      if (!maSale) throw new Error("Thu khách hàng bắt buộc chọn bản ghi Sale liên kết.");
      const sales = readSheetRows_(ss, "SALE");
      const linkedSale = sales.find(s => s.MA_SALE === maSale);
      if (!linkedSale) throw new Error("Không tìm thấy bản ghi Sale: " + maSale);
      assertBranchAccess_(ctx, linkedSale.CHI_NHANH);
      branchCode = linkedSale.CHI_NHANH;
      if (!doiTuong) {
        doiTuong = linkedSale.TEN_HOC_SINH + (linkedSale.TEN_PHU_HUYNH ? " (PH: " + linkedSale.TEN_PHU_HUYNH + ")" : "");
      }
    } else {
      taiKhoanNoiBo = String(payload.TAI_KHOAN_NOI_BO || "").trim();
      if (!taiKhoanNoiBo) throw new Error("Thu nội bộ bắt buộc chọn nhân sự từ Tài khoản.");
      const accounts = readSheetRows_(ss, "TAI_KHOAN");
      const staff = accounts.find(a => a.TEN_DANG_NHAP === taiKhoanNoiBo);
      if (!staff) throw new Error("Không tìm thấy tài khoản nhân sự: " + taiKhoanNoiBo);
      if (ctx.role.PHAM_VI !== "TONG" && !accountSharesBranch_(ctx, staff.CHI_NHANH)) {
        throw new Error("Bạn chỉ được chọn nhân sự nội bộ thuộc chi nhánh của mình (" + ctx.user.CHI_NHANH + ").");
      }
      doiTuong = staff.HO_TEN + " (" + staff.TEN_DANG_NHAP + ")";
      if (!branchCode || branchCode === "ALL") {
        const staffBranches = parseUserBranches_(staff.CHI_NHANH).filter(b => b !== "ALL");
        const matchedStaffBr = staffBranches.find(b => userHasBranch_(ctx, b));
        branchCode = matchedStaffBr || resolveBranchForCreate_(ctx, "");
      }
    }

    if (!branchCode || branchCode === "ALL" || branchCode.indexOf(",") !== -1) {
      throw new Error("Vui lòng chọn Chi nhánh cụ thể cho phiếu thu.");
    }
    assertBranchAccess_(ctx, branchCode);

    const hinhThuc = normalizePaymentMethod_(payload.HINH_THUC_THANH_TOAN, "Chuyển khoản");
    const banks = readSheetRows_(ss, "DM_NGAN_HANG");
    let bank = banks.find(b => b.MA_NGAN_HANG === payload.MA_NGAN_HANG);
    if (!bank && hinhThuc === "Tiền mặt") {
      bank = banks.find(b => b.LOAI_PHUONG_THUC === "TIEN_MAT") || { MA_NGAN_HANG: "TM_QUY", TEN_NGAN_HANG: "Tiền mặt tại quỹ", SO_TAI_KHOAN: "QUY-TM" };
    }
    if (!bank) throw new Error("Vui lòng chọn Tài khoản / Phương thức từ Danh mục Ngân hàng.");

    const nowStr = formatDateTime_(new Date());
    let record;
    let previousSale = "";

    if (isEdit) {
      const existing = thuRows.find(t => t.MA_PHIEU_THU === payload.MA_PHIEU_THU);
      assertBranchAccess_(ctx, existing.CHI_NHANH);
      if (existing.TRANG_THAI_PHIEU === "DA_HUY") {
        throw new Error("Phiếu thu đã hủy không thể chỉnh sửa.");
      }
      if (existing.TRANG_THAI_GUI === "DA_GUI") {
        throw new Error("Phiếu thu đã gửi! Chỉ người có quyền Trả trạng thái mới được mở khóa sửa.");
      }
      assertDateEditAllowed_(ctx, "thu", existing.NGAY_THU);
      previousSale = existing.MA_SALE;
      const editNgayThu = (canEditDate && reqThuDate) ? reqThuDate : existing.NGAY_THU;
      const editParts = String(editNgayThu || "").split("-");
      const editThangThu = editParts.length >= 2 ? (editParts[1] + "/" + editParts[0]) : existing.THANG_THU;
      record = Object.assign({}, existing, {
        LOAI_THU: loaiThu,
        CHI_NHANH: branchCode,
        NGAY_THU: editNgayThu,
        THANG_THU: editThangThu,
        MA_SALE: maSale,
        DOI_TUONG: doiTuong,
        TAI_KHOAN_NOI_BO: taiKhoanNoiBo,
        SO_TIEN: soTien,
        PHI_NGAN_HANG: phiNganHang,
        HINH_THUC_THANH_TOAN: hinhThuc,
        MA_NGAN_HANG: bank.MA_NGAN_HANG,
        TEN_NGAN_HANG: bank.TEN_NGAN_HANG,
        SO_TAI_KHOAN: bank.SO_TAI_KHOAN,
        NOI_DUNG: String(payload.NOI_DUNG || "").trim(),
        PHAN_LOAI_THU: phanLoaiThu,
        MA_CONG_NO_KHAC: maCongNoKhac
      });
    } else {
      const maPhieu = nextSequentialCode_(thuRows, "MA_PHIEU_THU", "PT");
      record = {
        MA_PHIEU_THU: maPhieu,
        LOAI_THU: loaiThu,
        CHI_NHANH: branchCode,
        NGAY_THU: ngayThu,
        THANG_THU: thangThu,
        MA_SALE: maSale,
        DOI_TUONG: doiTuong,
        TAI_KHOAN_NOI_BO: taiKhoanNoiBo,
        SO_TIEN: soTien,
        PHI_NGAN_HANG: phiNganHang,
        HINH_THUC_THANH_TOAN: hinhThuc,
        MA_NGAN_HANG: bank.MA_NGAN_HANG,
        TEN_NGAN_HANG: bank.TEN_NGAN_HANG,
        SO_TAI_KHOAN: bank.SO_TAI_KHOAN,
        NOI_DUNG: String(payload.NOI_DUNG || "").trim(),
        TRANG_THAI_GUI: "CHUA_GUI",
        TRANG_THAI_PHIEU: "HIEU_LUC",
        LY_DO_HUY: "",
        PHIEU_THU_THAY_THE_CHO: String(payload.PHIEU_THU_THAY_THE_CHO || "").trim(),
        NGUOI_TAO: ctx.user.TEN_DANG_NHAP,
        NGAY_TAO: nowStr,
        NGUOI_GUI: "",
        NGAY_GUI: "",
        NGUOI_HUY: "",
        NGAY_HUY: "",
        PHAN_LOAI_THU: phanLoaiThu,
        MA_CONG_NO_KHAC: maCongNoKhac
      };
    }

    upsertRowByPk_(ss, "THU", "MA_PHIEU_THU", record);
    const updatedSales = [];
    if (previousSale && previousSale !== maSale) {
      const sPrev = recalculateSaleFromReceipts_(ss, previousSale);
      if (sPrev) updatedSales.push(sPrev);
    }
    if (maSale) {
      const sCur = recalculateSaleFromReceipts_(ss, maSale);
      if (sCur) updatedSales.push(sCur);
    }

    return {
      success: true,
      message: isEdit ? "Đã cập nhật phiếu thu!" : "Đã lập phiếu thu thành công!",
      record: record,
      updatedSales: updatedSales
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiDeleteThu(token, maPhieuThu) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "thu", "delete");

    const thuRows = readSheetRows_(ss, "THU");
    const existing = thuRows.find(t => t.MA_PHIEU_THU === maPhieuThu);
    if (!existing) throw new Error("Không tìm thấy phiếu thu.");
    assertBranchAccess_(ctx, existing.CHI_NHANH);

    if (existing.TRANG_THAI_PHIEU === "DA_HUY") {
      throw new Error("Phiếu thu đã hủy được lưu vết lịch sử, không xóa khỏi hệ thống.");
    }
    if (existing.TRANG_THAI_GUI === "DA_GUI") {
      throw new Error("Phiếu thu đã gửi không thể xóa! Hãy dùng tính năng Hủy phiếu hoặc Trả trạng thái.");
    }
    assertDateEditAllowed_(ctx, "thu", existing.NGAY_THU);

    deleteRowByPk_(ss, "THU", "MA_PHIEU_THU", maPhieuThu);
    const updatedSales = [];
    if (existing.MA_SALE) {
      const s = recalculateSaleFromReceipts_(ss, existing.MA_SALE);
      if (s) updatedSales.push(s);
    }

    return { success: true, message: "Đã xóa phiếu thu!", deletedId: maPhieuThu, updatedSales: updatedSales };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiChangeThuStatus(token, maPhieuThu, targetStatus) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);

    const thuRows = readSheetRows_(ss, "THU");
    const existing = thuRows.find(t => t.MA_PHIEU_THU === maPhieuThu);
    if (!existing) throw new Error("Không tìm thấy phiếu thu.");
    assertBranchAccess_(ctx, existing.CHI_NHANH);

    if (existing.TRANG_THAI_PHIEU === "DA_HUY") {
      throw new Error("Phiếu thu đã hủy không thể thay đổi trạng thái gửi.");
    }

    const nowStr = formatDateTime_(new Date());
    if (targetStatus === "DA_GUI") {
      requirePerm_(ctx, "thu", "send");
      existing.TRANG_THAI_GUI = "DA_GUI";
      existing.NGUOI_GUI = ctx.user.TEN_DANG_NHAP;
      existing.NGAY_GUI = nowStr;
    } else if (targetStatus === "CHUA_GUI") {
      requirePerm_(ctx, "thu", "returnStatus");
      existing.TRANG_THAI_GUI = "CHUA_GUI";
      existing.NGUOI_GUI = "";
      existing.NGAY_GUI = "";
    } else {
      throw new Error("Trạng thái không hợp lệ.");
    }

    upsertRowByPk_(ss, "THU", "MA_PHIEU_THU", existing);
    return {
      success: true,
      record: existing,
      message: targetStatus === "DA_GUI" ? "Đã gửi và khóa phiếu thu!" : "Đã trả trạng thái phiếu thu về Chưa gửi!"
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiCancelThu(token, maPhieuThu, lyDoHuy) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "thu", "cancel");

    const thuRows = readSheetRows_(ss, "THU");
    const existing = thuRows.find(t => t.MA_PHIEU_THU === maPhieuThu);
    if (!existing) throw new Error("Không tìm thấy phiếu thu.");
    assertBranchAccess_(ctx, existing.CHI_NHANH);

    if (existing.TRANG_THAI_PHIEU === "DA_HUY") {
      throw new Error("Phiếu thu này đã được hủy trước đó.");
    }
    const reason = String(lyDoHuy || "").trim();
    if (!reason) throw new Error("Vui lòng nhập lý do hủy phiếu thu.");

    existing.TRANG_THAI_PHIEU = "DA_HUY";
    existing.LY_DO_HUY = reason;
    existing.NGUOI_HUY = ctx.user.TEN_DANG_NHAP;
    existing.NGAY_HUY = formatDateTime_(new Date());

    upsertRowByPk_(ss, "THU", "MA_PHIEU_THU", existing);
    const updatedSales = [];
    if (existing.MA_SALE) {
      const s = recalculateSaleFromReceipts_(ss, existing.MA_SALE);
      if (s) updatedSales.push(s);
    }

    return {
      success: true,
      record: existing,
      updatedSales: updatedSales,
      message: "Đã hủy phiếu thu (giữ nguyên lịch sử) và cập nhật lại công nợ Sale!"
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiBatchImportThu(token, rows) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "thu", "create");
    if (!Array.isArray(rows) || rows.length === 0) throw new Error("Không có dữ liệu hợp lệ để import.");

    const existingThu = readSheetRows_(ss, "THU");
    const sales = readSheetRows_(ss, "SALE");
    const banks = readSheetRows_(ss, "DM_NGAN_HANG");
    const accounts = readSheetRows_(ss, "TAI_KHOAN");

    const ym = Utilities.formatDate(new Date(), "GMT+7", "yyyyMM");
    const fullPrefix = "PT-" + ym + "-";
    let maxNum = 0;
    existingThu.forEach(r => {
      const val = String(r.MA_PHIEU_THU || "");
      if (val.indexOf(fullPrefix) === 0) {
        const suffix = parseInt(val.substring(fullPrefix.length), 10);
        if (!isNaN(suffix) && suffix > maxNum) maxNum = suffix;
      }
    });

    const nowStr = formatDateTime_(new Date());
    const validRecords = [];
    const affectedSaleMap = {};

    rows.forEach((payload) => {
      const loaiThu = payload.LOAI_THU === "NOI_BO" ? "NOI_BO" : "KHACH_HANG";
      const soTien = Number(payload.SO_TIEN) || 0;
      const phiNganHang = Math.max(0, Number(payload.PHI_NGAN_HANG) || 0);
      if (isNaN(soTien) || (soTien === 0 && phiNganHang === 0)) throw new Error("Số tiền thu phải khác 0.");

      const ngayThu = String(payload.NGAY_THU || formatDate_(new Date()));
      const parts = ngayThu.split("-");
      const thangThu = parts.length >= 2 ? (parts[1] + "/" + parts[0]) : "";

      let branchCode = resolveBranchForCreate_(ctx, payload.CHI_NHANH);
      let maSale = "";
      let doiTuong = String(payload.DOI_TUONG || "").trim();
      let taiKhoanNoiBo = "";

      if (loaiThu === "KHACH_HANG") {
        maSale = String(payload.MA_SALE || "").trim();
        const linkedSale = sales.find(s => s.MA_SALE === maSale);
        if (!linkedSale) throw new Error("Không tìm thấy mã Sale: " + maSale);
        assertBranchAccess_(ctx, linkedSale.CHI_NHANH);
        branchCode = linkedSale.CHI_NHANH;
        if (!doiTuong) {
          doiTuong = linkedSale.TEN_HOC_SINH + (linkedSale.TEN_PHU_HUYNH ? " (PH: " + linkedSale.TEN_PHU_HUYNH + ")" : "");
        }
        affectedSaleMap[maSale] = true;
      } else {
        taiKhoanNoiBo = String(payload.TAI_KHOAN_NOI_BO || "").trim();
        const staff = accounts.find(a => a.TEN_DANG_NHAP === taiKhoanNoiBo);
        if (!staff) throw new Error("Không tìm thấy tài khoản nội bộ: " + taiKhoanNoiBo);
        if (ctx.role.PHAM_VI !== "TONG" && !accountSharesBranch_(ctx, staff.CHI_NHANH)) {
          throw new Error("Nhân sự nội bộ không thuộc chi nhánh được phân quyền.");
        }
        doiTuong = staff.HO_TEN + " (" + staff.TEN_DANG_NHAP + ")";
        if (!branchCode || branchCode === "ALL") {
          const staffBranches = parseUserBranches_(staff.CHI_NHANH).filter(b => b !== "ALL");
          const matchedStaffBr = staffBranches.find(b => userHasBranch_(ctx, b));
          branchCode = matchedStaffBr || resolveBranchForCreate_(ctx, "");
        }
      }

      if (!branchCode || branchCode === "ALL" || branchCode.indexOf(",") !== -1) throw new Error("Thiếu chi nhánh hợp lệ.");
      assertBranchAccess_(ctx, branchCode);

      const hinhThuc = normalizePaymentMethod_(payload.HINH_THUC_THANH_TOAN, "Chuyển khoản");
      let bank = banks.find(b => b.MA_NGAN_HANG === payload.MA_NGAN_HANG);
      if (!bank && hinhThuc === "Tiền mặt") {
        bank = banks.find(b => b.LOAI_PHUONG_THUC === "TIEN_MAT") || { MA_NGAN_HANG: "TM_QUY", TEN_NGAN_HANG: "Tiền mặt tại quỹ", SO_TAI_KHOAN: "QUY-TM" };
      }
      if (!bank) throw new Error("Không tìm thấy mã ngân hàng: " + payload.MA_NGAN_HANG);

      maxNum += 1;
      const maPhieu = fullPrefix + String(maxNum).padStart(3, "0");

      validRecords.push({
        MA_PHIEU_THU: maPhieu,
        LOAI_THU: loaiThu,
        CHI_NHANH: branchCode,
        NGAY_THU: ngayThu,
        THANG_THU: thangThu,
        MA_SALE: maSale,
        DOI_TUONG: doiTuong,
        TAI_KHOAN_NOI_BO: taiKhoanNoiBo,
        SO_TIEN: soTien,
        PHI_NGAN_HANG: phiNganHang,
        HINH_THUC_THANH_TOAN: hinhThuc,
        MA_NGAN_HANG: bank.MA_NGAN_HANG,
        TEN_NGAN_HANG: bank.TEN_NGAN_HANG,
        SO_TAI_KHOAN: bank.SO_TAI_KHOAN,
        NOI_DUNG: String(payload.NOI_DUNG || "").trim(),
        TRANG_THAI_GUI: "CHUA_GUI",
        TRANG_THAI_PHIEU: "HIEU_LUC",
        LY_DO_HUY: "",
        PHIEU_THU_THAY_THE_CHO: "",
        NGUOI_TAO: ctx.user.TEN_DANG_NHAP,
        NGAY_TAO: nowStr,
        NGUOI_GUI: "",
        NGAY_GUI: "",
        NGUOI_HUY: "",
        NGAY_HUY: ""
      });
    });

    appendRowsBulk_(ss, "THU", validRecords);

    const updatedSales = [];
    Object.keys(affectedSaleMap).forEach(ms => {
      const s = recalculateSaleFromReceipts_(ss, ms);
      if (s) updatedSales.push(s);
    });

    return {
      success: true,
      importedCount: validRecords.length,
      records: validRecords,
      updatedSales: updatedSales,
      message: "Đã import thành công " + validRecords.length + " phiếu thu!"
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

// ====================================================================
// 7B. CÔNG NỢ KHÁC (BẢNG CON LIÊN KẾT SALE)
// ====================================================================
function apiSaveOtherDebt(token, payload) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);

    const maSale = String(payload.MA_SALE || "").trim();
    if (!maSale) throw new Error("Thiếu mã Sale liên kết.");
    const sales = readSheetRows_(ss, "SALE");
    const linkedSale = sales.find(s => s.MA_SALE === maSale);
    if (!linkedSale) throw new Error("Không tìm thấy bản ghi Sale: " + maSale);
    assertBranchAccess_(ctx, linkedSale.CHI_NHANH);

    const list = readSheetRows_(ss, "CONG_NO_KHAC");
    const existing = payload.ID ? list.find(d => d.ID === payload.ID) : null;
    const isEdit = Boolean(existing);

    if (isEdit) {
      requirePerm_(ctx, "sale", "edit");
      if (linkedSale.TRANG_THAI_GUI === "DA_GUI") {
        throw new Error("Bản ghi Sale đã gửi, không thể sửa Công nợ khác.");
      }
      assertDateEditAllowed_(ctx, "sale", linkedSale.NGAY);
    }

    const noiDung = String(payload.NOI_DUNG || "").trim();
    if (!noiDung) throw new Error("Vui lòng nhập Nội dung công nợ khác.");
    const soLuong = payload.SO_LUONG === "" || payload.SO_LUONG === undefined ? 1 : Number(payload.SO_LUONG);
    if (isNaN(soLuong) || soLuong <= 0) throw new Error("Số lượng phải > 0.");
    const donGia = Number(payload.DON_GIA);
    if (isNaN(donGia) || donGia <= 0) throw new Error("Đơn giá phải > 0.");
    const thanhTien = Math.round(soLuong * donGia);
    const ngayPhatSinh = String(payload.NGAY_PHAT_SINH || formatDate_(new Date())).slice(0, 10);

    const record = isEdit
      ? Object.assign({}, existing, {
          NGAY_PHAT_SINH: ngayPhatSinh,
          NOI_DUNG: noiDung,
          SO_LUONG: soLuong,
          DON_GIA: donGia,
          THANH_TIEN: thanhTien
        })
      : {
          ID: nextSequentialCode_(list, "ID", "CNK"),
          MA_SALE: maSale,
          CHI_NHANH: linkedSale.CHI_NHANH,
          NGAY_PHAT_SINH: ngayPhatSinh,
          NOI_DUNG: noiDung,
          SO_LUONG: soLuong,
          DON_GIA: donGia,
          THANH_TIEN: thanhTien,
          NGUOI_TAO: ctx.user.TEN_DANG_NHAP,
          NGAY_TAO: formatDateTime_(new Date())
        };

    upsertRowByPk_(ss, "CONG_NO_KHAC", "ID", record);
    return {
      success: true,
      record: record,
      message: isEdit ? "Đã cập nhật Công nợ khác!" : "Đã thêm Công nợ khác!"
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiDeleteOtherDebt(token, id) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "sale", "delete");

    const list = readSheetRows_(ss, "CONG_NO_KHAC");
    const existing = list.find(d => d.ID === id);
    if (!existing) throw new Error("Không tìm thấy khoản Công nợ khác.");

    const sales = readSheetRows_(ss, "SALE");
    const linkedSale = sales.find(s => s.MA_SALE === existing.MA_SALE);
    if (linkedSale) {
      assertBranchAccess_(ctx, linkedSale.CHI_NHANH);
      if (linkedSale.TRANG_THAI_GUI === "DA_GUI") {
        throw new Error("Bản ghi Sale đã gửi, không thể xóa Công nợ khác.");
      }
      assertDateEditAllowed_(ctx, "sale", linkedSale.NGAY);
    } else {
      assertBranchAccess_(ctx, existing.CHI_NHANH);
    }

    deleteRowByPk_(ss, "CONG_NO_KHAC", "ID", id);
    return { success: true, deletedId: id, message: "Đã xóa khoản Công nợ khác!" };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

// ====================================================================
// 8. DANH MỤC NGÂN HÀNG & CHI NHÁNH
// ====================================================================
function apiSaveBank(token, payload) {
  if (payload && Array.isArray(payload.__batchStatementRows)) {
    return apiBatchImportBankStatement(token, payload.__batchStatementRows);
  }
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    const banks = readSheetRows_(ss, "DM_NGAN_HANG");
    const existing = payload.MA_NGAN_HANG ? banks.find(b => b.MA_NGAN_HANG === payload.MA_NGAN_HANG) : null;
    const isEdit = Boolean(existing);
    requirePerm_(ctx, "ngan_hang", isEdit ? "edit" : "create");

    const canViewAllBanks = Boolean(ctx.perms && ctx.perms.ngan_hang && ctx.perms.ngan_hang.viewAll);
    if (!canViewAllBanks && existing && !userOwnsAllBankBranches_(ctx, existing.CHI_NHANH)) {
      throw new Error("Bạn chỉ được chỉnh sửa tài khoản ngân hàng thuộc toàn bộ chi nhánh trong phạm vi của mình.");
    }
    let branchCode = normalizeBranchList_(payload.CHI_NHANH);
    if (!branchCode && !canViewAllBanks) {
      branchCode = resolveBranchForCreate_(ctx, "");
    }
    if (!branchCode) {
      throw new Error("Vui lòng chọn ít nhất 1 Chi nhánh áp dụng cho tài khoản ngân hàng.");
    }
    if (!(ctx.role.PHAM_VI === "TONG" && canViewAllBanks)) {
      const invalidBranch = parseUserBranches_(branchCode).find(b => b.toUpperCase() === "ALL" || !userHasBranch_(ctx, b));
      if (invalidBranch) {
        throw new Error("Bạn không có quyền gán chi nhánh ngoài phạm vi (" + invalidBranch + ").");
      }
    }

    const record = {
      MA_NGAN_HANG: isEdit ? payload.MA_NGAN_HANG : ("NH_" + String(Date.now()).slice(-6)),
      LOAI_PHUONG_THUC: payload.LOAI_PHUONG_THUC === "TIEN_MAT" ? "TIEN_MAT" : "NGAN_HANG",
      TEN_NGAN_HANG: String(payload.TEN_NGAN_HANG || "").trim(),
      SO_TAI_KHOAN: String(payload.SO_TAI_KHOAN || "").trim(),
      CHU_TAI_KHOAN: String(payload.CHU_TAI_KHOAN || "").trim(),
      CHI_NHANH: branchCode,
      TRANG_THAI: payload.TRANG_THAI === "INACTIVE" ? "INACTIVE" : "ACTIVE",
      SO_DU_DAU_KY: Number(payload.SO_DU_DAU_KY) || 0
    };
    if (!record.TEN_NGAN_HANG) throw new Error("Vui lòng nhập Tên ngân hàng / Quỹ.");

    upsertRowByPk_(ss, "DM_NGAN_HANG", "MA_NGAN_HANG", record);
    return { success: true, message: "Đã lưu danh mục ngân hàng!", record: record };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiBatchImportBankStatement(token, rows) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "bao_cao", "view");
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error("Không có dữ liệu sao kê hợp lệ để import.");
    }

    const existingSk = readSheetRows_(ss, "SAO_KE_NGAN_HANG");
    const existingIds = {};
    existingSk.forEach(r => {
      const id = String(r.MA_GIAO_DICH || "").trim().toUpperCase();
      if (id) existingIds[id] = true;
    });

    const banks = readSheetRows_(ss, "DM_NGAN_HANG");
    const nowStr = formatDateTime_(new Date());
    const batchCode = "DC-" + Utilities.formatDate(new Date(), "GMT+7", "yyyyMMdd-HHmmss");
    const seenInFile = {};
    const validStatements = [];
    const dateBranchKeys = {};

    rows.forEach((payload) => {
      const maGd = String(payload.MA_GIAO_DICH || "").trim();
      const maGdUpper = maGd.toUpperCase();
      if (!maGd) throw new Error("Thiếu Mã giao dịch.");
      if (existingIds[maGdUpper]) throw new Error("Mã giao dịch đã tồn tại trong CSDL: " + maGd);
      if (seenInFile[maGdUpper]) throw new Error("Mã giao dịch bị trùng trong file import: " + maGd);
      seenInFile[maGdUpper] = true;

      const ngay = String(payload.NGAY_GIAO_DICH || "").trim();
      if (!ngay) throw new Error("Thiếu Ngày giao dịch cho mã: " + maGd);

      const branchCode = resolveBranchForCreate_(ctx, String(payload.CHI_NHANH || "").trim().toUpperCase()).toUpperCase();
      if (!branchCode || branchCode === "ALL" || branchCode.indexOf(",") !== -1) throw new Error("Chi nhánh không hợp lệ cho mã: " + maGd);
      assertBranchAccess_(ctx, branchCode);

      const soTien = Number(payload.SO_TIEN) || 0;
      if (soTien <= 0) throw new Error("Số tiền phải > 0 cho mã: " + maGd);

      const maNh = String(payload.MA_NGAN_HANG || "").trim();
      const bank = banks.find(b => b.MA_NGAN_HANG === maNh);
      if (!bank) throw new Error("Không tìm thấy mã ngân hàng: " + maNh);

      validStatements.push({
        MA_GIAO_DICH: maGd,
        NGAY_GIAO_DICH: ngay,
        CHI_NHANH: branchCode,
        MA_NGAN_HANG: bank.MA_NGAN_HANG,
        TEN_NGAN_HANG: bank.TEN_NGAN_HANG,
        SO_TIEN: soTien,
        NOI_DUNG: String(payload.NOI_DUNG || "").trim(),
        MA_DOT_DOI_CHIEU: batchCode,
        NGUOI_IMPORT: ctx.user.TEN_DANG_NHAP,
        NGAY_IMPORT: nowStr
      });

      dateBranchKeys[ngay + "|" + branchCode] = { ngay: ngay, chiNhanh: branchCode };
    });

    appendRowsBulk_(ss, "SAO_KE_NGAN_HANG", validStatements);

    // Đối chiếu theo từng ngày (+ chi nhánh) có mặt trong file import
    const allSk = existingSk.concat(validStatements);
    const thuValidCk = readSheetRows_(ss, "THU").filter(
      t => t.TRANG_THAI_PHIEU !== "DA_HUY" && t.HINH_THUC_THANH_TOAN === "Chuyển khoản"
    );

    const existingDc = readSheetRows_(ss, "DOI_CHIEU_SAO_KE");
    let dcSeq = existingDc.length;
    const newReconciliations = [];

    Object.keys(dateBranchKeys).sort().forEach((k) => {
      const info = dateBranchKeys[k];
      const daySk = allSk.filter(s => String(s.NGAY_GIAO_DICH) === info.ngay && s.CHI_NHANH === info.chiNhanh);
      const dayThu = thuValidCk.filter(t => String(t.NGAY_THU) === info.ngay && t.CHI_NHANH === info.chiNhanh);

      const tienSaoKe = daySk.reduce((sum, r) => sum + (Number(r.SO_TIEN) || 0), 0);
      const tienThuApp = dayThu.reduce((sum, r) => sum + (Number(r.SO_TIEN) || 0), 0);
      const chenhLech = tienSaoKe - tienThuApp;

      let status = "KHOP";
      if (chenhLech > 0) status = "LECH_THUA_SAO_KE";
      else if (chenhLech < 0) status = "LECH_THIEU_SAO_KE";

      dcSeq += 1;
      newReconciliations.push({
        MA_DOI_CHIEU: "REC-" + Utilities.formatDate(new Date(), "GMT+7", "yyyyMMdd") + "-" + String(dcSeq).padStart(4, "0"),
        MA_DOT_DOI_CHIEU: batchCode,
        NGAY_DOI_CHIEU: info.ngay,
        CHI_NHANH: info.chiNhanh,
        TIEN_THU_APP: tienThuApp,
        TIEN_SAO_KE: tienSaoKe,
        CHENH_LECH: chenhLech,
        TRANG_THAI_KHOP: status,
        SO_GD_SAO_KE: daySk.length,
        SO_PHIEU_THU: dayThu.length,
        NGUOI_THUC_HIEN: ctx.user.TEN_DANG_NHAP,
        NGAY_THUC_HIEN: nowStr,
        GHI_CHU: status === "KHOP"
          ? "Khớp 100% giữa Thu CK trên App và Sao kê NH"
          : (chenhLech > 0 ? "Sao kê NH nhiều hơn App " + chenhLech : "App thu nhiều hơn Sao kê NH " + Math.abs(chenhLech))
      });
    });

    appendRowsBulk_(ss, "DOI_CHIEU_SAO_KE", newReconciliations);

    return {
      success: true,
      importedCount: validStatements.length,
      statements: validStatements,
      reconciliations: newReconciliations,
      message: "Đã import " + validStatements.length + " giao dịch và đối chiếu " + newReconciliations.length + " ngày!"
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiDeleteBank(token, maNganHang) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "ngan_hang", "delete");
    const canViewAllBanks = Boolean(ctx.perms && ctx.perms.ngan_hang && ctx.perms.ngan_hang.viewAll);
    if (!canViewAllBanks) {
      const banks = readSheetRows_(ss, "DM_NGAN_HANG");
      const existing = banks.find(b => b.MA_NGAN_HANG === maNganHang);
      if (existing && !userOwnsAllBankBranches_(ctx, existing.CHI_NHANH)) {
        throw new Error("Bạn chỉ được xóa tài khoản ngân hàng thuộc toàn bộ chi nhánh trong phạm vi của mình.");
      }
    }
    deleteRowByPk_(ss, "DM_NGAN_HANG", "MA_NGAN_HANG", maNganHang);
    return { success: true, message: "Đã xóa tài khoản ngân hàng!", deletedId: maNganHang };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Chạy trực tiếp trong Apps Script Editor để gom các dòng trùng
 * (cùng TEN_NGAN_HANG + SO_TAI_KHOAN, loại NGAN_HANG có STK khác rỗng) trên DM_NGAN_HANG,
 * tổng hợp CHI_NHANH và cập nhật lại khóa ngoại MA_NGAN_HANG ở THU / CHI / SAO_KE / BIEN_DONG.
 */
function mergeDuplicateBanks() {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const { ss } = getDb_();
    const bankSheet = ss.getSheetByName("DM_NGAN_HANG");
    if (!bankSheet) throw new Error("Không tìm thấy sheet DM_NGAN_HANG.");

    const rawValues = bankSheet.getDataRange().getValues();
    if (rawValues.length <= 2) {
      Logger.log("DM_NGAN_HANG không có đủ dòng để gom.");
      return { mergedGroups: 0, removedRows: 0 };
    }
    const headers = rawValues[0].map(String);
    const rows = readSheetRows_(ss, "DM_NGAN_HANG");

    const groups = {};
    const orderedOutput = [];
    const idRemap = {};
    const primaryById = {};
    const mergeDetails = [];

    rows.forEach(r => {
      const loai = String(r.LOAI_PHUONG_THUC || "").trim().toUpperCase();
      const stkNorm = normalizeAccountNo_(r.SO_TAI_KHOAN);
      const bankNameNorm = String(r.TEN_NGAN_HANG || "").trim().toLowerCase();

      // Chỉ gom loại NGAN_HANG có số tài khoản khác rỗng; giữ nguyên TIEN_MAT
      if (loai !== "NGAN_HANG" || !stkNorm || !bankNameNorm) {
        orderedOutput.push(r);
        return;
      }

      const key = bankNameNorm + "|" + stkNorm;
      if (!groups[key]) {
        const primary = Object.assign({}, r);
        groups[key] = { primary: primary, members: [r] };
        orderedOutput.push(primary);
      } else {
        groups[key].members.push(r);
      }
    });

    let mergedGroups = 0;
    let removedRows = 0;

    Object.keys(groups).forEach(key => {
      const g = groups[key];
      if (g.members.length <= 1) return;
      mergedGroups += 1;
      removedRows += g.members.length - 1;

      const primary = g.primary;
      const allBranches = g.members.map(m => m.CHI_NHANH).join(",");
      primary.CHI_NHANH = normalizeBranchList_(allBranches) || primary.CHI_NHANH;

      const firstPositiveOpening = g.members.find(m => Number(m.SO_DU_DAU_KY) > 0);
      const firstNonZeroOpening = firstPositiveOpening || g.members.find(m => Number(m.SO_DU_DAU_KY) !== 0);
      primary.SO_DU_DAU_KY = firstNonZeroOpening ? Number(firstNonZeroOpening.SO_DU_DAU_KY) : 0;

      const firstOwner = g.members.find(m => String(m.CHU_TAI_KHOAN || "").trim() !== "");
      if (firstOwner) primary.CHU_TAI_KHOAN = String(firstOwner.CHU_TAI_KHOAN).trim();

      primary.TRANG_THAI = g.members.some(m => String(m.TRANG_THAI || "").toUpperCase() !== "INACTIVE")
        ? "ACTIVE"
        : "INACTIVE";

      primaryById[primary.MA_NGAN_HANG] = primary;
      const mergedIds = [];
      g.members.slice(1).forEach(m => {
        if (m.MA_NGAN_HANG && m.MA_NGAN_HANG !== primary.MA_NGAN_HANG) {
          idRemap[String(m.MA_NGAN_HANG).trim()] = String(primary.MA_NGAN_HANG).trim();
          mergedIds.push(m.MA_NGAN_HANG);
        }
      });

      mergeDetails.push(
        primary.TEN_NGAN_HANG + " (" + primary.SO_TAI_KHOAN + "): giữ " + primary.MA_NGAN_HANG +
        " <- gom [" + mergedIds.join(", ") + "] => CHI_NHANH=" + primary.CHI_NHANH +
        ", SO_DU_DAU_KY=" + primary.SO_DU_DAU_KY
      );
    });

    if (mergedGroups === 0) {
      Logger.log("Không có tài khoản ngân hàng nào bị trùng để gom.");
      return { mergedGroups: 0, removedRows: 0 };
    }

    // 1. Ghi lại dữ liệu đã gom vào DM_NGAN_HANG (giữ nguyên dòng tiêu đề)
    const outMatrix = orderedOutput.map(rec =>
      headers.map(h => (rec[h] !== undefined && rec[h] !== null ? rec[h] : ""))
    );
    const oldDataRowCount = rawValues.length - 1;
    if (outMatrix.length > 0) {
      bankSheet.getRange(2, 1, outMatrix.length, headers.length).setValues(outMatrix);
    }
    if (oldDataRowCount > outMatrix.length) {
      bankSheet.deleteRows(2 + outMatrix.length, oldDataRowCount - outMatrix.length);
    }

    // 2. Cập nhật khóa ngoại MA_NGAN_HANG trên các bảng liên quan
    const refSheets = ["THU", "CHI", "SAO_KE_NGAN_HANG", "BIEN_DONG_NGAN_HANG"];
    const refStats = {};

    refSheets.forEach(shName => {
      const sh = ss.getSheetByName(shName);
      if (!sh || sh.getLastRow() <= 1) {
        refStats[shName] = 0;
        return;
      }
      const lastRow = sh.getLastRow();
      const lastCol = sh.getLastColumn();
      const shHeaders = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(String);
      const bankIdColIdx = shHeaders.indexOf("MA_NGAN_HANG");
      if (bankIdColIdx === -1) {
        refStats[shName] = 0;
        return;
      }

      const idRange = sh.getRange(2, bankIdColIdx + 1, lastRow - 1, 1);
      const idVals = idRange.getValues();
      let updatedCount = 0;

      for (let i = 0; i < idVals.length; i++) {
        const curId = String(idVals[i][0] || "").trim();
        if (curId && idRemap[curId]) {
          idVals[i][0] = idRemap[curId];
          updatedCount += 1;
        }
      }
      if (updatedCount > 0) {
        idRange.setValues(idVals);
      }

      // Đồng bộ lại CHI_NHANH trên BIEN_DONG_NGAN_HANG cho các tài khoản vừa được gom chi nhánh
      if (shName === "BIEN_DONG_NGAN_HANG") {
        const brColIdx = shHeaders.indexOf("CHI_NHANH");
        if (brColIdx !== -1) {
          const brRange = sh.getRange(2, brColIdx + 1, lastRow - 1, 1);
          const brVals = brRange.getValues();
          let brChanged = false;
          for (let i = 0; i < idVals.length; i++) {
            const finalId = String(idVals[i][0] || "").trim();
            if (finalId && primaryById[finalId]) {
              const targetBr = primaryById[finalId].CHI_NHANH;
              if (String(brVals[i][0] || "").trim() !== targetBr) {
                brVals[i][0] = targetBr;
                brChanged = true;
              }
            }
          }
          if (brChanged) brRange.setValues(brVals);
        }
      }

      refStats[shName] = updatedCount;
    });

    Logger.log("=== HOÀN TẤT GOM TÀI KHOẢN NGÂN HÀNG TRÙNG ===");
    Logger.log("Số nhóm đã gom: " + mergedGroups + " | Số dòng trùng đã xóa: " + removedRows + " | Còn lại: " + outMatrix.length + " dòng.");
    mergeDetails.forEach(line => Logger.log(" - " + line));
    Logger.log("Đã cập nhật MA_NGAN_HANG trên các bảng: " + JSON.stringify(refStats));

    return {
      mergedGroups: mergedGroups,
      removedRows: removedRows,
      remainingRows: outMatrix.length,
      refStats: refStats
    };
  } finally {
    lock.releaseLock();
  }
}

function apiSaveBranch(token, payload) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    if (ctx.role.PHAM_VI !== "TONG") {
      throw new Error("Chỉ quản trị / quản lý Tổng mới có quyền quản lý danh mục Chi nhánh.");
    }
    const maCn = String(payload.MA_CHI_NHANH || "").trim().toUpperCase();
    if (!maCn) throw new Error("Mã chi nhánh không được để trống.");
    const branches = readSheetRows_(ss, "CHI_NHANH");
    const isEdit = branches.some(b => b.MA_CHI_NHANH === maCn);
    requirePerm_(ctx, "dm_chi_nhanh", isEdit ? "edit" : "create");
    const record = {
      MA_CHI_NHANH: maCn,
      TEN_CHI_NHANH: String(payload.TEN_CHI_NHANH || "").trim(),
      DIA_CHI: String(payload.DIA_CHI || "").trim(),
      SO_DIEN_THOAI: String(payload.SO_DIEN_THOAI || "").trim(),
      TRANG_THAI: payload.TRANG_THAI === "INACTIVE" ? "INACTIVE" : "ACTIVE"
    };
    if (!record.TEN_CHI_NHANH) throw new Error("Tên chi nhánh không được để trống.");
    upsertRowByPk_(ss, "CHI_NHANH", "MA_CHI_NHANH", record);
    return { success: true, message: "Đã lưu thông tin chi nhánh!", record: record };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiSaveSelectOption(token, payload) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    const list = readSheetRows_(ss, "DM_LUA_CHON");
    const isEdit = Boolean(payload.MA_DANH_MUC && list.some(o => o.MA_DANH_MUC === payload.MA_DANH_MUC));
    requirePerm_(ctx, "dm_lua_chon", isEdit ? "edit" : "create");

    const allowedTypes = ["TRINH_DO", "DON_VI", "TEN_NGAN_HANG", "CHU_TAI_KHOAN"];
    const loai = String(payload.LOAI_DANH_MUC || "").trim();
    if (allowedTypes.indexOf(loai) === -1) {
      throw new Error("Loại danh mục không hợp lệ.");
    }
    const giaTri = String(payload.GIA_TRI || "").trim();
    if (!giaTri) throw new Error("Vui lòng nhập Giá trị danh mục.");

    const record = {
      MA_DANH_MUC: isEdit ? payload.MA_DANH_MUC : ("OPT_" + String(Date.now()).slice(-7) + Math.floor(Math.random() * 90 + 10)),
      LOAI_DANH_MUC: loai,
      GIA_TRI: giaTri,
      TRANG_THAI: payload.TRANG_THAI === "INACTIVE" ? "INACTIVE" : "ACTIVE",
      GHI_CHU: String(payload.GHI_CHU || "").trim()
    };

    upsertRowByPk_(ss, "DM_LUA_CHON", "MA_DANH_MUC", record);
    return { success: true, message: isEdit ? "Đã cập nhật danh mục chọn!" : "Đã thêm mới danh mục chọn!", record: record };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiDeleteSelectOption(token, maDanhMuc) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "dm_lua_chon", "delete");
    deleteRowByPk_(ss, "DM_LUA_CHON", "MA_DANH_MUC", maDanhMuc);
    return { success: true, message: "Đã xóa mục khỏi Danh mục chọn!", deletedId: maDanhMuc };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

// ====================================================================
// 9. TÀI KHOẢN & PHÂN QUYỀN
// ====================================================================
function apiSaveAccount(token, payload) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);

    const accounts = readSheetRows_(ss, "TAI_KHOAN");
    const username = String(payload.TEN_DANG_NHAP || "").trim();
    if (!username) throw new Error("Tên đăng nhập không được để trống.");

    const existing = accounts.find(a => a.TEN_DANG_NHAP.toLowerCase() === username.toLowerCase());
    requirePerm_(ctx, "tai_khoan", existing ? "edit" : "create");

    let branchCode = normalizeBranchList_(payload.CHI_NHANH);
    if (!branchCode && ctx.role.PHAM_VI !== "TONG") {
      branchCode = resolveBranchForCreate_(ctx, "");
    }
    if (!branchCode) throw new Error("Vui lòng chọn ít nhất 1 Chi nhánh cho tài khoản.");
    if (ctx.role.PHAM_VI !== "TONG") {
      const invalidBranch = parseUserBranches_(branchCode).find(b => b === "ALL" || !userHasBranch_(ctx, b));
      if (invalidBranch) {
        throw new Error("Bạn không có quyền gán chi nhánh ngoài phạm vi (" + invalidBranch + ").");
      }
    }

    const roles = readSheetRows_(ss, "PHAN_QUYEN");
    const targetRole = roles.find(r => r.MA_NHOM === payload.MA_NHOM_QUYEN);
    if (!targetRole) throw new Error("Nhóm quyền không tồn tại.");
    if (ctx.role.PHAM_VI !== "TONG" && targetRole.PHAM_VI === "TONG") {
      throw new Error("Bạn không thể cấp nhóm quyền Tổng.");
    }
    const isAdminRole = ctx.role.MA_NHOM === "ADMIN";
    const keepingUnchangedRole = Boolean(existing && existing.MA_NHOM_QUYEN === targetRole.MA_NHOM);
    if (!isAdminRole && !keepingUnchangedRole && !isRoleSelectable_(targetRole.DUOC_PHEP_CHON)) {
      throw new Error("Nhóm quyền \"" + targetRole.TEN_NHOM + "\" hiện không được phép chọn.");
    }

    let passHash = existing ? existing.MAT_KHAU_HASH : "";
    const newPass = String(payload.MAT_KHAU || "").trim();
    if (!existing && !newPass) throw new Error("Vui lòng nhập mật khẩu cho tài khoản mới.");
    if (newPass) passHash = sha256Hex_(newPass);

    const record = Object.assign({}, existing || {}, {
      TEN_DANG_NHAP: existing ? existing.TEN_DANG_NHAP : username,
      MAT_KHAU_HASH: passHash,
      HO_TEN: String(payload.HO_TEN || "").trim(),
      SO_DIEN_THOAI: String(payload.SO_DIEN_THOAI || "").trim(),
      EMAIL: String(payload.EMAIL || "").trim(),
      CHI_NHANH: branchCode,
      MA_NHOM_QUYEN: String(payload.MA_NHOM_QUYEN || "").trim(),
      TRANG_THAI: payload.TRANG_THAI === "LOCKED" ? "LOCKED" : "ACTIVE",
      NGAY_TAO: existing ? existing.NGAY_TAO : formatDate_(new Date()),
      DIA_CHI: payload.DIA_CHI !== undefined ? String(payload.DIA_CHI || "").trim() : (existing ? (existing.DIA_CHI || "") : ""),
      NGAY_SINH: payload.NGAY_SINH !== undefined ? String(payload.NGAY_SINH || "").trim() : (existing ? (existing.NGAY_SINH || "") : ""),
      DIA_CHI_KHAI_SINH: payload.DIA_CHI_KHAI_SINH !== undefined ? String(payload.DIA_CHI_KHAI_SINH || "").trim() : (existing ? (existing.DIA_CHI_KHAI_SINH || "") : ""),
      CHUC_DANH: payload.CHUC_DANH !== undefined ? String(payload.CHUC_DANH || "").trim() : (existing ? (existing.CHUC_DANH || "") : ""),
      TINH_TRANG_LAM_VIEC: payload.TINH_TRANG_LAM_VIEC !== undefined ? String(payload.TINH_TRANG_LAM_VIEC || "Đang làm việc").trim() : (existing ? (existing.TINH_TRANG_LAM_VIEC || "Đang làm việc") : "Đang làm việc"),
      NGAY_KY_HD: payload.NGAY_KY_HD !== undefined ? String(payload.NGAY_KY_HD || "").trim() : (existing ? (existing.NGAY_KY_HD || "") : ""),
      SO_HDLD: payload.SO_HDLD !== undefined ? String(payload.SO_HDLD || "").trim() : (existing ? (existing.SO_HDLD || "") : ""),
      GIOI_TINH: payload.GIOI_TINH !== undefined ? String(payload.GIOI_TINH || "").trim() : (existing ? (existing.GIOI_TINH || "") : ""),
      SO_CCCD: payload.SO_CCCD !== undefined ? String(payload.SO_CCCD || "").trim() : (existing ? (existing.SO_CCCD || "") : ""),
      MA_SO_BHXH: payload.MA_SO_BHXH !== undefined ? String(payload.MA_SO_BHXH || "").trim() : (existing ? (existing.MA_SO_BHXH || "") : ""),
      NOI_KCB_BAN_DAU: payload.NOI_KCB_BAN_DAU !== undefined ? String(payload.NOI_KCB_BAN_DAU || "").trim() : (existing ? (existing.NOI_KCB_BAN_DAU || "") : ""),
      LUONG_DONG_BHXH: payload.LUONG_DONG_BHXH !== undefined ? (Math.max(0, Number(payload.LUONG_DONG_BHXH) || 0)) : (existing ? (Number(existing.LUONG_DONG_BHXH) || 0) : 0),
      THANG_BAO_TANG: payload.THANG_BAO_TANG !== undefined ? String(payload.THANG_BAO_TANG || "").trim() : (existing ? (existing.THANG_BAO_TANG || "") : ""),
      THANG_BAO_GIAM: payload.THANG_BAO_GIAM !== undefined ? String(payload.THANG_BAO_GIAM || "").trim() : (existing ? (existing.THANG_BAO_GIAM || "") : ""),
      TRANG_THAI_BHXH: payload.TRANG_THAI_BHXH !== undefined ? String(payload.TRANG_THAI_BHXH || "").trim() : (existing ? (existing.TRANG_THAI_BHXH || "") : ""),
      FILE_HO_SO: payload.FILE_HO_SO !== undefined ? String(payload.FILE_HO_SO || "").trim() : (existing ? (existing.FILE_HO_SO || "") : ""),
      GHI_CHU_BHXH: payload.GHI_CHU_BHXH !== undefined ? String(payload.GHI_CHU_BHXH || "").trim() : (existing ? (existing.GHI_CHU_BHXH || "") : ""),
      LUONG_CO_BAN_NGAY: payload.LUONG_CO_BAN_NGAY !== undefined ? (Math.max(0, Number(payload.LUONG_CO_BAN_NGAY) || 0)) : (existing ? (Number(existing.LUONG_CO_BAN_NGAY) || 0) : 0),
      PHAN_TRAM_THUE: payload.PHAN_TRAM_THUE !== undefined ? (Math.max(0, Math.min(100, Number(payload.PHAN_TRAM_THUE) || 0))) : (existing ? (Number(existing.PHAN_TRAM_THUE) || 0) : 0),
      GIO_VAO_CHUAN: payload.GIO_VAO_CHUAN !== undefined ? String(payload.GIO_VAO_CHUAN || "").trim() : (existing ? (existing.GIO_VAO_CHUAN || "") : ""),
      GIO_RA_CHUAN: payload.GIO_RA_CHUAN !== undefined ? String(payload.GIO_RA_CHUAN || "").trim() : (existing ? (existing.GIO_RA_CHUAN || "") : ""),
      PHUT_CHO_PHEP_TRE: payload.PHUT_CHO_PHEP_TRE !== undefined ? (payload.PHUT_CHO_PHEP_TRE === "" ? "" : Math.max(0, Number(payload.PHUT_CHO_PHEP_TRE) || 0)) : (existing ? existing.PHUT_CHO_PHEP_TRE : ""),
      PHUT_CHO_PHEP_SOM: payload.PHUT_CHO_PHEP_SOM !== undefined ? (payload.PHUT_CHO_PHEP_SOM === "" ? "" : Math.max(0, Number(payload.PHUT_CHO_PHEP_SOM) || 0)) : (existing ? existing.PHUT_CHO_PHEP_SOM : ""),
      PHAT_DI_MUON: payload.PHAT_DI_MUON !== undefined ? (payload.PHAT_DI_MUON === "" ? "" : Math.max(0, Number(payload.PHAT_DI_MUON) || 0)) : (existing ? existing.PHAT_DI_MUON : ""),
      FACE_DESCRIPTOR_JSON: existing ? (existing.FACE_DESCRIPTOR_JSON || "") : ""
    });
    if (!record.HO_TEN) throw new Error("Vui lòng nhập Họ và tên.");
    if (!record.MA_NHOM_QUYEN) throw new Error("Vui lòng chọn Nhóm quyền.");

    upsertRowByPk_(ss, "TAI_KHOAN", "TEN_DANG_NHAP", record);
    return { success: true, message: existing ? "Đã cập nhật nhân sự / tài khoản!" : "Đã tạo tài khoản mới!", record: mapSafeAccount_(record) };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiDeleteAccount(token, username) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "tai_khoan", "delete");

    if (String(username) === ctx.user.TEN_DANG_NHAP) {
      throw new Error("Không thể tự xóa tài khoản đang đăng nhập.");
    }
    const accounts = readSheetRows_(ss, "TAI_KHOAN");
    const target = accounts.find(a => a.TEN_DANG_NHAP === username);
    if (!target) throw new Error("Không tìm thấy tài khoản.");
    if (ctx.role.PHAM_VI !== "TONG") {
      const targetBranches = parseUserBranches_(target.CHI_NHANH);
      if (!targetBranches.length || targetBranches.some(b => b === "ALL" || !userHasBranch_(ctx, b))) {
        throw new Error("Bạn không có quyền xóa tài khoản thuộc chi nhánh ngoài phạm vi (" + target.CHI_NHANH + ").");
      }
    }
    deleteRowByPk_(ss, "TAI_KHOAN", "TEN_DANG_NHAP", target.TEN_DANG_NHAP);
    return { success: true, message: "Đã xóa tài khoản " + target.TEN_DANG_NHAP };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiSaveRole(token, payload) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    ensureSheetColumns_(ss, "PHAN_QUYEN");
    const ctx = getAuthContext_(ss, token);
    if (ctx.role.PHAM_VI !== "TONG") {
      throw new Error("Chỉ nhóm quyền cấp Tổng mới được cấu hình Phân quyền.");
    }

    const roles = readSheetRows_(ss, "PHAN_QUYEN");
    const maNhom = String(payload.MA_NHOM || "").trim().toUpperCase();
    if (!maNhom) throw new Error("Mã nhóm quyền không được để trống.");
    const isEdit = roles.some(r => r.MA_NHOM === maNhom);
    requirePerm_(ctx, "phan_quyen", isEdit ? "edit" : "create");

    const record = {
      MA_NHOM: maNhom,
      TEN_NHOM: String(payload.TEN_NHOM || "").trim(),
      PHAM_VI: payload.PHAM_VI === "TONG" ? "TONG" : "CHI_NHANH",
      QUYEN_CHI_TIET_JSON: JSON.stringify(payload.QUYEN_CHI_TIET || {}),
      MO_TA: String(payload.MO_TA || "").trim(),
      DUOC_PHEP_CHON: payload.DUOC_PHEP_CHON !== false
    };
    if (!record.TEN_NHOM) throw new Error("Tên nhóm quyền không được để trống.");

    upsertRowByPk_(ss, "PHAN_QUYEN", "MA_NHOM", record);
    return {
      success: true,
      message: "Đã lưu cấu hình nhóm quyền " + record.TEN_NHOM + "!",
      record: {
        MA_NHOM: record.MA_NHOM,
        TEN_NHOM: record.TEN_NHOM,
        PHAM_VI: record.PHAM_VI,
        QUYEN_CHI_TIET: parseRolePermissions_(record.QUYEN_CHI_TIET_JSON, record.MA_NHOM, record.PHAM_VI),
        MO_TA: record.MO_TA,
        DUOC_PHEP_CHON: record.DUOC_PHEP_CHON
      }
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiDeleteRole(token, maNhom) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    if (ctx.role.PHAM_VI !== "TONG") throw new Error("Không có quyền xóa nhóm quyền.");
    requirePerm_(ctx, "phan_quyen", "delete");
    if (maNhom === "ADMIN") throw new Error("Không thể xóa nhóm quyền mặc định ADMIN.");

    const accounts = readSheetRows_(ss, "TAI_KHOAN");
    if (accounts.some(a => a.MA_NHOM_QUYEN === maNhom)) {
      throw new Error("Đang có tài khoản sử dụng nhóm quyền này. Hãy chuyển tài khoản sang nhóm khác trước khi xóa.");
    }

    deleteRowByPk_(ss, "PHAN_QUYEN", "MA_NHOM", maNhom);
    return { success: true, message: "Đã xóa nhóm quyền " + maNhom };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}


// ====================================================================
// 10. MODULE CHI (TẠO MỚI -> CHỜ PHÊ DUYỆT -> ĐÃ DUYỆT -> ĐÃ CHI)
// ====================================================================
function apiSaveChi(token, payload) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);

    const chiRows = readSheetRows_(ss, "CHI");
    const existing = payload.MA_PHIEU_CHI ? chiRows.find(c => c.MA_PHIEU_CHI === payload.MA_PHIEU_CHI) : null;
    const isEdit = Boolean(existing);
    requirePerm_(ctx, "chi", isEdit ? "edit" : "create");

    if (isEdit) {
      assertBranchAccess_(ctx, existing.CHI_NHANH);
      if (existing.TRANG_THAI !== "TAO_MOI") {
        throw new Error("Chỉ được chỉnh sửa phiếu chi ở trạng thái Tạo mới.");
      }
    }

    const soTien = Number(payload.SO_TIEN) || 0;
    if (isNaN(soTien) || soTien <= 0) throw new Error("Số tiền chi phải > 0.");
    const noiDung = String(payload.NOI_DUNG || "").trim();
    if (!noiDung) throw new Error("Vui lòng nhập Nội dung chi.");

    const hinhThucRaw = String(payload.HINH_THUC || "KHAC").trim().toUpperCase();
    const hinhThuc = (hinhThucRaw === "THUONG" || hinhThucRaw === "UNG") ? hinhThucRaw : "KHAC";

    const ngayChi = String(payload.NGAY_CHI || formatDate_(new Date())).trim().slice(0, 10);
    const dParts = ngayChi.split("-");
    const thangChi = dParts.length >= 2 ? (dParts[1] + "/" + dParts[0]) : "";

    let branchCode = resolveBranchForCreate_(ctx, payload.CHI_NHANH);
    const accounts = readSheetRows_(ss, "TAI_KHOAN");
    const nguoiNhan = String(payload.NGUOI_NHAN || "").trim();
    let tenNguoiNhan = String(payload.TEN_NGUOI_NHAN || "").trim();
    if (nguoiNhan) {
      const staff = accounts.find(a => a.TEN_DANG_NHAP === nguoiNhan);
      if (!staff) throw new Error("Không tìm thấy nhân sự nhận tiền: " + nguoiNhan);
      tenNguoiNhan = staff.HO_TEN + " (" + staff.TEN_DANG_NHAP + ")";
      if (!branchCode || branchCode === "ALL") {
        const sb = parseUserBranches_(staff.CHI_NHANH).filter(b => b !== "ALL");
        branchCode = sb[0] || resolveBranchForCreate_(ctx, "");
      }
    } else if (hinhThuc === "THUONG" || hinhThuc === "UNG") {
      throw new Error("Phiếu chi Thưởng / Ứng bắt buộc chọn Người nhận (Nhân sự) để tính vào lương.");
    }

    if (!branchCode || branchCode === "ALL" || branchCode.indexOf(",") !== -1) {
      throw new Error("Vui lòng chọn Chi nhánh cụ thể cho phiếu chi.");
    }
    assertBranchAccess_(ctx, branchCode);

    const banks = readSheetRows_(ss, "DM_NGAN_HANG");
    const maNh = String(payload.MA_NGAN_HANG || "").trim();
    const bank = maNh ? banks.find(b => b.MA_NGAN_HANG === maNh) : null;
    if (maNh && !bank) throw new Error("Không tìm thấy tài khoản ngân hàng: " + maNh);

    const nowStr = formatDateTime_(new Date());
    const initStatus = payload.GUI_DUYET_NGAY && ctx.perms.chi && ctx.perms.chi.submit ? "CHO_DUYET" : "TAO_MOI";

    const record = isEdit
      ? Object.assign({}, existing, {
          CHI_NHANH: branchCode,
          NGAY_CHI: ngayChi,
          THANG_CHI: thangChi,
          NOI_DUNG: noiDung,
          SO_TIEN: soTien,
          HINH_THUC: hinhThuc,
          MA_NGAN_HANG: bank ? bank.MA_NGAN_HANG : "",
          TEN_NGAN_HANG: bank ? bank.TEN_NGAN_HANG : "",
          SO_TAI_KHOAN_CHI: bank ? bank.SO_TAI_KHOAN : "",
          NGUOI_NHAN: nguoiNhan,
          TEN_NGUOI_NHAN: tenNguoiNhan,
          TRANG_THAI: initStatus,
          LY_DO_TU_CHOI: "",
          GHI_CHU: String(payload.GHI_CHU || "").trim()
        })
      : {
          MA_PHIEU_CHI: nextSequentialCode_(chiRows, "MA_PHIEU_CHI", "PC"),
          CHI_NHANH: branchCode,
          NGAY_CHI: ngayChi,
          THANG_CHI: thangChi,
          NOI_DUNG: noiDung,
          SO_TIEN: soTien,
          HINH_THUC: hinhThuc,
          MA_NGAN_HANG: bank ? bank.MA_NGAN_HANG : "",
          TEN_NGAN_HANG: bank ? bank.TEN_NGAN_HANG : "",
          SO_TAI_KHOAN_CHI: bank ? bank.SO_TAI_KHOAN : "",
          NGUOI_NHAN: nguoiNhan,
          TEN_NGUOI_NHAN: tenNguoiNhan,
          TRANG_THAI: initStatus,
          NGUOI_TAO: ctx.user.TEN_DANG_NHAP,
          THOI_GIAN_TAO: nowStr,
          NGUOI_DUYET: "",
          THOI_GIAN_DUYET: "",
          NGUOI_CHI: "",
          THOI_GIAN_CHI: "",
          LY_DO_TU_CHOI: "",
          MA_KPI: String(payload.MA_KPI || "").trim(),
          GHI_CHU: String(payload.GHI_CHU || "").trim()
        };

    upsertRowByPk_(ss, "CHI", "MA_PHIEU_CHI", record);
    return {
      success: true,
      record: record,
      message: isEdit ? "Đã cập nhật phiếu chi!" : ("Đã tạo phiếu chi " + record.MA_PHIEU_CHI + "!")
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiChangeChiStatus(token, maPhieuChi, targetStatus, extra) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);

    const chiRows = readSheetRows_(ss, "CHI");
    const existing = chiRows.find(c => c.MA_PHIEU_CHI === maPhieuChi);
    if (!existing) throw new Error("Không tìm thấy phiếu chi: " + maPhieuChi);
    assertBranchAccess_(ctx, existing.CHI_NHANH);

    const nowStr = formatDateTime_(new Date());
    const opt = extra || {};

    if (targetStatus === "CHO_DUYET") {
      requirePerm_(ctx, "chi", "submit");
      if (existing.TRANG_THAI !== "TAO_MOI") {
        throw new Error("Chỉ phiếu ở trạng thái Tạo mới mới được gửi phê duyệt.");
      }
      existing.TRANG_THAI = "CHO_DUYET";
      existing.LY_DO_TU_CHOI = "";
    } else if (targetStatus === "DA_DUYET") {
      requirePerm_(ctx, "chi", "approve");
      if (existing.TRANG_THAI !== "CHO_DUYET") {
        throw new Error("Chỉ phiếu ở trạng thái Chờ phê duyệt mới được duyệt.");
      }
      existing.TRANG_THAI = "DA_DUYET";
      existing.NGUOI_DUYET = ctx.user.TEN_DANG_NHAP;
      existing.THOI_GIAN_DUYET = nowStr;
      existing.LY_DO_TU_CHOI = "";
    } else if (targetStatus === "DA_CHI") {
      requirePerm_(ctx, "chi", "pay");
      if (existing.TRANG_THAI !== "DA_DUYET") {
        throw new Error("Phiếu chi phải được Phê duyệt trước khi xác nhận Đã chi.");
      }
      const maNh = String(opt.MA_NGAN_HANG || existing.MA_NGAN_HANG || "").trim();
      if (!maNh) throw new Error("Vui lòng chọn Tài khoản Ngân hàng / Quỹ chi trước khi xác nhận Đã chi.");
      const banks = readSheetRows_(ss, "DM_NGAN_HANG");
      const bank = banks.find(b => b.MA_NGAN_HANG === maNh);
      if (!bank) throw new Error("Tài khoản ngân hàng không hợp lệ.");
      existing.MA_NGAN_HANG = bank.MA_NGAN_HANG;
      existing.TEN_NGAN_HANG = bank.TEN_NGAN_HANG;
      existing.SO_TAI_KHOAN_CHI = bank.SO_TAI_KHOAN;
      if (opt.NGAY_CHI) {
        const d = String(opt.NGAY_CHI).slice(0, 10);
        existing.NGAY_CHI = d;
        const p = d.split("-");
        if (p.length >= 2) existing.THANG_CHI = p[1] + "/" + p[0];
      }
      existing.TRANG_THAI = "DA_CHI";
      existing.NGUOI_CHI = ctx.user.TEN_DANG_NHAP;
      existing.THOI_GIAN_CHI = nowStr;
    } else if (targetStatus === "TU_CHOI") {
      const canReject = (existing.TRANG_THAI === "CHO_DUYET" && ctx.perms.chi && ctx.perms.chi.approve) ||
                        (existing.TRANG_THAI === "DA_DUYET" && ctx.perms.chi && (ctx.perms.chi.approve || ctx.perms.chi.pay));
      if (!canReject) throw new Error("Bạn không có quyền từ chối phiếu chi này.");
      const reason = String(opt.LY_DO_TU_CHOI || "").trim();
      if (!reason) throw new Error("Vui lòng nhập lý do từ chối.");
      existing.TRANG_THAI = "TAO_MOI";
      existing.LY_DO_TU_CHOI = reason;
      existing.NGUOI_DUYET = "";
      existing.THOI_GIAN_DUYET = "";
    } else {
      throw new Error("Trạng thái đích không hợp lệ.");
    }

    upsertRowByPk_(ss, "CHI", "MA_PHIEU_CHI", existing);
    const msgMap = {
      CHO_DUYET: "Đã gửi phiếu chi chờ phê duyệt!",
      DA_DUYET: "Đã phê duyệt phiếu chi!",
      DA_CHI: "Đã xác nhận chi tiền thành công!",
      TU_CHOI: "Đã từ chối và trả phiếu chi về Tạo mới!"
    };
    return { success: true, record: existing, message: msgMap[targetStatus] };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiDeleteChi(token, maPhieuChi) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "chi", "delete");

    const chiRows = readSheetRows_(ss, "CHI");
    const existing = chiRows.find(c => c.MA_PHIEU_CHI === maPhieuChi);
    if (!existing) throw new Error("Không tìm thấy phiếu chi.");
    assertBranchAccess_(ctx, existing.CHI_NHANH);
    if (existing.TRANG_THAI !== "TAO_MOI") {
      throw new Error("Chỉ được xóa phiếu chi ở trạng thái Tạo mới.");
    }

    deleteRowByPk_(ss, "CHI", "MA_PHIEU_CHI", maPhieuChi);
    return { success: true, deletedId: maPhieuChi, message: "Đã xóa phiếu chi!" };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

// ====================================================================
// 11. LỊCH SỬ THAM GIA BHXH (NHÂN SỰ)
// ====================================================================
function apiSaveBhxhHistory(token, payload) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "tai_khoan", "edit");

    const username = String(payload.TEN_DANG_NHAP || "").trim();
    if (!username) throw new Error("Thiếu tài khoản nhân sự.");
    const accounts = readSheetRows_(ss, "TAI_KHOAN");
    const acc = accounts.find(a => a.TEN_DANG_NHAP === username);
    if (!acc) throw new Error("Không tìm thấy nhân sự: " + username);
    if (ctx.role.PHAM_VI !== "TONG" && !accountSharesBranch_(ctx, acc.CHI_NHANH)) {
      throw new Error("Bạn không có quyền cập nhật BHXH nhân sự chi nhánh khác.");
    }

    const list = readSheetRows_(ss, "BHXH_LICH_SU");
    const existing = payload.ID ? list.find(h => h.ID === payload.ID) : null;
    const record = existing
      ? Object.assign({}, existing, {
          TU_THANG: String(payload.TU_THANG || "").trim(),
          DEN_THANG: String(payload.DEN_THANG || "").trim(),
          CHUC_DANH: String(payload.CHUC_DANH || "").trim(),
          MUC_LUONG_DONG: Math.max(0, Number(payload.MUC_LUONG_DONG) || 0),
          NOI_KCB: String(payload.NOI_KCB || "").trim(),
          TRANG_THAI: String(payload.TRANG_THAI || "Đang tham gia").trim(),
          GHI_CHU: String(payload.GHI_CHU || "").trim()
        })
      : {
          ID: nextSequentialCode_(list, "ID", "BHXH"),
          TEN_DANG_NHAP: username,
          TU_THANG: String(payload.TU_THANG || "").trim(),
          DEN_THANG: String(payload.DEN_THANG || "").trim(),
          CHUC_DANH: String(payload.CHUC_DANH || "").trim(),
          MUC_LUONG_DONG: Math.max(0, Number(payload.MUC_LUONG_DONG) || 0),
          NOI_KCB: String(payload.NOI_KCB || "").trim(),
          TRANG_THAI: String(payload.TRANG_THAI || "Đang tham gia").trim(),
          GHI_CHU: String(payload.GHI_CHU || "").trim(),
          NGUOI_TAO: ctx.user.TEN_DANG_NHAP,
          NGAY_TAO: formatDateTime_(new Date())
        };

    if (!record.TU_THANG) throw new Error("Vui lòng nhập Từ tháng.");
    upsertRowByPk_(ss, "BHXH_LICH_SU", "ID", record);
    return { success: true, record: record, message: "Đã lưu lịch sử BHXH!" };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiDeleteBhxhHistory(token, id) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "tai_khoan", "edit");
    deleteRowByPk_(ss, "BHXH_LICH_SU", "ID", id);
    return { success: true, deletedId: id, message: "Đã xóa dòng lịch sử BHXH!" };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

// ====================================================================
// 12. CHẤM CÔNG KHUÔN MẶT 3D & PHÂN QUYỀN GIỜ LÀM
// ====================================================================
function parseTimeToMinutes_(hhmm) {
  const m = String(hhmm || "").trim().match(/^(\d{1,2}):(\d{2})/);
  if (!m) return null;
  return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
}

function computeAttendanceMetrics_(gioVao, gioRa, userAcc, defaultCfg) {
  const cfg = defaultCfg || {};
  const stdIn = parseTimeToMinutes_(userAcc.GIO_VAO_CHUAN || cfg.gioVao || "08:00");
  const stdOut = parseTimeToMinutes_(userAcc.GIO_RA_CHUAN || cfg.gioRa || "17:30");
  const tolLate = (userAcc.PHUT_CHO_PHEP_TRE !== "" && userAcc.PHUT_CHO_PHEP_TRE !== undefined)
    ? Number(userAcc.PHUT_CHO_PHEP_TRE)
    : (Number(cfg.phutTre) || 0);
  const tolEarly = (userAcc.PHUT_CHO_PHEP_SOM !== "" && userAcc.PHUT_CHO_PHEP_SOM !== undefined)
    ? Number(userAcc.PHUT_CHO_PHEP_SOM)
    : (Number(cfg.phutSom) || 0);
  const gioNuaCong = Number(cfg.gioNuaCong) || 4;
  const gioDuCong = Number(cfg.gioDuCong) || 7;

  const inMin = parseTimeToMinutes_(gioVao);
  const outMin = parseTimeToMinutes_(gioRa);

  let phutDiMuon = 0;
  let phutVeSom = 0;
  let soCong = 0;

  if (inMin !== null && stdIn !== null) {
    const diff = inMin - stdIn;
    if (diff > tolLate) phutDiMuon = diff;
  }
  if (outMin !== null && stdOut !== null) {
    const diff = stdOut - outMin;
    if (diff > tolEarly) phutVeSom = diff;
  }
  if (inMin !== null && outMin !== null && outMin > inMin) {
    const workedHours = (outMin - inMin) / 60;
    if (workedHours >= gioDuCong) soCong = 1;
    else if (workedHours >= gioNuaCong) soCong = 0.5;
    else soCong = Math.round((workedHours / Math.max(1, gioDuCong)) * 100) / 100;
  } else if (inMin !== null && outMin === null) {
    soCong = 0.5;
  }

  let status = "DUNG_GIO";
  if (phutDiMuon > 0 && phutVeSom > 0) status = "MUON_VA_SOM";
  else if (phutDiMuon > 0) status = "DI_MUON";
  else if (phutVeSom > 0) status = "VE_SOM";

  return { phutDiMuon: phutDiMuon, phutVeSom: phutVeSom, soCong: soCong, status: status };
}

function apiRegisterFaceDescriptor(token, payload) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "cham_cong", "checkin");

    const targetUser = String(payload.TEN_DANG_NHAP || ctx.user.TEN_DANG_NHAP).trim();
    if (targetUser !== ctx.user.TEN_DANG_NHAP) {
      requirePerm_(ctx, "cham_cong", "manageAll");
    }
    const descriptor = payload.DESCRIPTOR;
    if (!Array.isArray(descriptor) || descriptor.length < 32) {
      throw new Error("Dữ liệu khuôn mặt 3D không hợp lệ. Vui lòng quét lại.");
    }

    const accounts = readSheetRows_(ss, "TAI_KHOAN");
    const acc = accounts.find(a => a.TEN_DANG_NHAP === targetUser);
    if (!acc) throw new Error("Không tìm thấy tài khoản.");

    acc.FACE_DESCRIPTOR_JSON = JSON.stringify(descriptor.map(v => Math.round(Number(v) * 100000) / 100000));
    upsertRowByPk_(ss, "TAI_KHOAN", "TEN_DANG_NHAP", acc);
    return {
      success: true,
      username: targetUser,
      faceDescriptorJson: acc.FACE_DESCRIPTOR_JSON,
      message: "Đã đăng ký mẫu khuôn mặt 3D thành công!"
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function normalizeWifiIpList_(raw) {
  const arr = Array.isArray(raw) ? raw : String(raw || "").split(/[\n,;]+/);
  const seen = {};
  const out = [];
  arr.forEach(item => {
    const ip = String(item || "").trim();
    if (!ip) return;
    const key = ip.toLowerCase();
    if (!seen[key]) {
      seen[key] = true;
      out.push(ip);
    }
  });
  return out;
}

function normalizeUsernameList_(raw) {
  const arr = Array.isArray(raw) ? raw : String(raw || "").split(/[\n,;]+/);
  const seen = {};
  const out = [];
  arr.forEach(item => {
    const u = String(item || "").trim();
    if (!u) return;
    const key = u.toLowerCase();
    if (!seen[key]) {
      seen[key] = true;
      out.push(u);
    }
  });
  return out;
}

function assertAttendanceWifiAllowed_(ctx, defaultCfg, clientIp) {
  const allowedIps = normalizeWifiIpList_(defaultCfg && defaultCfg.allowedWifiIps);
  if (!allowedIps.length) return;

  const username = String((ctx && ctx.user && ctx.user.TEN_DANG_NHAP) || "").trim().toLowerCase();
  const exemptUsers = normalizeUsernameList_(defaultCfg && defaultCfg.wifiExemptUsers);
  if (exemptUsers.some(u => u.toLowerCase() === username)) return;

  const ip = String(clientIp || "").trim();
  if (!ip) {
    throw new Error("Không xác định được địa chỉ IP Wi-Fi hiện tại. Vui lòng kiểm tra kết nối mạng và thử lại.");
  }
  const matched = allowedIps.some(a => a.toLowerCase() === ip.toLowerCase());
  if (!matched) {
    throw new Error("Địa chỉ IP hiện tại (" + ip + ") không khớp IP Wi-Fi được phép chấm công! Vui lòng kết nối đúng Wi-Fi văn phòng.");
  }
}

function apiCheckInOutFace(token, payload) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "cham_cong", "checkin");

    const accounts = readSheetRows_(ss, "TAI_KHOAN");
    const acc = accounts.find(a => a.TEN_DANG_NHAP === ctx.user.TEN_DANG_NHAP);
    if (!acc) throw new Error("Không tìm thấy thông tin nhân sự.");

    const now = new Date();
    const todayStr = formatDate_(now);
    const timeStr = formatDateTime_(now).slice(11, 16); // HH:mm GMT+7
    const parts = todayStr.split("-");
    const thang = parts[1] + "/" + parts[0];
    const mode = payload.MODE === "CHECK_OUT" ? "CHECK_OUT" : "CHECK_IN";

    const appConfig = readAppConfigMap_(ss);
    const defaultCfg = appConfig.ATTENDANCE_DEFAULT_CONFIG || {};

    assertAttendanceWifiAllowed_(ctx, defaultCfg, payload && payload.CLIENT_IP);

    const ccRows = readSheetRows_(ss, "CHAM_CONG");
    const id = "CC-" + todayStr.replace(/-/g, "") + "-" + ctx.user.TEN_DANG_NHAP;
    let existing = ccRows.find(r => r.ID === id || (r.TEN_DANG_NHAP === ctx.user.TEN_DANG_NHAP && String(r.NGAY).slice(0, 10) === todayStr));

    const userBranches = parseUserBranches_(acc.CHI_NHANH).filter(b => b !== "ALL");
    const branchCode = userBranches[0] || "ALL";

    let gioVao = existing ? String(existing.GIO_VAO || "") : "";
    let gioRa = existing ? String(existing.GIO_RA || "") : "";

    if (mode === "CHECK_IN") {
      if (gioVao) throw new Error("Bạn đã chấm công vào hôm nay lúc " + gioVao + ".");
      gioVao = timeStr;
    } else {
      if (!gioVao) throw new Error("Bạn chưa chấm công vào hôm nay. Vui lòng Check-in trước.");
      gioRa = timeStr;
    }

    const metrics = computeAttendanceMetrics_(gioVao, gioRa, acc, defaultCfg);
    const record = {
      ID: existing ? existing.ID : id,
      TEN_DANG_NHAP: ctx.user.TEN_DANG_NHAP,
      HO_TEN: acc.HO_TEN || ctx.user.HO_TEN,
      CHI_NHANH: branchCode,
      NGAY: todayStr,
      THANG: thang,
      GIO_VAO: gioVao,
      GIO_RA: gioRa,
      PHUT_DI_MUON: metrics.phutDiMuon,
      PHUT_VE_SOM: metrics.phutVeSom,
      SO_CONG: metrics.soCong,
      PHUONG_THUC: String(payload.PHUONG_THUC || "FACE_3D").trim(),
      DO_TIN_CAY_3D: Number(payload.DO_TIN_CAY_3D) || 0,
      TRANG_THAI: metrics.status,
      GHI_CHU: String(payload.GHI_CHU || (existing ? existing.GHI_CHU : "") || "").trim(),
      NGAY_CAP_NHAT: formatDateTime_(now)
    };

    upsertRowByPk_(ss, "CHAM_CONG", "ID", record);
    return {
      success: true,
      serverNowMs: Date.now(),
      record: record,
      message: mode === "CHECK_IN"
        ? ("Check-in 3D thành công lúc " + gioVao + (metrics.phutDiMuon > 0 ? " (Đi muộn " + metrics.phutDiMuon + " phút)" : " (Đúng giờ)"))
        : ("Check-out 3D thành công lúc " + gioRa + " — Công hôm nay: " + metrics.soCong)
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiSaveChamCongManual(token, payload) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "cham_cong", "manageAll");

    const username = String(payload.TEN_DANG_NHAP || "").trim();
    const ngay = String(payload.NGAY || formatDate_(new Date())).slice(0, 10);
    if (!username || !ngay) throw new Error("Thiếu nhân sự hoặc ngày chấm công.");

    const accounts = readSheetRows_(ss, "TAI_KHOAN");
    const acc = accounts.find(a => a.TEN_DANG_NHAP === username);
    if (!acc) throw new Error("Không tìm thấy nhân sự: " + username);
    if (ctx.role.PHAM_VI !== "TONG" && !accountSharesBranch_(ctx, acc.CHI_NHANH)) {
      throw new Error("Không có quyền chỉnh công nhân sự chi nhánh khác.");
    }

    const appConfig = readAppConfigMap_(ss);
    const gioVao = String(payload.GIO_VAO || "").trim();
    const gioRa = String(payload.GIO_RA || "").trim();
    const metrics = computeAttendanceMetrics_(gioVao, gioRa, acc, appConfig.ATTENDANCE_DEFAULT_CONFIG);
    const soCong = (payload.SO_CONG !== "" && payload.SO_CONG !== undefined && !isNaN(Number(payload.SO_CONG)))
      ? Math.max(0, Number(payload.SO_CONG))
      : metrics.soCong;

    const parts = ngay.split("-");
    const thang = parts.length >= 2 ? (parts[1] + "/" + parts[0]) : "";
    const userBranches = parseUserBranches_(acc.CHI_NHANH).filter(b => b !== "ALL");
    const id = payload.ID || ("CC-" + ngay.replace(/-/g, "") + "-" + username);

    const record = {
      ID: id,
      TEN_DANG_NHAP: username,
      HO_TEN: acc.HO_TEN || username,
      CHI_NHANH: userBranches[0] || "ALL",
      NGAY: ngay,
      THANG: thang,
      GIO_VAO: gioVao,
      GIO_RA: gioRa,
      PHUT_DI_MUON: payload.PHUT_DI_MUON !== "" && payload.PHUT_DI_MUON !== undefined ? Math.max(0, Number(payload.PHUT_DI_MUON) || 0) : metrics.phutDiMuon,
      PHUT_VE_SOM: payload.PHUT_VE_SOM !== "" && payload.PHUT_VE_SOM !== undefined ? Math.max(0, Number(payload.PHUT_VE_SOM) || 0) : metrics.phutVeSom,
      SO_CONG: soCong,
      PHUONG_THUC: String(payload.PHUONG_THUC || "DIEU_CHINH").trim(),
      DO_TIN_CAY_3D: Number(payload.DO_TIN_CAY_3D) || 0,
      TRANG_THAI: metrics.status,
      GHI_CHU: String(payload.GHI_CHU || "").trim(),
      NGAY_CAP_NHAT: formatDateTime_(new Date())
    };

    upsertRowByPk_(ss, "CHAM_CONG", "ID", record);
    return { success: true, record: record, message: "Đã cập nhật bản ghi chấm công!" };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiSaveAttendanceConfig(token, configObj) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "cham_cong", "manageSchedule");

    const cleanCfg = {
      gioVao: String((configObj && configObj.gioVao) || "08:00").trim(),
      gioRa: String((configObj && configObj.gioRa) || "17:30").trim(),
      phutTre: Math.max(0, Number(configObj && configObj.phutTre) || 0),
      phutSom: Math.max(0, Number(configObj && configObj.phutSom) || 0),
      phatDiMuon: Math.max(0, Number(configObj && configObj.phatDiMuon) || 0),
      phatVeSom: Math.max(0, Number(configObj && configObj.phatVeSom) || 0),
      gioNuaCong: Math.max(1, Number(configObj && configObj.gioNuaCong) || 4),
      gioDuCong: Math.max(2, Number(configObj && configObj.gioDuCong) || 7),
      faceScannerUrl: String((configObj && configObj.faceScannerUrl) || "").trim(),
      allowedWifiIps: normalizeWifiIpList_(configObj && configObj.allowedWifiIps),
      wifiExemptUsers: normalizeUsernameList_(configObj && configObj.wifiExemptUsers)
    };

    upsertRowByPk_(ss, "CAU_HINH", "KEY", {
      KEY: "ATTENDANCE_DEFAULT_CONFIG",
      VALUE_JSON: JSON.stringify(cleanCfg),
      NGUOI_CAP_NHAT: ctx.user.TEN_DANG_NHAP,
      NGAY_CAP_NHAT: formatDateTime_(new Date())
    });

    return { success: true, config: cleanCfg, message: "Đã lưu cấu hình giờ làm & đi muộn/về sớm!" };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiSaveUserSchedule(token, payload) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "cham_cong", "manageSchedule");

    const username = String(payload.TEN_DANG_NHAP || "").trim();
    const accounts = readSheetRows_(ss, "TAI_KHOAN");
    const acc = accounts.find(a => a.TEN_DANG_NHAP === username);
    if (!acc) throw new Error("Không tìm thấy nhân sự.");
    if (ctx.role.PHAM_VI !== "TONG" && !accountSharesBranch_(ctx, acc.CHI_NHANH)) {
      throw new Error("Không có quyền cấu hình giờ làm nhân sự chi nhánh khác.");
    }

    acc.GIO_VAO_CHUAN = String(payload.GIO_VAO_CHUAN || "").trim();
    acc.GIO_RA_CHUAN = String(payload.GIO_RA_CHUAN || "").trim();
    acc.PHUT_CHO_PHEP_TRE = payload.PHUT_CHO_PHEP_TRE === "" || payload.PHUT_CHO_PHEP_TRE === undefined ? "" : Math.max(0, Number(payload.PHUT_CHO_PHEP_TRE) || 0);
    acc.PHUT_CHO_PHEP_SOM = payload.PHUT_CHO_PHEP_SOM === "" || payload.PHUT_CHO_PHEP_SOM === undefined ? "" : Math.max(0, Number(payload.PHUT_CHO_PHEP_SOM) || 0);
    acc.PHAT_DI_MUON = payload.PHAT_DI_MUON === "" || payload.PHAT_DI_MUON === undefined ? "" : Math.max(0, Number(payload.PHAT_DI_MUON) || 0);

    upsertRowByPk_(ss, "TAI_KHOAN", "TEN_DANG_NHAP", acc);
    return { success: true, record: mapSafeAccount_(acc), message: "Đã lưu giờ làm riêng cho " + acc.HO_TEN + "!" };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

// ====================================================================
// 13. MODULE KPI & CẤU HÌNH BẢNG XẾP HẠNG DASHBOARD
// ====================================================================
function getKpiDateRange_(kyHan, nam, kySo) {
  const y = Number(nam);
  const k = Number(kySo) || 1;
  if (kyHan === "THANG") {
    const m = String(k).padStart(2, "0");
    const lastDay = new Date(y, k, 0).getDate();
    return { from: y + "-" + m + "-01", to: y + "-" + m + "-" + String(lastDay).padStart(2, "0") };
  }
  if (kyHan === "QUY") {
    const startM = (k - 1) * 3 + 1;
    const endM = startM + 2;
    const lastDay = new Date(y, endM, 0).getDate();
    return {
      from: y + "-" + String(startM).padStart(2, "0") + "-01",
      to: y + "-" + String(endM).padStart(2, "0") + "-" + String(lastDay).padStart(2, "0")
    };
  }
  return { from: y + "-01-01", to: y + "-12-31" };
}

function apiSaveKpiConfig(token, payload) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "kpi", "manage");

    const loai = payload.LOAI_KPI === "CHI_NHANH" ? "CHI_NHANH" : "CA_NHAN";
    const kyHan = (payload.KY_HAN === "QUY" || payload.KY_HAN === "NAM") ? payload.KY_HAN : "THANG";
    const nam = Number(payload.NAM) || new Date().getFullYear();
    const kySo = kyHan === "NAM" ? 1 : (Number(payload.KY_SO) || 1);
    const mucTieu = Number(payload.MUC_TIEU) || 0;
    const mucThuong = Math.max(0, Number(payload.MUC_THUONG) || 0);
    if (mucTieu <= 0) throw new Error("Mục tiêu KPI (Thực thu) phải > 0.");

    const doiTuong = String(payload.DOI_TUONG || "").trim();
    if (!doiTuong) throw new Error("Vui lòng chọn đối tượng áp dụng KPI.");

    let tenDoiTuong = "";
    let chiNhanh = "";
    if (loai === "CHI_NHANH") {
      const branches = readSheetRows_(ss, "CHI_NHANH");
      const br = branches.find(b => b.MA_CHI_NHANH === doiTuong);
      if (!br) throw new Error("Không tìm thấy chi nhánh: " + doiTuong);
      assertBranchAccess_(ctx, br.MA_CHI_NHANH);
      tenDoiTuong = br.TEN_CHI_NHANH;
      chiNhanh = br.MA_CHI_NHANH;
    } else {
      const accounts = readSheetRows_(ss, "TAI_KHOAN");
      const acc = accounts.find(a => a.TEN_DANG_NHAP === doiTuong);
      if (!acc) throw new Error("Không tìm thấy nhân sự: " + doiTuong);
      if (ctx.role.PHAM_VI !== "TONG" && !accountSharesBranch_(ctx, acc.CHI_NHANH)) {
        throw new Error("Không có quyền cấu hình KPI cho nhân sự chi nhánh khác.");
      }
      tenDoiTuong = acc.HO_TEN + " (" + acc.TEN_DANG_NHAP + ")";
      const sb = parseUserBranches_(acc.CHI_NHANH).filter(b => b !== "ALL");
      chiNhanh = sb[0] || "ALL";
    }

    const list = readSheetRows_(ss, "KPI_CONFIG");
    const existing = payload.MA_KPI ? list.find(k => k.MA_KPI === payload.MA_KPI) : null;
    const record = existing
      ? Object.assign({}, existing, {
          LOAI_KPI: loai,
          DOI_TUONG: doiTuong,
          TEN_DOI_TUONG: tenDoiTuong,
          CHI_NHANH: chiNhanh,
          KY_HAN: kyHan,
          NAM: nam,
          KY_SO: kySo,
          MUC_TIEU: mucTieu,
          MUC_THUONG: mucThuong,
          TRANG_THAI: payload.TRANG_THAI === "INACTIVE" ? "INACTIVE" : "ACTIVE",
          GHI_CHU: String(payload.GHI_CHU || "").trim()
        })
      : {
          MA_KPI: nextSequentialCode_(list, "MA_KPI", "KPI"),
          LOAI_KPI: loai,
          DOI_TUONG: doiTuong,
          TEN_DOI_TUONG: tenDoiTuong,
          CHI_NHANH: chiNhanh,
          KY_HAN: kyHan,
          NAM: nam,
          KY_SO: kySo,
          MUC_TIEU: mucTieu,
          MUC_THUONG: mucThuong,
          TRANG_THAI: "ACTIVE",
          GHI_CHU: String(payload.GHI_CHU || "").trim(),
          NGUOI_TAO: ctx.user.TEN_DANG_NHAP,
          NGAY_TAO: formatDateTime_(new Date())
        };

    upsertRowByPk_(ss, "KPI_CONFIG", "MA_KPI", record);
    return { success: true, record: record, message: existing ? "Đã cập nhật cấu hình KPI!" : "Đã tạo cấu hình KPI mới!" };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiDeleteKpiConfig(token, maKpi) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "kpi", "manage");
    deleteRowByPk_(ss, "KPI_CONFIG", "MA_KPI", maKpi);
    return { success: true, deletedId: maKpi, message: "Đã xóa cấu hình KPI!" };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiClaimKpiBonus(token, maKpi, extra) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "kpi", "claimBonus");

    const kpis = readSheetRows_(ss, "KPI_CONFIG");
    const kpi = kpis.find(k => k.MA_KPI === maKpi);
    if (!kpi) throw new Error("Không tìm thấy cấu hình KPI: " + maKpi);
    if (kpi.TRANG_THAI === "INACTIVE") throw new Error("KPI này đang ngừng áp dụng.");

    if (kpi.LOAI_KPI === "CA_NHAN" && kpi.DOI_TUONG !== ctx.user.TEN_DANG_NHAP && ctx.role.PHAM_VI !== "TONG") {
      throw new Error("Bạn chỉ được lên đơn thưởng cho KPI của chính mình.");
    }
    if (kpi.LOAI_KPI === "CHI_NHANH" && !userHasBranch_(ctx, kpi.DOI_TUONG)) {
      throw new Error("Bạn không thuộc chi nhánh của KPI này.");
    }

    const chiRows = readSheetRows_(ss, "CHI");
    const existingClaim = chiRows.find(c => c.MA_KPI === maKpi && c.NGUOI_NHAN === ctx.user.TEN_DANG_NHAP);
    if (existingClaim) {
      throw new Error("Bạn đã lên đơn thưởng cho KPI này rồi (" + existingClaim.MA_PHIEU_CHI + " - " + existingClaim.TRANG_THAI + ").");
    }

    // Kiểm tra thực tế đã đạt KPI chưa
    const range = getKpiDateRange_(kpi.KY_HAN, kpi.NAM, kpi.KY_SO);
    const sales = readSheetRows_(ss, "SALE");
    const saleOwnerMap = {};
    sales.forEach(s => { saleOwnerMap[s.MA_SALE] = s.NGUOI_TAO || ""; });

    const thuValid = readSheetRows_(ss, "THU").filter(t => {
      if (t.TRANG_THAI_PHIEU === "DA_HUY" || t.LOAI_THU !== "KHACH_HANG") return false;
      const d = String(t.NGAY_THU || "").slice(0, 10);
      if (d < range.from || d > range.to) return false;
      if (kpi.LOAI_KPI === "CHI_NHANH") return t.CHI_NHANH === kpi.DOI_TUONG;
      const owner = (t.MA_SALE && saleOwnerMap[t.MA_SALE]) ? saleOwnerMap[t.MA_SALE] : (t.NGUOI_TAO || "");
      return owner === kpi.DOI_TUONG;
    });

    const actual = thuValid.reduce((sum, t) => sum + (Number(t.SO_TIEN) || 0), 0);
    const target = Number(kpi.MUC_TIEU) || 0;
    if (actual < target) {
      throw new Error("Chưa đạt mục tiêu KPI (" + actual + " / " + target + "), chưa thể lên đơn thưởng.");
    }

    const opt = extra || {};
    const soTien = Number(kpi.MUC_THUONG) > 0 ? Number(kpi.MUC_THUONG) : (Number(opt.SO_TIEN) || 0);
    if (soTien <= 0) throw new Error("Mức thưởng KPI chưa được cấu hình (> 0).");

    const now = new Date();
    const todayStr = formatDate_(now);
    const p = todayStr.split("-");
    const thangChi = p[1] + "/" + p[0];
    const kyLabel = kpi.KY_HAN === "THANG" ? ("T" + kpi.KY_SO + "/" + kpi.NAM)
      : (kpi.KY_HAN === "QUY" ? ("Quý " + kpi.KY_SO + "/" + kpi.NAM) : ("Năm " + kpi.NAM));

    const userBranches = parseUserBranches_(ctx.user.CHI_NHANH).filter(b => b !== "ALL");
    const branchCode = (kpi.CHI_NHANH && kpi.CHI_NHANH !== "ALL") ? kpi.CHI_NHANH : (userBranches[0] || "CN_A");

    const chiRecord = {
      MA_PHIEU_CHI: nextSequentialCode_(chiRows, "MA_PHIEU_CHI", "PC"),
      CHI_NHANH: branchCode,
      NGAY_CHI: todayStr,
      THANG_CHI: thangChi,
      NOI_DUNG: "Thưởng đạt KPI " + (kpi.LOAI_KPI === "CHI_NHANH" ? "Chi nhánh " : "Cá nhân ") + kyLabel + " (" + kpi.MA_KPI + ")",
      SO_TIEN: soTien,
      HINH_THUC: "THUONG",
      MA_NGAN_HANG: "",
      TEN_NGAN_HANG: "",
      SO_TAI_KHOAN_CHI: "",
      NGUOI_NHAN: ctx.user.TEN_DANG_NHAP,
      TEN_NGUOI_NHAN: ctx.user.HO_TEN + " (" + ctx.user.TEN_DANG_NHAP + ")",
      TRANG_THAI: "CHO_DUYET",
      NGUOI_TAO: ctx.user.TEN_DANG_NHAP,
      THOI_GIAN_TAO: formatDateTime_(now),
      NGUOI_DUYET: "",
      THOI_GIAN_DUYET: "",
      NGUOI_CHI: "",
      THOI_GIAN_CHI: "",
      LY_DO_TU_CHOI: "",
      MA_KPI: maKpi,
      GHI_CHU: String(opt.GHI_CHU || ("Thực thu đạt " + actual + " / Mục tiêu " + target)).trim()
    };

    upsertRowByPk_(ss, "CHI", "MA_PHIEU_CHI", chiRecord);
    return {
      success: true,
      chiRecord: chiRecord,
      message: "Đã lên đơn thưởng KPI thành công! Phiếu chi " + chiRecord.MA_PHIEU_CHI + " đang Chờ phê duyệt."
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function apiSaveDashboardRankConfig(token, branchesArr) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    if (ctx.role.MA_NHOM !== "ADMIN") {
      throw new Error("Chỉ Quản trị viên (ADMIN) mới được chỉnh tùy chọn chi nhánh hiển thị trên Bảng xếp hạng.");
    }

    const cleanBranches = Array.isArray(branchesArr)
      ? branchesArr.map(s => String(s || "").trim()).filter(Boolean)
      : [];

    const cfgVal = { branches: cleanBranches };
    upsertRowByPk_(ss, "CAU_HINH", "KEY", {
      KEY: "DASHBOARD_RANK_BRANCHES",
      VALUE_JSON: JSON.stringify(cfgVal),
      NGUOI_CAP_NHAT: ctx.user.TEN_DANG_NHAP,
      NGAY_CAP_NHAT: formatDateTime_(new Date())
    });

    const salesAll = readSheetRows_(ss, "SALE");
    const thuAll = readSheetRows_(ss, "THU");
    const accountsRaw = readSheetRows_(ss, "TAI_KHOAN");
    const appConfig = readAppConfigMap_(ss);
    const rankingPool = buildRankingPool_(salesAll, thuAll, accountsRaw, appConfig);

    return {
      success: true,
      config: cfgVal,
      rankingPool: rankingPool,
      message: cleanBranches.length
        ? ("Đã cập nhật Bảng xếp hạng áp dụng cho " + cleanBranches.length + " chi nhánh trên toàn hệ thống!")
        : "Đã cập nhật Bảng xếp hạng hiển thị tất cả chi nhánh!"
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

// ====================================================================
// 14. BIẾN ĐỘNG NGÂN HÀNG TỪ GMAIL (TRIGGER + PARSER ĐA NGÂN HÀNG)
// ====================================================================
function normalizeAccountNo_(val) {
  return String(val || "").replace(/[^0-9A-Za-z]/g, "").toUpperCase();
}

function detectVietinbankDirection_(flag, txCode, rawAmountStr) {
  const amtStr = String(rawAmountStr || "").trim();
  if (amtStr.indexOf("-") === 0) return "TIEN_RA";
  if (amtStr.indexOf("+") === 0) return "TIEN_VAO";
  const f = String(flag || "").trim().toUpperCase();
  const c = String(txCode || "").trim().toUpperCase();
  if (f === "1" || c.indexOf("DD") === 0 || c.indexOf("ZDD") === 0) return "TIEN_RA";
  return "TIEN_VAO";
}

function parseVietinbankMail_(msg, debugOut) {
  const fullBody = String(msg.getPlainBody() || "").replace(/\r?\n/g, " ").trim();
  if (!fullBody || fullBody.indexOf("|") === -1) {
    if (debugOut) debugOut.reason = "no-pipe; body=" + fullBody.slice(0, 120);
    return null;
  }

  // Tìm đúng điểm bắt đầu chuỗi dữ liệu phân cách "|" của Vietinbank (hỗ trợ cả 1|STK|... và 1||STK|...)
  const startMatch = fullBody.match(/(?:^|\s)([0-9A-Za-z]+\|\|?\d{6,20}\|.+)$/);
  const rawBody = startMatch ? startMatch[1].trim() : fullBody;

  const parts = rawBody.split("|");
  if (parts.length < 11) {
    if (debugOut) debugOut.reason = "parts=" + parts.length + "; body=" + rawBody.slice(0, 120);
    return null;
  }

  // Tự phát hiện độ lệch cột: nếu parts[1] là số tài khoản (>=6 chữ số) thì offset=0, nếu parts[1] rỗng (1||STK) thì offset=1
  const p1Digits = String(parts[1] || "").replace(/[^0-9]/g, "");
  const offset = p1Digits.length >= 6 ? 0 : 1;

  const soTaiKhoan = String(parts[1 + offset] || "").replace(/[^0-9A-Za-z]/g, "").trim();
  const txCode = String(parts[5 + offset] || "").trim();
  const rawAmountStr = String(parts[6 + offset] || "").trim();
  const soTien = Math.abs(Number(rawAmountStr.replace(/[^0-9.-]/g, ""))) || 0;
  if (!soTaiKhoan || soTien <= 0) {
    if (debugOut) debugOut.reason = "stk=" + soTaiKhoan + ",amt=" + rawAmountStr + "; p0..8=" + parts.slice(0, 9).join("|").slice(0, 120);
    return null;
  }

  // Lấy số dư: ưu tiên tìm trường số ngay sau "VND"
  let soDu = 0;
  const vndIdx = parts.findIndex(p => String(p || "").trim().toUpperCase() === "VND");
  if (vndIdx !== -1) {
    for (let i = vndIdx + 1; i < Math.min(parts.length, vndIdx + 12); i++) {
      const cleaned = String(parts[i] || "").trim().replace(/[^0-9.-]/g, "");
      if (cleaned && !isNaN(Number(cleaned))) {
        soDu = Number(cleaned);
        break;
      }
    }
  } else if (parts[26 + offset]) {
    soDu = Number(String(parts[26 + offset]).replace(/[^0-9.-]/g, "")) || 0;
  }

  // Nội dung giao dịch: cột 10+offset, bỏ mã tiền tố dạng "B258_" nếu có
  const rawDesc = String(parts[10 + offset] || "").trim();
  const noiDung = rawDesc.replace(/^[A-Z0-9]{2,8}_/i, "").trim() || rawDesc;

  // Mã tham chiếu: ưu tiên CHANREFNO#... trong cột 9+offset
  let maThamChieu = "";
  const metaStr = String(parts[9 + offset] || "");
  const refMatch = metaStr.match(/CHANREFNO#([^~|]+)/i);
  if (refMatch && refMatch[1]) {
    maThamChieu = refMatch[1].trim();
  } else if (parts[2 + offset]) {
    maThamChieu = String(parts[2 + offset]).trim();
  }

  const msgDate = msg.getDate();
  return {
    NGAN_HANG_NGUON: "VIETINBANK",
    SO_TAI_KHOAN: soTaiKhoan,
    LOAI_BIEN_DONG: detectVietinbankDirection_(parts[0], txCode, rawAmountStr),
    SO_TIEN: soTien,
    SO_DU: soDu,
    NOI_DUNG: noiDung,
    MA_THAM_CHIEU: maThamChieu,
    NGAY_GIAO_DICH: formatDate_(msgDate),
    THOI_GIAN_GD: formatDateTime_(msgDate),
    EMAIL_NGUOI_GUI: String(msg.getFrom() || "").trim()
  };
}

const BANK_MAIL_PARSERS = [
  {
    code: "VIETINBANK",
    gmailQuery: '(from:vietinbank OR subject:"TB BDSD" OR "Vietinbank:TB BDSD")',
    canParse: function (msg) {
      const from = String(msg.getFrom() || "").toLowerCase();
      const subj = String(msg.getSubject() || "").toUpperCase();
      return from.indexOf("vietinbank") !== -1 || subj.indexOf("TB BDSD") !== -1 || subj.indexOf("VIETINBANK") !== -1;
    },
    parse: parseVietinbankMail_
  }
];

// ====================================================================
// 14B. GMAIL OAUTH 2.0 (KẾT NỐI NHIỀU TÀI KHOẢN GMAIL ĐỘC LẬP)
// ====================================================================
function getGmailOAuthConfig_() {
  const props = PropertiesService.getScriptProperties();
  let cfg = {};
  try { cfg = JSON.parse(props.getProperty("GMAIL_OAUTH_CONFIG") || "{}"); } catch (e) {}
  let defaultRedirect = PROJECT_CONFIG.defaultWebAppUrl || "";
  if (!defaultRedirect) {
    try { defaultRedirect = ScriptApp.getService().getUrl() || ""; } catch (e) {}
  }
  return {
    clientId: String(cfg.clientId || "").trim(),
    clientSecret: String(cfg.clientSecret || "").trim(),
    redirectUri: String(cfg.redirectUri || defaultRedirect).trim()
  };
}

function getGmailOAuthAccounts_() {
  const props = PropertiesService.getScriptProperties();
  try {
    const arr = JSON.parse(props.getProperty("GMAIL_OAUTH_ACCOUNTS") || "[]");
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    return [];
  }
}

function saveGmailOAuthAccounts_(accounts) {
  PropertiesService.getScriptProperties().setProperty("GMAIL_OAUTH_ACCOUNTS", JSON.stringify(accounts || []));
}

function mapSafeGmailAccounts_(accounts, ctx) {
  const isGlobal = ctx.role.PHAM_VI === "TONG";
  return (accounts || [])
    .filter(a => isGlobal || a.connectedBy === ctx.user.TEN_DANG_NHAP || accountSharesBranch_(ctx, a.branchScope))
    .map(a => ({
      email: a.email,
      connectedBy: a.connectedBy || "",
      branchScope: a.branchScope || "",
      connectedAt: a.connectedAt || "",
      lastSyncAt: a.lastSyncAt || "",
      lastError: a.lastError || "",
      canDisconnect: isGlobal || a.connectedBy === ctx.user.TEN_DANG_NHAP
    }));
}

function apiSaveGmailOAuthConfig(token, payload) {
  try {
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "bao_cao", "view");
    if (ctx.role.PHAM_VI !== "TONG") {
      throw new Error("Chỉ Quản trị viên / Quản lý Tổng mới có quyền cấu hình Gmail OAuth.");
    }
    const cur = getGmailOAuthConfig_();
    const clientId = String((payload && payload.clientId) || "").trim();
    const clientSecret = String((payload && payload.clientSecret) || "").trim() || cur.clientSecret;
    const redirectUri = String((payload && payload.redirectUri) || cur.redirectUri).trim();
    if (!clientId) throw new Error("Vui lòng nhập Google OAuth Client ID.");
    if (!clientSecret) throw new Error("Vui lòng nhập Google OAuth Client Secret.");
    if (!redirectUri) throw new Error("Thiếu Redirect URI (URL WebApp /exec).");

    PropertiesService.getScriptProperties().setProperty("GMAIL_OAUTH_CONFIG", JSON.stringify({
      clientId: clientId,
      clientSecret: clientSecret,
      redirectUri: redirectUri
    }));

    return {
      success: true,
      oauthConfig: { clientId: clientId, redirectUri: redirectUri, hasSecret: true, configured: true },
      message: "Đã lưu cấu hình Google OAuth 2.0 thành công!"
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

function apiGetGmailOAuthUrl(token) {
  try {
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "bao_cao", "view");

    const cfg = getGmailOAuthConfig_();
    if (!cfg.clientId || !cfg.clientSecret || !cfg.redirectUri) {
      throw new Error("Chưa cấu hình Google OAuth (Client ID / Client Secret). Vui lòng liên hệ Quản trị viên Tổng bấm 'Cấu hình OAuth'.");
    }

    const state = Utilities.getUuid();
    CacheService.getScriptCache().put("GMAIL_OAUTH_STATE_" + state, JSON.stringify({
      username: ctx.user.TEN_DANG_NHAP,
      branchScope: ctx.role.PHAM_VI === "TONG" ? "ALL" : ctx.user.CHI_NHANH
    }), 600);

    const qs = [
      "client_id=" + encodeURIComponent(cfg.clientId),
      "redirect_uri=" + encodeURIComponent(cfg.redirectUri),
      "response_type=code",
      "scope=" + encodeURIComponent("https://www.googleapis.com/auth/gmail.readonly"),
      "access_type=offline",
      "prompt=consent",
      "include_granted_scopes=true",
      "state=" + encodeURIComponent(state)
    ].join("&");

    return {
      success: true,
      authUrl: "https://accounts.google.com/o/oauth2/v2/auth?" + qs
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

function apiDisconnectGmailAccount(token, email) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "bao_cao", "view");

    const targetEmail = String(email || "").trim().toLowerCase();
    const accounts = getGmailOAuthAccounts_();
    const found = accounts.find(a => String(a.email || "").toLowerCase() === targetEmail);
    if (!found) throw new Error("Không tìm thấy tài khoản Gmail: " + email);
    if (ctx.role.PHAM_VI !== "TONG" && found.connectedBy !== ctx.user.TEN_DANG_NHAP) {
      throw new Error("Bạn chỉ có thể ngắt kết nối Gmail do chính mình liên kết.");
    }

    const remaining = accounts.filter(a => String(a.email || "").toLowerCase() !== targetEmail);
    saveGmailOAuthAccounts_(remaining);
    return {
      success: true,
      gmailAccounts: mapSafeGmailAccounts_(remaining, ctx),
      message: "Đã ngắt kết nối Gmail " + found.email
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  } finally {
    lock.releaseLock();
  }
}

function buildOAuthResultHtml_(ok, email, msg) {
  const safeMsg = String(msg || "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const safeEmail = String(email || "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const payload = JSON.stringify({ type: "GMAIL_OAUTH_DONE", success: Boolean(ok), email: email || "", message: msg || "" });
  const html = '<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Kết nối Gmail OAuth</title>' +
    '<style>body{font-family:system-ui,sans-serif;background:#F4F7F5;color:#16221C;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:16px;}' +
    '.card{background:#fff;border:1px solid #DDE5DF;border-radius:20px;padding:28px 24px;max-width:420px;width:100%;text-align:center;box-shadow:0 12px 32px rgba(0,0,0,.08);}' +
    '.ico{width:56px;height:56px;border-radius:50%;margin:0 auto 14px;display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:900;color:#fff;background:' + (ok ? '#0F6B4E' : '#BA1A1A') + ';}' +
    'h2{margin:0 0 8px;font-size:18px;}p{margin:0 0 18px;font-size:13.5px;color:#47594F;line-height:1.5;}' +
    'button{background:#0F6B4E;color:#fff;border:none;border-radius:12px;padding:11px 22px;font-weight:700;font-size:13px;cursor:pointer;}</style></head>' +
    '<body><div class="card"><div class="ico">' + (ok ? '✓' : '!') + '</div>' +
    '<h2>' + (ok ? 'Kết nối Gmail thành công!' : 'Kết nối Gmail thất bại') + '</h2>' +
    '<p>' + (safeEmail ? '<b>' + safeEmail + '</b><br>' : '') + safeMsg + '</p>' +
    '<button onclick="window.close()">Đóng cửa sổ này</button></div>' +
    '<script>try{if(window.opener){window.opener.postMessage(' + payload + ',"*");}}catch(e){}</script></body></html>';
  return HtmlService.createHtmlOutput(html).setTitle("Kết nối Gmail OAuth");
}

function handleGmailOAuthCallback_(e) {
  const lock = LockService.getScriptLock();
  try {
    const state = String((e.parameter && e.parameter.state) || "").trim();
    const errParam = String((e.parameter && e.parameter.error) || "").trim();
    if (errParam) {
      return buildOAuthResultHtml_(false, "", "Người dùng đã hủy hoặc Google trả về lỗi: " + errParam);
    }

    const cache = CacheService.getScriptCache();
    const stateRaw = cache.get("GMAIL_OAUTH_STATE_" + state);
    if (!stateRaw) {
      return buildOAuthResultHtml_(false, "", "Phiên xác thực OAuth đã hết hạn hoặc không hợp lệ. Vui lòng quay lại ứng dụng và bấm Kết nối lại.");
    }
    cache.remove("GMAIL_OAUTH_STATE_" + state);
    const stateObj = JSON.parse(stateRaw);

    const code = String((e.parameter && e.parameter.code) || "").trim();
    if (!code) return buildOAuthResultHtml_(false, "", "Không nhận được mã xác thực từ Google.");

    const cfg = getGmailOAuthConfig_();
    const tokenResp = UrlFetchApp.fetch("https://oauth2.googleapis.com/token", {
      method: "post",
      muteHttpExceptions: true,
      payload: {
        code: code,
        client_id: cfg.clientId,
        client_secret: cfg.clientSecret,
        redirect_uri: cfg.redirectUri,
        grant_type: "authorization_code"
      }
    });
    const tokenData = JSON.parse(tokenResp.getContentText() || "{}");
    if (tokenResp.getResponseCode() !== 200 || !tokenData.access_token) {
      return buildOAuthResultHtml_(false, "", "Lỗi đổi mã OAuth: " + (tokenData.error_description || tokenData.error || tokenResp.getContentText()));
    }

    // Lấy địa chỉ email của tài khoản Gmail vừa OAuth
    const profResp = UrlFetchApp.fetch("https://gmail.googleapis.com/gmail/v1/users/me/profile", {
      muteHttpExceptions: true,
      headers: { Authorization: "Bearer " + tokenData.access_token }
    });
    const profData = JSON.parse(profResp.getContentText() || "{}");
    const email = String(profData.emailAddress || "").trim().toLowerCase();
    if (!email) {
      return buildOAuthResultHtml_(false, "", "Không lấy được địa chỉ Gmail sau khi xác thực. Hãy kiểm tra đã bật Gmail API trên Google Cloud Console.");
    }

    lock.waitLock(10000);
    const accounts = getGmailOAuthAccounts_();
    const existingIdx = accounts.findIndex(a => String(a.email || "").toLowerCase() === email);
    const refreshToken = tokenData.refresh_token || (existingIdx >= 0 ? accounts[existingIdx].refreshToken : "");
    if (!refreshToken) {
      return buildOAuthResultHtml_(false, email, "Google không trả về Refresh Token. Hãy thu hồi quyền ứng dụng trong tài khoản Google rồi kết nối lại.");
    }

    const nowStr = formatDateTime_(new Date());
    const entry = {
      email: email,
      refreshToken: refreshToken,
      accessToken: tokenData.access_token,
      expiresAt: Date.now() + (Number(tokenData.expires_in) || 3500) * 1000,
      connectedBy: stateObj.username || "",
      branchScope: stateObj.branchScope || "ALL",
      connectedAt: existingIdx >= 0 ? (accounts[existingIdx].connectedAt || nowStr) : nowStr,
      lastSyncAt: existingIdx >= 0 ? (accounts[existingIdx].lastSyncAt || "") : "",
      lastError: ""
    };

    if (existingIdx >= 0) accounts[existingIdx] = entry;
    else accounts.push(entry);
    saveGmailOAuthAccounts_(accounts);

    return buildOAuthResultHtml_(true, email, "Hộp thư đã sẵn sàng để đồng bộ biến động ngân hàng tự động. Bạn có thể đóng cửa sổ này.");
  } catch (err) {
    return buildOAuthResultHtml_(false, "", err.toString());
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function getValidGmailAccessToken_(acc, cfg) {
  if (acc.accessToken && acc.expiresAt && Date.now() < Number(acc.expiresAt) - 60000) {
    return acc.accessToken;
  }
  const resp = UrlFetchApp.fetch("https://oauth2.googleapis.com/token", {
    method: "post",
    muteHttpExceptions: true,
    payload: {
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
      refresh_token: acc.refreshToken,
      grant_type: "refresh_token"
    }
  });
  const data = JSON.parse(resp.getContentText() || "{}");
  if (resp.getResponseCode() !== 200 || !data.access_token) {
    throw new Error("Làm mới token Gmail thất bại (" + (data.error_description || data.error || resp.getResponseCode()) + "). Vui lòng kết nối lại Gmail.");
  }
  acc.accessToken = data.access_token;
  acc.expiresAt = Date.now() + (Number(data.expires_in) || 3500) * 1000;
  return acc.accessToken;
}

function decodeGmailBase64Url_(str) {
  if (!str) return "";
  const bytes = Utilities.base64DecodeWebSafe(str);
  return Utilities.newBlob(bytes).getDataAsString("UTF-8");
}

function stripHtmlToPlain_(html) {
  return String(html || "")
    .replace(/<head[\s\S]*?<\/head>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|tr|li)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&#124;|&#x7c;/gi, "|")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .trim();
}

function extractPlainBodyFromGmailPayload_(payload) {
  if (!payload) return "";
  if (payload.mimeType === "text/plain" && payload.body && payload.body.data) {
    const plain = decodeGmailBase64Url_(payload.body.data).trim();
    if (plain) return plain;
  }
  if (Array.isArray(payload.parts)) {
    // Ưu tiên text/plain trước, sau đó mới tới text/html
    for (let i = 0; i < payload.parts.length; i++) {
      if (payload.parts[i].mimeType === "text/plain" || (payload.parts[i].mimeType || "").indexOf("multipart/") === 0) {
        const txt = extractPlainBodyFromGmailPayload_(payload.parts[i]);
        if (txt) return txt;
      }
    }
    for (let i = 0; i < payload.parts.length; i++) {
      const txt = extractPlainBodyFromGmailPayload_(payload.parts[i]);
      if (txt) return txt;
    }
  }
  if (payload.body && payload.body.data) {
    const raw = decodeGmailBase64Url_(payload.body.data);
    if (payload.mimeType === "text/html" || raw.indexOf("<html") !== -1 || raw.indexOf("<body") !== -1) {
      return stripHtmlToPlain_(raw);
    }
    return raw.trim();
  }
  return "";
}

function wrapGmailRestMessage_(msgJson) {
  const headers = (msgJson.payload && msgJson.payload.headers) || [];
  const getHeader = (name) => {
    const lower = name.toLowerCase();
    const h = headers.find(x => String(x.name || "").toLowerCase() === lower);
    return h ? String(h.value || "") : "";
  };
  const fromVal = getHeader("From");
  const subjVal = getHeader("Subject");
  const dateObj = msgJson.internalDate ? new Date(Number(msgJson.internalDate)) : new Date();
  const extracted = extractPlainBodyFromGmailPayload_(msgJson.payload);
  const bodyVal = (extracted && extracted.indexOf("|") !== -1) ? extracted : (extracted || String(msgJson.snippet || ""));
  return {
    getId: function () { return String(msgJson.id || ""); },
    getFrom: function () { return fromVal; },
    getSubject: function () { return subjVal; },
    getDate: function () { return dateObj; },
    getPlainBody: function () { return bodyVal; },
    getMimeType: function () { return String((msgJson.payload && msgJson.payload.mimeType) || ""); }
  };
}

function syncBankEmailsCore_(daysBack) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const { ss } = getDb_();
    ensureSheetColumns_(ss, "BIEN_DONG_NGAN_HANG");

    const cfg = getGmailOAuthConfig_();
    const oauthAccounts = getGmailOAuthAccounts_();
    if (!cfg.clientId || !cfg.clientSecret) {
      throw new Error("Chưa cấu hình Google OAuth (Client ID / Client Secret).");
    }
    if (!oauthAccounts.length) {
      throw new Error("Chưa có tài khoản Gmail nào được kết nối. Hãy bấm 'Kết nối Gmail' trước.");
    }

    const existingRows = readSheetRows_(ss, "BIEN_DONG_NGAN_HANG");
    const existingIds = {};
    existingRows.forEach(r => {
      if (r.MA_BIEN_DONG) existingIds[String(r.MA_BIEN_DONG).trim()] = true;
    });

    const banks = readSheetRows_(ss, "DM_NGAN_HANG");
    const bankByAcct = {};
    banks.forEach(b => {
      const norm = normalizeAccountNo_(b.SO_TAI_KHOAN);
      if (norm) bankByAcct[norm] = b;
    });

    const days = Math.max(1, Math.min(365, Number(daysBack) || 30));
    const nowStr = formatDateTime_(new Date());
    const newRecords = [];
    const errors = [];
    const stats = {
      accountCount: oauthAccounts.length,
      foundMessages: 0,
      alreadySynced: 0,
      parseFailed: 0,
      failSample: ""
    };

    oauthAccounts.forEach(acc => {
      try {
        const accessToken = getValidGmailAccessToken_(acc, cfg);
        const authHeader = { Authorization: "Bearer " + accessToken };

        BANK_MAIL_PARSERS.forEach(parser => {
          const query = parser.gmailQuery + " newer_than:" + days + "d";
          const listUrl = "https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=100&q=" + encodeURIComponent(query);
          const listResp = UrlFetchApp.fetch(listUrl, { muteHttpExceptions: true, headers: authHeader });
          if (listResp.getResponseCode() !== 200) {
            throw new Error("Gmail API HTTP " + listResp.getResponseCode() + ": " + listResp.getContentText().slice(0, 160));
          }
          const listData = JSON.parse(listResp.getContentText() || "{}");
          const msgRefs = Array.isArray(listData.messages) ? listData.messages : [];
          stats.foundMessages += msgRefs.length;

          msgRefs.forEach(ref => {
            const msgId = String(ref.id || "").trim();
            if (!msgId) return;
            if (existingIds[msgId]) {
              stats.alreadySynced += 1;
              return;
            }
            const detailUrl = "https://gmail.googleapis.com/gmail/v1/users/me/messages/" + encodeURIComponent(msgId) + "?format=full";
            const detailResp = UrlFetchApp.fetch(detailUrl, { muteHttpExceptions: true, headers: authHeader });
            if (detailResp.getResponseCode() !== 200) {
              stats.parseFailed += 1;
              if (!stats.failSample) stats.failSample = "HTTP " + detailResp.getResponseCode();
              return;
            }
            const msgJson = JSON.parse(detailResp.getContentText() || "{}");
            const msg = wrapGmailRestMessage_(msgJson);
            if (!parser.canParse(msg)) return;
            const dbg = {};
            const parsed = parser.parse(msg, dbg);
            if (!parsed) {
              stats.parseFailed += 1;
              if (!stats.failSample) {
                stats.failSample = "[" + (msg.getMimeType ? msg.getMimeType() : "") + "] " + (dbg.reason || "parse=null");
              }
              return;
            }

            const matchedBank = bankByAcct[normalizeAccountNo_(parsed.SO_TAI_KHOAN)] || null;
            existingIds[msgId] = true;
            newRecords.push({
              MA_BIEN_DONG: msgId,
              NGAY_GIAO_DICH: parsed.NGAY_GIAO_DICH,
              THOI_GIAN_GD: parsed.THOI_GIAN_GD,
              NGAN_HANG_NGUON: parsed.NGAN_HANG_NGUON,
              SO_TAI_KHOAN: parsed.SO_TAI_KHOAN,
              MA_NGAN_HANG: matchedBank ? matchedBank.MA_NGAN_HANG : "",
              TEN_NGAN_HANG: matchedBank ? matchedBank.TEN_NGAN_HANG : parsed.NGAN_HANG_NGUON,
              CHI_NHANH: matchedBank ? matchedBank.CHI_NHANH : "",
              LOAI_BIEN_DONG: parsed.LOAI_BIEN_DONG,
              SO_TIEN: parsed.SO_TIEN,
              SO_DU: parsed.SO_DU,
              NOI_DUNG: parsed.NOI_DUNG,
              MA_THAM_CHIEU: parsed.MA_THAM_CHIEU,
              EMAIL_NGUOI_GUI: parsed.EMAIL_NGUOI_GUI,
              NGAY_DONG_BO: nowStr
            });
          });
        });

        acc.lastSyncAt = nowStr;
        acc.lastError = "";
      } catch (accErr) {
        acc.lastError = accErr.message || String(accErr);
        errors.push(acc.email + ": " + acc.lastError);
      }
    });

    saveGmailOAuthAccounts_(oauthAccounts);

    if (newRecords.length > 0) {
      newRecords.sort((a, b) => String(a.THOI_GIAN_GD).localeCompare(String(b.THOI_GIAN_GD)));
      appendRowsBulk_(ss, "BIEN_DONG_NGAN_HANG", newRecords);
    }

    return { newCount: newRecords.length, newRecords: newRecords, errors: errors, stats: stats };
  } finally {
    lock.releaseLock();
  }
}

function triggerSyncBankEmails() {
  try {
    syncBankEmailsCore_(7);
  } catch (err) {
    Logger.log("triggerSyncBankEmails error: " + err);
  }
}

function getBankEmailTriggerStatus_() {
  try {
    const triggers = ScriptApp.getProjectTriggers();
    const found = triggers.find(t => t.getHandlerFunction() === "triggerSyncBankEmails");
    const props = PropertiesService.getScriptProperties();
    const savedMin = Number(props.getProperty("BANK_EMAIL_TRIGGER_MIN")) || 10;
    return { enabled: Boolean(found), intervalMinutes: savedMin };
  } catch (e) {
    return { enabled: false, intervalMinutes: 10 };
  }
}

function filterBankMovementsByScope_(rows, ctx) {
  if (ctx.role.PHAM_VI === "TONG") return rows;
  return rows.filter(r => r.CHI_NHANH && bankMatchesUserBranches_(ctx, r.CHI_NHANH));
}

function apiGetBankMovements(token) {
  try {
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "bao_cao", "view");
    ensureSheetColumns_(ss, "BIEN_DONG_NGAN_HANG");
    const allRows = readSheetRows_(ss, "BIEN_DONG_NGAN_HANG");
    const cfg = getGmailOAuthConfig_();
    const oauthAccounts = getGmailOAuthAccounts_();
    return {
      success: true,
      bankMovements: filterBankMovementsByScope_(allRows, ctx),
      triggerStatus: getBankEmailTriggerStatus_(),
      gmailAccounts: mapSafeGmailAccounts_(oauthAccounts, ctx),
      oauthConfig: {
        clientId: ctx.role.PHAM_VI === "TONG" ? cfg.clientId : "",
        redirectUri: cfg.redirectUri,
        hasSecret: Boolean(cfg.clientSecret),
        configured: Boolean(cfg.clientId && cfg.clientSecret)
      }
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

function apiSyncBankEmails(token, daysBack) {
  try {
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "bao_cao", "view");
    const syncRes = syncBankEmailsCore_(daysBack || 30);
    const allRows = readSheetRows_(ss, "BIEN_DONG_NGAN_HANG");
    const oauthAccounts = getGmailOAuthAccounts_();
    const st = syncRes.stats || {};
    let msg = syncRes.newCount > 0
      ? ("Đã đồng bộ thêm " + syncRes.newCount + " biến động mới từ " + (st.accountCount || 1) + " Gmail!")
      : ("Không có biến động mới (đã quét " + (st.accountCount || 0) + " Gmail, tìm thấy " + (st.foundMessages || 0) + " mail, đã lưu sẵn " + (st.alreadySynced || 0) + (st.parseFailed ? (", không đọc được " + st.parseFailed + (st.failSample ? " — Chi tiết: " + st.failSample : "")) : "") + ").");
    if (syncRes.errors && syncRes.errors.length) {
      msg += " Lỗi: " + syncRes.errors.join("; ");
    }
    return {
      success: true,
      newCount: syncRes.newCount,
      bankMovements: filterBankMovementsByScope_(allRows, ctx),
      triggerStatus: getBankEmailTriggerStatus_(),
      gmailAccounts: mapSafeGmailAccounts_(oauthAccounts, ctx),
      message: msg
    };
  } catch (err) {
    return { success: false, message: "Lỗi đồng bộ Gmail: " + err.toString() };
  }
}

function apiToggleBankEmailTrigger(token, enable, intervalMinutes) {
  try {
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "bao_cao", "view");
    if (ctx.role.PHAM_VI !== "TONG") {
      throw new Error("Chỉ Quản trị viên / Quản lý Tổng mới có quyền bật hoặc tắt Trigger tự động.");
    }

    const triggers = ScriptApp.getProjectTriggers();
    triggers.forEach(t => {
      if (t.getHandlerFunction() === "triggerSyncBankEmails") {
        ScriptApp.deleteTrigger(t);
      }
    });

    const allowed = [5, 10, 15, 30];
    const mins = allowed.indexOf(Number(intervalMinutes)) !== -1 ? Number(intervalMinutes) : 10;
    const props = PropertiesService.getScriptProperties();

    if (enable) {
      ScriptApp.newTrigger("triggerSyncBankEmails")
        .timeBased()
        .everyMinutes(mins)
        .create();
      props.setProperty("BANK_EMAIL_TRIGGER_MIN", String(mins));
      return {
        success: true,
        triggerStatus: { enabled: true, intervalMinutes: mins },
        message: "Đã bật Trigger tự động quét Gmail mỗi " + mins + " phút!"
      };
    }

    return {
      success: true,
      triggerStatus: { enabled: false, intervalMinutes: mins },
      message: "Đã tắt Trigger tự động quét Gmail."
    };
  } catch (err) {
    return { success: false, message: "Lỗi cấu hình Trigger: " + err.toString() };
  }
}

// ====================================================================
// 15. ANDROID BANK NOTIFICATION WEBHOOK & PARSER ĐA NGÂN HÀNG
// ====================================================================
const ANDROID_BANK_PACKAGE_MAP = {
  "com.vcb": { code: "VIETCOMBANK", name: "Vietcombank" },
  "vn.com.techcombank.bb.app": { code: "TECHCOMBANK", name: "Techcombank" },
  "com.mbmobile": { code: "MBBANK", name: "MB Bank" },
  "com.vnpay.bidv": { code: "BIDV", name: "BIDV" },
  "mobile.acb.com.vn": { code: "ACB", name: "ACB" },
  "com.vnpay.vpbankonline": { code: "VPBANK", name: "VPBank" },
  "com.sacombank.ewallet": { code: "SACOMBANK", name: "Sacombank" },
  "src.com.sacombank": { code: "SACOMBANK", name: "Sacombank" },
  "com.vnpay.agribank3g": { code: "AGRIBANK", name: "Agribank" },
  "com.vietinbank.ipay": { code: "VIETINBANK", name: "VietinBank" }
};

function getAndroidWebhookSecret_(createIfMissing) {
  const props = PropertiesService.getScriptProperties();
  let secret = String(props.getProperty("ANDROID_WEBHOOK_SECRET") || "").trim();
  if (!secret && createIfMissing) {
    secret = "BWL-" + Utilities.getUuid().replace(/-/g, "").toUpperCase();
    props.setProperty("ANDROID_WEBHOOK_SECRET", secret);
  }
  return secret;
}

function getAndroidWebhookLogs_() {
  try {
    const raw = PropertiesService.getScriptProperties().getProperty("ANDROID_WEBHOOK_LOGS");
    const arr = JSON.parse(raw || "[]");
    return Array.isArray(arr) ? arr : [];
  } catch (_) {
    return [];
  }
}

function appendAndroidWebhookLog_(entry) {
  try {
    const props = PropertiesService.getScriptProperties();
    const logs = getAndroidWebhookLogs_();
    logs.unshift(Object.assign({ time: formatDateTime_(new Date()) }, entry || {}));
    if (logs.length > 30) logs.length = 30;
    props.setProperty("ANDROID_WEBHOOK_LOGS", JSON.stringify(logs));
  } catch (_) {}
}

function apiGetAndroidWebhookConfig(token) {
  try {
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "bao_cao", "view");
    if (ctx.role.PHAM_VI !== "TONG") {
      throw new Error("Chỉ Quản trị viên / Quản lý Tổng mới có quyền xem cấu hình App Android.");
    }
    const secret = getAndroidWebhookSecret_(true);
    let webhookUrl = PROJECT_CONFIG.defaultWebAppUrl || "";
    if (!webhookUrl) {
      try { webhookUrl = ScriptApp.getService().getUrl() || ""; } catch (_) {}
    }
    return {
      success: true,
      webhookUrl: webhookUrl,
      secret: secret,
      recentLogs: getAndroidWebhookLogs_()
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

function apiRegenerateAndroidWebhookSecret(token) {
  try {
    const { ss } = getDb_();
    const ctx = getAuthContext_(ss, token);
    requirePerm_(ctx, "bao_cao", "view");
    if (ctx.role.PHAM_VI !== "TONG") {
      throw new Error("Chỉ Quản trị viên / Quản lý Tổng mới có quyền tạo lại mã bí mật.");
    }
    const secret = "BWL-" + Utilities.getUuid().replace(/-/g, "").toUpperCase();
    PropertiesService.getScriptProperties().setProperty("ANDROID_WEBHOOK_SECRET", secret);
    return {
      success: true,
      secret: secret,
      message: "Đã tạo mã bí mật mới! Hãy cập nhật lại mã trên App Android."
    };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

function verifyAndroidWebhookSecret_(provided) {
  const expected = getAndroidWebhookSecret_(false);
  const actual = String(provided || "").trim();
  if (!expected || !actual || actual !== expected) {
    throw new Error("Mã bí mật (Webhook Secret) không hợp lệ.");
  }
}

function handleAndroidBankPing_(body) {
  verifyAndroidWebhookSecret_(body && body.secret);
  return {
    success: true,
    serverTime: formatDateTime_(new Date()),
    message: "Kết nối tới server ARMY ENGLISH thành công!"
  };
}

function parseVnMoneyNumber_(raw) {
  let s = String(raw || "").trim().replace(/\s+/g, "");
  if (!s) return 0;
  s = s.replace(/^[+-]/, "");
  // Bỏ phần thập phân .00 hoặc ,00 ở cuối (VD: 1,500,000.00 hoặc 1.500.000,00)
  if (/^\d{1,3}(?:,\d{3})+\.\d{1,2}$/.test(s)) {
    s = s.replace(/\.\d{1,2}$/, "").replace(/,/g, "");
  } else if (/^\d{1,3}(?:\.\d{3})+,\d{1,2}$/.test(s)) {
    s = s.replace(/,\d{1,2}$/, "").replace(/\./g, "");
  } else {
    s = s.replace(/[.,]/g, "");
  }
  const n = Number(s);
  return isFinite(n) && n > 0 ? Math.round(n) : 0;
}

function detectAndroidBankInfo_(packageName, title, fullText) {
  const pkg = String(packageName || "").trim().toLowerCase();
  if (ANDROID_BANK_PACKAGE_MAP[pkg]) return ANDROID_BANK_PACKAGE_MAP[pkg];
  const hay = (String(title || "") + " " + String(fullText || "")).toLowerCase();
  if (hay.indexOf("vietcombank") !== -1 || hay.indexOf("vcb") !== -1) return { code: "VIETCOMBANK", name: "Vietcombank" };
  if (hay.indexOf("techcombank") !== -1 || hay.indexOf("tcb") !== -1) return { code: "TECHCOMBANK", name: "Techcombank" };
  if (hay.indexOf("mb bank") !== -1 || hay.indexOf("mbbank") !== -1) return { code: "MBBANK", name: "MB Bank" };
  if (hay.indexOf("bidv") !== -1) return { code: "BIDV", name: "BIDV" };
  if (hay.indexOf("acb") !== -1) return { code: "ACB", name: "ACB" };
  if (hay.indexOf("vpbank") !== -1) return { code: "VPBANK", name: "VPBank" };
  if (hay.indexOf("sacombank") !== -1) return { code: "SACOMBANK", name: "Sacombank" };
  if (hay.indexOf("agribank") !== -1) return { code: "AGRIBANK", name: "Agribank" };
  if (hay.indexOf("vietinbank") !== -1) return { code: "VIETINBANK", name: "VietinBank" };
  return { code: "ANDROID_BANK", name: String(title || pkg || "Ngân hàng").slice(0, 30) };
}

function parseAndroidBankNotification_(body) {
  const pkg = String((body && body.packageName) || "").trim();
  const title = String((body && body.title) || "").trim();
  const text = String((body && body.text) || "").trim();
  const bigText = String((body && body.bigText) || "").trim();
  const content = bigText && bigText.length >= text.length ? bigText : text;
  const combined = (title && content.toLowerCase().indexOf(title.toLowerCase()) === -1)
    ? (title + " | " + content)
    : (content || title);
  const cleanText = combined.replace(/\r?\n+/g, " ").replace(/\s+/g, " ").trim();

  if (!cleanText) return { ok: false, reason: "Thông báo trống" };

  const bankInfo = detectAndroidBankInfo_(pkg, title, cleanText);

  // Loại bỏ thông báo OTP / đăng nhập / quảng cáo rõ ràng nếu không có dấu biến động +/-
  const hasSignedMoney = /[+-]\s*\d[\d.,]*\s*(?:VND|VNĐ|đ|d\b)/i.test(cleanText) ||
    /(?:biến động|bien dong|số tiền|so tien)\s*[:\s]*[+-]\s*\d[\d.,]*/i.test(cleanText);
  const lower = cleanText.toLowerCase();
  if (!hasSignedMoney && /\b(otp|mã xác thực|ma xac thuc|smart otp|đăng nhập|dang nhap|mật khẩu|mat khau|ưu đãi|uu dai|khuyến mãi|khuyen mai|voucher|hoàn tiền đến|mở thẻ|vay tiêu dùng)\b/i.test(lower)) {
    return { ok: false, reason: "Không phải thông báo biến động số dư (OTP/QC)", bankInfo: bankInfo, cleanText: cleanText };
  }

  // 1. Trích xuất chiều biến động & số tiền
  let direction = "";
  let soTien = 0;

  // Pattern A: có dấu +/- rõ ràng kèm VND/VNĐ/đ (phổ biến nhất ở VCB, TCB, MB, BIDV, ACB, VPBank, Sacombank, Agribank, VietinBank)
  let m = cleanText.match(/([+-])\s*(\d[\d.,]*)\s*(?:VND|VNĐ|đ|d\b)/i);
  if (!m) {
    // Pattern B: "Số tiền: +500,000" hoặc "Biến động: -200.000" (không ghi đơn vị)
    m = cleanText.match(/(?:số tiền(?:\s*gd)?|so tien(?:\s*gd)?|biến động|bien dong|giao dịch|giao dich)\s*[:\s]+([+-])\s*(\d[\d.,]*)/i);
  }
  if (m) {
    direction = m[1] === "-" ? "TIEN_RA" : "TIEN_VAO";
    soTien = parseVnMoneyNumber_(m[2]);
  } else {
    // Pattern C: dạng câu tự nhiên ("Nhận được 500,000 VND", "Ghi có 1.000.000 đ", "Thanh toán 200,000 VND", "Tăng/Giảm ...")
    const mIn = cleanText.match(/(?:nhận được|nhan duoc|vừa nhận|vua nhan|ghi có|ghi co|cộng|cong|tăng|tang|tiền vào|tien vao)\s*[:\s]*\+?(\d[\d.,]*)\s*(?:VND|VNĐ|đ)/i);
    const mOut = cleanText.match(/(?:ghi nợ|ghi no|bị trừ|bi tru|trừ|tru|giảm|giam|thanh toán|thanh toan|chuyển tiền|chuyen tien|rút tiền|rut tien|tiền ra|tien ra)\s*[:\s]*-?(\d[\d.,]*)\s*(?:VND|VNĐ|đ)/i);
    if (mIn) {
      direction = "TIEN_VAO";
      soTien = parseVnMoneyNumber_(mIn[1]);
    } else if (mOut) {
      direction = "TIEN_RA";
      soTien = parseVnMoneyNumber_(mOut[1]);
    }
  }

  if (!soTien || soTien <= 0 || !direction) {
    return { ok: false, reason: "Không trích xuất được số tiền biến động", bankInfo: bankInfo, cleanText: cleanText };
  }

  // 2. Trích xuất Số dư (SD / Số dư / Số dư khả dụng / Số dư TK) — tránh nhầm "SD TK <stk> +/-..." của Vietcombank
  let soDu = 0;
  const balMatch = cleanText.match(/(?:số dư(?:\s*(?:hiện tại|khả dụng|tk|mới|cuối))?|so du(?:\s*(?:hien tai|kha dung|tk|moi|cuoi))?|\bSD\b(?:\s*(?:hiện tại|khả dụng))?|\bSdu\b|balance)\s*[:\s]+([+-]?\d[\d.,]*)\s*(?:VND|VNĐ|đ)?/i);
  if (balMatch) {
    soDu = parseVnMoneyNumber_(balMatch[1]);
  }

  // 3. Trích xuất Số tài khoản (hỗ trợ dạng "TK VCB 1029384756", "Tài khoản ****1234", "STK: ...")
  let soTaiKhoan = "";
  const stkMatch = cleanText.match(/(?:số\s*tk|so\s*tk|tài\s*khoản|tai\s*khoan|\bSTK\b|\bTK\b|account|acct)\s*(?:(?:thanh\s*toán|tt|số|so|vcb|vietcombank|tcb|techcombank|mb|mbbank|bidv|acb|vpb|vpbank|stb|sacombank|agr|agribank|vtb|vietinbank)\s*)*[:#.\s]*([0-9*xX]{4,20})/i);
  if (stkMatch) {
    soTaiKhoan = String(stkMatch[1] || "").trim();
  }

  // 4. Trích xuất Nội dung giao dịch
  let noiDung = "";
  const ndMatch = cleanText.match(/(?:nội\s*dung|noi\s*dung|\bND\b|diễn\s*giải|dien\s*giai|lời\s*nhắn|loi\s*nhan|mô\s*tả|mo\s*ta|ref)\s*[:\-]\s*(.+)$/i);
  if (ndMatch && ndMatch[1]) {
    noiDung = String(ndMatch[1])
      .replace(/\s*(?:số dư|so du|\bSD\b|thời gian|thoi gian|lúc|luc)\s*[:\s].*$/i, "")
      .trim();
  }
  if (!noiDung) {
    noiDung = content || cleanText;
  }

  // 5. Mã tham chiếu (nếu có FT..., Ref...)
  let maThamChieu = "";
  const refMatch = cleanText.match(/\b(FT\d{8,20}|REF[A-Z0-9]{5,20})\b/i);
  if (refMatch) maThamChieu = refMatch[1].toUpperCase();

  const postedMs = Number(body && body.postedAtMs) || Date.now();
  const gdDate = new Date(postedMs);

  return {
    ok: true,
    bankInfo: bankInfo,
    cleanText: cleanText,
    NGAN_HANG_NGUON: bankInfo.code,
    SO_TAI_KHOAN: soTaiKhoan,
    LOAI_BIEN_DONG: direction,
    SO_TIEN: soTien,
    SO_DU: soDu,
    NOI_DUNG: noiDung.slice(0, 300),
    MA_THAM_CHIEU: maThamChieu,
    NGAY_GIAO_DICH: formatDate_(gdDate),
    THOI_GIAN_GD: formatDateTime_(gdDate),
    POSTED_MS: postedMs
  };
}

function matchBankAccountForAndroid_(banks, bankInfo, rawStk) {
  const list = Array.isArray(banks) ? banks : [];
  const normExact = normalizeAccountNo_(rawStk);

  // Bước 1: Khớp chính xác STK (nếu không chứa ký tự che * / x)
  if (normExact && !/[*xX]/.test(String(rawStk || ""))) {
    const exact = list.find(b => normalizeAccountNo_(b.SO_TAI_KHOAN) === normExact);
    if (exact) return exact;
  }

  // Bước 2: Khớp theo 4+ chữ số cuối (hỗ trợ STK bị che dạng ****1234 / xxx1234)
  const trailingDigits = (String(rawStk || "").match(/(\d{4,10})$/) || [])[1] || "";
  if (trailingDigits) {
    const bankCodeUpper = String((bankInfo && bankInfo.code) || "").toUpperCase();
    const bankNameLower = String((bankInfo && bankInfo.name) || "").toLowerCase();
    const suffixMatches = list.filter(b => {
      const bStk = normalizeAccountNo_(b.SO_TAI_KHOAN);
      return bStk && bStk.endsWith(trailingDigits);
    });
    if (suffixMatches.length === 1) return suffixMatches[0];
    if (suffixMatches.length > 1) {
      const byBank = suffixMatches.find(b => {
        const tn = String(b.TEN_NGAN_HANG || "").toLowerCase();
        return (bankNameLower && tn.indexOf(bankNameLower) !== -1) ||
          (bankCodeUpper && tn.replace(/\s+/g, "").toUpperCase().indexOf(bankCodeUpper) !== -1);
      });
      if (byBank) return byBank;
    }
  }

  return null;
}

function handleAndroidBankNotify_(body) {
  verifyAndroidWebhookSecret_(body && body.secret);

  const pkg = String((body && body.packageName) || "").trim();
  const deviceName = String((body && body.deviceName) || "Android").trim();
  const parsed = parseAndroidBankNotification_(body);

  if (!parsed.ok) {
    appendAndroidWebhookLog_({
      bank: (parsed.bankInfo && parsed.bankInfo.name) || pkg || "Unknown",
      packageName: pkg,
      device: deviceName,
      status: "SKIPPED",
      reason: parsed.reason || "Không parse được",
      amount: 0,
      rawSnippet: String(parsed.cleanText || "").slice(0, 140)
    });
    return {
      success: true,
      skipped: true,
      message: parsed.reason || "Bỏ qua thông báo không phải biến động số dư."
    };
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const { ss } = getDb_();
    ensureSheetColumns_(ss, "BIEN_DONG_NGAN_HANG");

    const minuteBucket = Math.floor(parsed.POSTED_MS / 60000);
    const dedupSeed = [
      parsed.NGAN_HANG_NGUON,
      minuteBucket,
      parsed.LOAI_BIEN_DONG,
      parsed.SO_TIEN,
      normalizeAccountNo_(parsed.SO_TAI_KHOAN),
      String(parsed.NOI_DUNG || "").toLowerCase().replace(/\s+/g, " ").slice(0, 60)
    ].join("|");
    const maBienDong = "AND_" + sha256Hex_(dedupSeed).slice(0, 16).toUpperCase();

    const existingRows = readSheetRows_(ss, "BIEN_DONG_NGAN_HANG");
    if (existingRows.some(r => String(r.MA_BIEN_DONG || "").trim() === maBienDong)) {
      appendAndroidWebhookLog_({
        bank: parsed.bankInfo.name,
        packageName: pkg,
        device: deviceName,
        status: "DUPLICATE",
        reason: "Trùng giao dịch (" + maBienDong + ")",
        amount: parsed.SO_TIEN,
        rawSnippet: String(parsed.cleanText || "").slice(0, 140)
      });
      return { success: true, duplicate: true, maBienDong: maBienDong, message: "Giao dịch đã tồn tại (bỏ qua trùng)." };
    }

    const banks = readSheetRows_(ss, "DM_NGAN_HANG");
    const matchedBank = matchBankAccountForAndroid_(banks, parsed.bankInfo, parsed.SO_TAI_KHOAN);

    const record = {
      MA_BIEN_DONG: maBienDong,
      NGAY_GIAO_DICH: parsed.NGAY_GIAO_DICH,
      THOI_GIAN_GD: parsed.THOI_GIAN_GD,
      NGAN_HANG_NGUON: parsed.NGAN_HANG_NGUON,
      SO_TAI_KHOAN: matchedBank ? matchedBank.SO_TAI_KHOAN : parsed.SO_TAI_KHOAN,
      MA_NGAN_HANG: matchedBank ? matchedBank.MA_NGAN_HANG : "",
      TEN_NGAN_HANG: matchedBank ? matchedBank.TEN_NGAN_HANG : parsed.bankInfo.name,
      CHI_NHANH: matchedBank ? matchedBank.CHI_NHANH : "",
      LOAI_BIEN_DONG: parsed.LOAI_BIEN_DONG,
      SO_TIEN: parsed.SO_TIEN,
      SO_DU: parsed.SO_DU,
      NOI_DUNG: parsed.NOI_DUNG,
      MA_THAM_CHIEU: parsed.MA_THAM_CHIEU,
      EMAIL_NGUOI_GUI: "ANDROID:" + deviceName + (pkg ? " (" + pkg + ")" : ""),
      NGAY_DONG_BO: formatDateTime_(new Date())
    };

    appendRowsBulk_(ss, "BIEN_DONG_NGAN_HANG", [record]);

    appendAndroidWebhookLog_({
      bank: record.TEN_NGAN_HANG,
      packageName: pkg,
      device: deviceName,
      status: "SAVED",
      reason: (record.LOAI_BIEN_DONG === "TIEN_VAO" ? "+" : "-") + record.SO_TIEN + (matchedBank ? "" : " (Chưa khớp DM)"),
      amount: record.SO_TIEN,
      rawSnippet: String(parsed.cleanText || "").slice(0, 140)
    });

    return {
      success: true,
      maBienDong: maBienDong,
      matchedBank: Boolean(matchedBank),
      message: "Đã lưu biến động " + record.TEN_NGAN_HANG + " (" + record.LOAI_BIEN_DONG + " " + record.SO_TIEN + ")"
    };
  } finally {
    lock.releaseLock();
  }
}
