/**
 * ==============================================================================
 * PTN Time Attendant - Core Module (State, API Client, Clock & Utilities)
 * Website: https://ptntime.pages.dev
 * ==============================================================================
 */

/**
 * PTN Time Attendant — Main Frontend Application Engine
 * บริษัท พีทีเอ็น ฟาร์มาเซ็นเตอร์ จำกัด
 * Website: https://ptntime.pages.dev
 */

const API_URL = '/api';

const PTN_INCIDENT_CATEGORY_LABELS = {
  SALARY_ADVANCE: '💳 เบิกเงินเดือนล่วงหน้า',
  STAFF_LOAN: '🏦 เงินกู้ยืมพนักงาน',
  CASH_SHORT: '💵 เงินสดขาด',
  GOODS_DAMAGE: '📦 สินค้าเสียหาย',
  STOCK_LOSS: '🔍 สต็อกหาย',
  PROPERTY_DAMAGE: '🏢 ทรัพย์สินร้าน',
  OTHER: '📝 อื่นๆ'
};

function getIncidentCategoryLabel(cat) {
  var key = String(cat || 'OTHER').toUpperCase();
  return PTN_INCIDENT_CATEGORY_LABELS[key] || cat || '📝 อื่นๆ';
}

function escIncidentHtml(val) {
  if (typeof escapeHtml === 'function') return escapeHtml(val);
  return String(val === null || val === undefined ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showIncidentEvidencePhotoModal(url) {
  if (!url) return;
  if (typeof Swal !== 'undefined') {
    Swal.fire({
      title: '📷 รูปถ่ายหลักฐาน',
      html: `
        <div class="mt-2 max-h-[65vh] overflow-auto bg-slate-50 rounded-2xl p-2 border border-slate-200">
          <img src="${escIncidentHtml(url)}" class="max-w-full max-h-[60vh] mx-auto rounded-xl object-contain" alt="Evidence" />
        </div>
      `,
      width: 'auto',
      showCloseButton: true,
      confirmButtonText: 'ปิดหน้าต่าง',
      confirmButtonColor: '#0284c7'
    });
  } else {
    window.open(url, '_blank');
  }
}

/**
 * Generic API Client for PTN Time (with retry capability for transient network/server issues)
 */
async function callApi(action, payload = {}, retryCount = 0) {
  if (typeof action === 'object' && action !== null) {
    payload = action;
    action = payload.action;
  }
  payload = payload || {};
  const bodyData = { action, ...payload };
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bodyData)
    });
    if (!res.ok) {
      if ((res.status === 502 || res.status === 503 || res.status === 504) && retryCount < 3) {
        await new Promise(r => setTimeout(r, 1000 * (retryCount + 1)));
        return callApi(action, payload, retryCount + 1);
      }
      throw new Error(`HTTP Error: ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    if (retryCount < 3 && err && err.message && (err.message.includes('Failed to fetch') || err.message.includes('NetworkError') || err.message.includes('503'))) {
      await new Promise(r => setTimeout(r, 1000 * (retryCount + 1)));
      return callApi(action, payload, retryCount + 1);
    }
    throw err;
  }
}
window.callApi = callApi;

function timeToMinutes(tStr) {
  if (!tStr) return 0;
  const parts = String(tStr).split(':');
  const h = parseInt(parts[0], 10) || 0;
  const m = parseInt(parts[1], 10) || 0;
  return h * 60 + m;
}

function minutesToTime(totalMins) {
  const h = Math.floor(totalMins / 60) % 24;
  const m = Math.floor(totalMins % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function getActiveCutoffPeriodString() {
  const bkk = new Date(Date.now() + 7 * 3600 * 1000);
  let curY = bkk.getUTCFullYear();
  let curM = bkk.getUTCMonth() + 1; // 1-12
  const curD = bkk.getUTCDate();
  const cutDay = Number(appSettings?.cutoff_day) || 25;

  if (cutDay < 30 && curD > cutDay) {
    curM += 1;
    if (curM > 12) {
      curM = 1;
      curY += 1;
    }
  }
  return `${curY}-${String(curM).padStart(2, '0')}`;
}

function formatDateThaiBE(dateStr) {
  if (!dateStr || dateStr === '-') return '-';
  const s = String(dateStr).trim();
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(s)) return s;
  const parts = s.substring(0, 10).split('-');
  if (parts.length === 3) {
    const y = parseInt(parts[0], 10);
    const m = parts[1];
    const d = parts[2];
    if (!isNaN(y) && y > 0) {
      const beYear = y < 2400 ? (y + 543) : y;
      return `${d}/${m}/${beYear}`;
    }
  }
  return dateStr;
}

function formatThaiDateTimeBE(dtStr) {
  if (!dtStr || dtStr === '-') return '-';
  const s = String(dtStr).trim();
  if (s.indexOf('T') !== -1 || s.indexOf('Z') !== -1) {
    try {
      const d = new Date(s);
      if (!isNaN(d.getTime())) {
        const bkk = new Date(d.getTime() + (7 * 3600 * 1000) + (d.getTimezoneOffset() * 60 * 1000));
        const y = bkk.getFullYear() + 543;
        const m = (bkk.getMonth() + 1 < 10 ? '0' : '') + (bkk.getMonth() + 1);
        const day = (bkk.getDate() < 10 ? '0' : '') + bkk.getDate();
        const hh = (bkk.getHours() < 10 ? '0' : '') + bkk.getHours();
        const mm = (bkk.getMinutes() < 10 ? '0' : '') + bkk.getMinutes();
        return `${day}/${m}/${y} ${hh}:${mm} น.`;
      }
    } catch(e) {}
  }
  if (s.length >= 16) {
    const datePart = s.substring(0, 10);
    const timePart = s.substring(11, 16);
    return `${formatDateThaiBE(datePart)} ${timePart} น.`;
  }
  return formatDateThaiBE(s);
}

function normalizeDateToIso(str) {
  if (!str) return '';
  const s = String(str).trim();
  const match = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (match) {
    const d = (match[1].length < 2 ? '0' : '') + match[1];
    const m = (match[2].length < 2 ? '0' : '') + match[2];
    let y = parseInt(match[3], 10);
    if (y > 2400) y -= 543;
    return `${y}-${m}-${d}`;
  }
  return s.substring(0, 10);
}

function updateLeaveStartDateThaiHint() {
  const el = document.getElementById('leaveStartDate');
  const hint = document.getElementById('leaveStartDateThaiHint');
  if (el && hint) {
    hint.textContent = el.value ? ('📅 (พ.ศ.): ' + formatDateThaiBE(el.value)) : '';
  }
}

function updateLeaveEndDateThaiHint() {
  const el = document.getElementById('leaveEndDate');
  const hint = document.getElementById('leaveEndDateThaiHint');
  if (el && hint) {
    hint.textContent = el.value ? ('📅 (พ.ศ.): ' + formatDateThaiBE(el.value)) : '';
  }
}

function updateOtDateThaiHint() {
  const el = document.getElementById('otDate');
  const hint = document.getElementById('otDateThaiHint');
  if (el && hint) {
    hint.textContent = el.value ? ('📅 (พ.ศ.): ' + formatDateThaiBE(el.value)) : '';
  }
}

// Global State
var currentEmployee = null;
var employeeList = [];
var branchList = [];
var appSettings = {
  office_lat: 13.7278956,
  office_lng: 100.5241234,
  geofence_radius_meters: 200,
  cutoff_day: 25,
  work_start_time: '09:30',
  grace_period_morning_minutes: 0,
  lunch_start_time: '13:00',
  lunch_end_time: '14:00',
  grace_period_afternoon_minutes: 0,
  work_end_time: '19:00',
  ot_start_time: '19:00',
  sunday_ot_rate: 1.0,
  ot_rounding_mode: 'HALF_HOUR',
  advance_day_of_week: 'SATURDAY',
  advance_special_dates: '',
  advance_start_time: '09:00',
  advance_end_time: '18:00',
  advance_daily_rate: 250,
  advance_max_amount: 3000,
  enable_leave_requests: 'true',
  enable_ot_requests: 'true',
  enable_advance_requests: 'true',
  allow_direct_gps: 'true',
  qr_mode: 'HYBRID',
  break_tracking_mode: 'AUTO_DEDUCT',
  break_duration_minutes: 60,
  enable_face_detection: 'true',
  unlock_method_password: 'true',
  unlock_method_qr: 'true',
  unlock_method_remote: 'true',
  leave_type_sick_with_cert: 'true',
  leave_type_sick_no_cert: 'true',
  leave_type_business: 'false',
  leave_type_annual: 'false',
  leave_type_without_pay: 'false',
  enable_payslip: 'true',
  payslip_release_mode: 'CLOSED_PERIODS_ONLY',
  system_maintenance_mode: 'false',
  system_maintenance_message: 'ระบบลงเวลา PTN Time อยู่ระหว่างปิดปรับปรุงชั่วคราว เพื่อเพิ่มประสิทธิภาพการทำงาน ขออภัยในความไม่สะดวก',
  enable_selfie_greetings: 'true',
  enable_selfie_clockin_greetings: 'true',
  enable_selfie_break_greetings: 'true',
  enable_selfie_clockout_greetings: 'true',
  enable_daily_fortune: 'true',
  festival_theme_mode: 'AUTO',
  enable_birthday_greeting: 'true',
  enable_saturday_greeting: 'true',
  selfie_custom_messages: 'สวัสดีตอนเช้าค่ะ วันนี้ยิ้มสดใสมาก ขอให้เป็นวันที่ราบรื่นและมีความสุขนะคะ 🌸\nพร้อมลุยงานวันนี้! ยิ้มรับลูกค้าด้วยหัวใจบริการค่ะ ✨\nเริ่มต้นวันใหม่ด้วยพลังบวก ขอให้การทำงานวันนี้ราบรื่นสำเร็จทุกสิ่งนะคะ 💖',
  selfie_custom_messages_break: 'ทานอาหารกลางวันให้อร่อยนะคะ ชาร์จพลังให้เต็มที่ 🍜🍱\nพักสายตาและผ่อนคลายความเหนื่อยล้าสักครู่ค่ะ ☕🍰\nชาร์จพลังเต็มที่แล้ว พร้อมลุยงานช่วงบ่ายอย่างสดชื่นค่ะ 💪✨',
  selfie_custom_messages_out: 'ขอบคุณสำหรับความทุ่มเทในวันนี้นะคะ ทำงานเหนื่อยมาทั้งวันแล้ว เก่งมากๆ ค่ะ 👏💖\nเดินทางกลับบ้านโดยสวัสดิภาพนะคะ พักผ่อนให้เต็มที่ พรุ่งนี้พบกันใหม่ค่ะ 🚗🏠\nทำงานสำเร็จไปอีกวันแล้ว วันนี้คุณทำได้ยอดเยี่ยมมากค่ะ 🌟'
};
var currentLocation = null;
var currentDistanceMeters = null;
var cameraStream = null;
var capturedPhoto = null;
var supervisorSession = null;
var html5QrScannerInstance = null;
var pendingScanType = 'IN'; // 'IN', 'OUT', or 'UNLOCK'
var pendingClockData = null; // { type, qrToken } for two-step clock-in/out
var isDeviceLocked = false;
var masterQrInterval = null;
var isPayslipUnlocked = false;
var currentPayslipData = null;
var isClockSubmitting = false; // High-concurrency debounce flag

const LEAVE_TYPES_MASTER = [
  { key: 'leave_type_sick_with_cert', value: 'SICK_WITH_CERT', label: 'ลาป่วยมีใบรับรองแพทย์' },
  { key: 'leave_type_sick_no_cert', value: 'SICK_NO_CERT', label: 'ลาป่วยไม่มีใบรับรองแพทย์' },
  { key: 'leave_type_business', value: 'BUSINESS', label: 'ลากิจส่วนตัว' },
  { key: 'leave_type_annual', value: 'ANNUAL', label: 'ลาพักร้อน' },
  { key: 'leave_type_without_pay', value: 'WITHOUT_PAY', label: 'ลาไม่รับค่าจ้าง' }
];

const LEAVE_TYPE_LABELS = {
  'SICK_WITH_CERT': 'ลาป่วยมีใบรับรองแพทย์',
  'SICK_NO_CERT': 'ลาป่วยไม่มีใบรับรองแพทย์',
  'BUSINESS': 'ลากิจส่วนตัว',
  'ANNUAL': 'ลาพักร้อน',
  'WITHOUT_PAY': 'ลาไม่รับค่าจ้าง'
};

function renderLeaveTypeOptions() {
  const sel = document.getElementById('leaveType');
  if (!sel) return;

  const currentVal = sel.value;
  sel.innerHTML = '';

  const activeTypes = LEAVE_TYPES_MASTER.filter(item => {
    if (item.key === 'leave_type_sick_with_cert' || item.key === 'leave_type_sick_no_cert') {
      return appSettings[item.key] !== 'false';
    }
    return appSettings[item.key] === 'true';
  });

  if (activeTypes.length === 0) {
    activeTypes.push(LEAVE_TYPES_MASTER[0], LEAVE_TYPES_MASTER[1]);
  }

  activeTypes.forEach(t => {
    const opt = document.createElement('option');
    opt.value = t.value;
    opt.textContent = t.label;
    sel.appendChild(opt);
  });

  if (currentVal && activeTypes.some(t => t.value === currentVal)) {
    sel.value = currentVal;
  }
}

function setPersistentCookie(name, value, days = 365) {
  try {
    const expires = new Date(Date.now() + days * 86400 * 1000).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
  } catch (e) {}
}

function getPersistentCookie(name) {
  try {
    const prefix = name + '=';
    const parts = document.cookie.split(';');
    for (let i = 0; i < parts.length; i++) {
      const c = parts[i].trim();
      if (c.startsWith(prefix)) {
        return decodeURIComponent(c.substring(prefix.length));
      }
    }
  } catch (e) {}
  return null;
}

function deletePersistentCookie(name) {
  try {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax`;
  } catch (e) {}
}

function openPersistDb() {
  return new Promise((resolve, reject) => {
    try {
      if (!window.indexedDB) return reject(new Error('No IDB'));
      const req = indexedDB.open('ptn_time_persist', 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (e) {
      reject(e);
    }
  });
}

async function idbPersistSet(key, val) {
  try {
    const db = await openPersistDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction('kv', 'readwrite');
      tx.objectStore('kv').put(val, key);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch (e) {}
}

async function idbPersistGet(key) {
  try {
    const db = await openPersistDb();
    const res = await new Promise((resolve, reject) => {
      const tx = db.transaction('kv', 'readonly');
      const req = tx.objectStore('kv').get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return res;
  } catch (e) {
    return null;
  }
}

async function idbPersistRemove(key) {
  try {
    const db = await openPersistDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction('kv', 'readwrite');
      tx.objectStore('kv').delete(key);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch (e) {}
}

function savePersistentSession(empObj) {
  if (!empObj || !empObj.empId) return;
  const jsonStr = JSON.stringify(empObj);
  try { localStorage.setItem('ptn_time_emp', jsonStr); } catch (e) {}
  const compact = JSON.stringify({
    empId: empObj.empId,
    fullName: empObj.fullName || empObj.full_name || '',
    nickname: empObj.nickname || '',
    department: empObj.department || '',
    position: empObj.position || '',
    branchId: empObj.branchId || empObj.branch_id || 'B01'
  });
  setPersistentCookie('ptn_time_emp', compact, 365);
  idbPersistSet('ptn_time_emp', jsonStr);
}

function clearPersistentSession() {
  try { localStorage.removeItem('ptn_time_emp'); } catch (e) {}
  deletePersistentCookie('ptn_time_emp');
  idbPersistRemove('ptn_time_emp');
}

// Synchronously hydrate cached settings & employee immediately to prevent initial UI flash
try {
  const cachedSettings = localStorage.getItem('ptn_app_settings');
  if (cachedSettings) {
    appSettings = { ...appSettings, ...JSON.parse(cachedSettings) };
  }
  let cachedEmp = localStorage.getItem('ptn_time_emp');
  if (!cachedEmp) {
    cachedEmp = getPersistentCookie('ptn_time_emp');
    if (cachedEmp) {
      try { localStorage.setItem('ptn_time_emp', cachedEmp); } catch (e) {}
    }
  }
  if (cachedEmp) {
    currentEmployee = JSON.parse(cachedEmp);
  }
  const cachedFont = localStorage.getItem('ptn_time_font_size') || 'lg';
  document.documentElement.setAttribute('data-font-size', cachedFont);
} catch(e) {}

function getOrCreateDeviceId() {
  let id = null;
  try { id = localStorage.getItem('ptn_device_id'); } catch (e) {}
  if (!id) {
    id = getPersistentCookie('ptn_device_id');
  }
  if (!id) {
    id = 'dev-' + Math.random().toString(36).substring(2, 9) + '-' + Date.now().toString(36);
  }
  try { localStorage.setItem('ptn_device_id', id); } catch (e) {}
  setPersistentCookie('ptn_device_id', id, 365);
  idbPersistSet('ptn_device_id', id);
  return id;
}



function initLiveClock() {
  const thaiDays = ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์'];
  const thaiMonths = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];

  function update() {
    const now = new Date();
    const dStr = thaiDays[now.getDay()] + 'ที่ ' + now.getDate() + ' ' + thaiMonths[now.getMonth()] + ' ' + (now.getFullYear() + 543);
    const dateEl = document.getElementById('liveDateThai');
    if (dateEl) dateEl.textContent = dStr;

    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    const s = String(now.getSeconds()).padStart(2, '0');
    const clockEl = document.getElementById('liveClock');
    if (clockEl) clockEl.textContent = `${h}:${m}:${s}`;
  }

  update();
  setInterval(update, 1000);
}


// ==============================================================================
// 2. DATA LOADING & STATE
// ==============================================================================
async function loadInitialData() {
  try {
    const empParam = (currentEmployee && currentEmployee.empId) ? ('&empId=' + encodeURIComponent(currentEmployee.empId)) : '';
    const res = await fetch(API_URL + '?action=getInitialData' + empParam);
    const data = await res.json();
    if (data.success) {
      if (data.settings) {
        appSettings = { ...appSettings, ...data.settings };
        try {
          localStorage.setItem('ptn_app_settings', JSON.stringify(appSettings));
        } catch(e) {}
      }
      employeeList = data.employees || [];
      if (data.branches) {
        branchList = data.branches;
      }
      if (data.companyHolidays && Array.isArray(data.companyHolidays)) {
        window.companyHolidays = data.companyHolidays;
      }

      // Synchronize currentEmployee with updated data from employeeList
      if (currentEmployee && currentEmployee.empId) {
        const freshEmp = employeeList.find(e => e.empId === currentEmployee.empId);
        if (freshEmp) {
          currentEmployee = { ...currentEmployee, ...freshEmp };
          savePersistentSession(currentEmployee);
        }
      }

      populateEmployeeDropdown();
      updateHeaderEmployeeView();
      applyFeatureToggles();
      checkMaintenanceMode();
      checkAppAnnouncement(data.announcement);

      // Recalculate GPS location for this employee's branch
      if (currentLocation) {
        getCurrentLocation(true, false);
      }
    }
  } catch (e) {
    console.warn('Backend API connection note:', e);
  }
}

// ==============================================================================
// MAINTENANCE MODE CONTROLLERS
// ==============================================================================
function checkMaintenanceMode() {
  const isMaint = appSettings && (appSettings.system_maintenance_mode === 'true' || appSettings.system_maintenance_mode === true);
  const isBypassed = sessionStorage.getItem('ptn_admin_maintenance_bypass') === 'true';
  const maintScreen = document.getElementById('maintenanceScreen');
  const msgEl = document.getElementById('maintenanceMessageDisplay');

  if (msgEl && appSettings && appSettings.system_maintenance_message) {
    msgEl.textContent = appSettings.system_maintenance_message;
  }

  if (isMaint && !isBypassed) {
    if (maintScreen) maintScreen.classList.remove('hidden');
    removeAdminMaintenanceBanner();
  } else {
    if (maintScreen) maintScreen.classList.add('hidden');
    if (isMaint && isBypassed) {
      showAdminMaintenanceBanner();
    } else {
      removeAdminMaintenanceBanner();
    }
  }
}


function showAdminMaintenanceBanner() {
  let banner = document.getElementById('adminMaintenanceBanner');
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'adminMaintenanceBanner';
    banner.className = 'w-full bg-rose-600 text-white text-xs font-bold py-2 px-4 flex items-center justify-between shadow-md z-40 sticky top-0';
    banner.innerHTML = `
      <div class="flex items-center gap-2">
        <span class="animate-pulse">⚠️</span>
        <span>โหมดปิดปรับปรุงระบบทำงานอยู่ (พนักงานทั่วไปจะไม่สามารถใช้งานได้)</span>
      </div>
      <button onclick="exitAdminMaintenanceBypass()" class="px-2.5 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-[11px] font-semibold transition active:scale-95">
        ออกจากโหมดผู้ดูแล
      </button>
    `;
    const header = document.querySelector('header');
    if (header && header.parentNode) {
      header.parentNode.insertBefore(banner, header);
    } else {
      document.body.prepend(banner);
    }
  }
}

function removeAdminMaintenanceBanner() {
  const banner = document.getElementById('adminMaintenanceBanner');
  if (banner) banner.remove();
}

function exitAdminMaintenanceBypass() {
  sessionStorage.removeItem('ptn_admin_maintenance_bypass');
  sessionStorage.removeItem('ptn_admin_user');
  checkMaintenanceMode();
}

async function promptAdminMaintenanceBypass() {
  const { value: formValues } = await Swal.fire({
    title: '🔑 ล็อกอินผู้ดูแลระบบ (Admin / Supervisor)',
    html: `
      <div class="space-y-3 text-left">
        <div>
          <label class="text-xs font-bold text-slate-700">ชื่อผู้ใช้งาน (Username):</label>
          <input id="swalAdminUser" placeholder="กรอกชื่อผู้ใช้..." autocomplete="username" class="w-full text-xs p-2.5 border border-slate-300 rounded-xl outline-none mt-1">
        </div>
        <div>
          <label class="text-xs font-bold text-slate-700">รหัสผ่าน (Password):</label>
          <input id="swalAdminPass" type="password" class="w-full text-xs p-2.5 border border-slate-300 rounded-xl outline-none mt-1" placeholder="รหัสผ่านผู้ดูแลระบบ">
        </div>
      </div>
    `,
    focusConfirm: false,
    showCancelButton: true,
    confirmButtonText: 'เข้าสู่ระบบ',
    cancelButtonText: 'ยกเลิก',
    confirmButtonColor: '#0284c7',
    cancelButtonColor: '#64748b',
    preConfirm: () => {
      const u = document.getElementById('swalAdminUser').value.trim();
      const p = document.getElementById('swalAdminPass').value.trim();
      if (!u || !p) {
        Swal.showValidationMessage('กรุณากรอกชื่อผู้ใช้และรหัสผ่าน');
        return false;
      }
      return { u, p };
    }
  });

  if (!formValues) return;

  try {
    Swal.fire({ title: 'กำลังตรวจสอบสิทธิ์...', didOpen: () => Swal.showLoading() });
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'supervisorLogin',
        username: formValues.u,
        password: formValues.p
      })
    });
    const data = await res.json();
    if (data.success) {
      sessionStorage.setItem('ptn_admin_maintenance_bypass', 'true');
      sessionStorage.setItem('ptn_admin_user', data.user ? data.user.username : formValues.u);
      checkMaintenanceMode();
      Swal.fire({
        icon: 'success',
        title: 'ยืนยันสิทธิ์สำเร็จ!',
        text: 'คุณสามารถเข้าใช้งานและทดสอบระบบได้ตามปกติในระหว่างปิดปรับปรุง',
        timer: 1800,
        showConfirmButton: false
      });
    } else {
      Swal.fire('เข้าสู่ระบบไม่สำเร็จ', data.message || 'รหัสผ่านไม่ถูกต้อง', 'error');
    }
  } catch(e) {
    Swal.fire('เกิดข้อผิดพลาด', e.message, 'error');
  }
}

function handleMaintenanceResponse(data) {
  if (data && data.maintenance) {
    if (data.settings) {
      appSettings = { ...appSettings, ...data.settings };
      try {
        localStorage.setItem('ptn_app_settings', JSON.stringify(appSettings));
      } catch(e) {}
    }
    checkMaintenanceMode();
    Swal.fire({
      icon: 'warning',
      title: 'ระบบปิดปรับปรุงชั่วคราว',
      text: data.message || 'อยู่ระหว่างปิดปรับปรุงระบบ'
    });
    return true;
  }
  return false;
}

function getCurrentEmployeeTargetBranch() {
  if (!currentEmployee) {
    return branchList[0] || {
      branch_id: 'B01',
      branch_name: 'สำนักงานใหญ่',
      lat: appSettings.office_lat,
      lng: appSettings.office_lng,
      radius_meters: appSettings.geofence_radius_meters || 200,
      work_start_time: appSettings.work_start_time || '09:30',
      work_end_time: appSettings.work_end_time || '19:00',
      lunch_start_time: appSettings.lunch_start_time || '13:00',
      lunch_end_time: appSettings.lunch_end_time || '14:00'
    };
  }

  const isRoaming = (currentEmployee.allowAllBranches === true || currentEmployee.allow_all_branches === 'true');

  if (isRoaming && currentLocation && branchList.length > 0) {
    let closest = null;
    let minDistance = Infinity;
    for (const b of branchList) {
      if (b.lat && b.lng && b.status !== 'INACTIVE') {
        const dist = calculateHaversineMeters(currentLocation.lat, currentLocation.lng, b.lat, b.lng);
        if (dist !== null && dist < minDistance) {
          minDistance = dist;
          closest = b;
        }
      }
    }
    if (closest) return closest;
  }

  const bId = currentEmployee.branchId || currentEmployee.branch_id || 'B01';
  const target = branchList.find(b => b.branch_id === bId);
  if (target) return target;

  return branchList[0] || {
    branch_id: 'B01',
    branch_name: 'สำนักงานใหญ่',
    lat: appSettings.office_lat,
    lng: appSettings.office_lng,
    radius_meters: appSettings.geofence_radius_meters || 200,
    work_start_time: appSettings.work_start_time || '09:30',
    work_end_time: appSettings.work_end_time || '19:00',
    lunch_start_time: appSettings.lunch_start_time || '13:00',
    lunch_end_time: appSettings.lunch_end_time || '14:00'
  };
}

function updateShiftDisplay() {
  const shiftEl = document.getElementById('shiftTickerText');
  const lunchEl = document.getElementById('shiftLunchText');
  const branchBadge = document.getElementById('shiftBranchBadge');
  const lateEl = document.getElementById('todayLateInfo');

  const targetBranch = window.currentBranchConfig || getCurrentEmployeeTargetBranch();
  const isRoaming = currentEmployee && (currentEmployee.allowAllBranches === true || currentEmployee.allow_all_branches === 'true');

  const startTime = targetBranch ? (targetBranch.workStartTime || targetBranch.work_start_time || appSettings.work_start_time || '09:30') : (appSettings.work_start_time || '09:30');
  const endTime = targetBranch ? (targetBranch.workEndTime || targetBranch.work_end_time || appSettings.work_end_time || '19:00') : (appSettings.work_end_time || '19:00');
  const lunchStart = targetBranch ? (targetBranch.lunchStartTime || targetBranch.lunch_start_time || appSettings.lunch_start_time || '13:00') : (appSettings.lunch_start_time || '13:00');
  const lunchEnd = targetBranch ? (targetBranch.lunchEndTime || targetBranch.lunch_end_time || appSettings.lunch_end_time || '14:00') : (appSettings.lunch_end_time || '14:00');
  const bName = targetBranch ? (targetBranch.branchName || targetBranch.branch_name || 'สำนักงานใหญ่') : 'สำนักงานใหญ่';
  const branchName = isRoaming ? `${bName} (Roaming)` : bName;

  if (shiftEl) {
    shiftEl.textContent = `${startTime} - ${endTime} น.`;
  }
  if (lunchEl) {
    lunchEl.textContent = `🍱 พัก ${lunchStart} - ${lunchEnd} น.`;
  }
  if (branchBadge) {
    branchBadge.textContent = branchName;
    if (isRoaming) {
      branchBadge.className = 'text-[11px] bg-amber-100 text-amber-800 font-semibold px-2 py-0.5 rounded-full border border-amber-200';
    } else {
      branchBadge.className = 'text-[11px] bg-sky-100 text-sky-800 font-semibold px-2 py-0.5 rounded-full border border-sky-200';
    }
  }
  if (lateEl && (!window.currentTodayLog || !window.currentTodayLog.clock_in)) {
    lateEl.textContent = `เกณฑ์ ${startTime} น.`;
    lateEl.className = 'text-xs sm:text-sm text-emerald-700 font-normal';
  }
}


function applyFeatureToggles() {
  if (typeof syncDailyFortuneEntryCard === 'function') {
    syncDailyFortuneEntryCard();
  }
  const leaveBtn = document.getElementById('subTabBtnLeave');
  const otBtn = document.getElementById('subTabBtnOt');
  const advBtn = document.getElementById('subTabBtnAdvance');

  const leaveContent = document.getElementById('subTabLeaveContent');
  const otContent = document.getElementById('subTabOtContent');
  const advContent = document.getElementById('subTabAdvanceContent');

  if (leaveBtn) {
    if (appSettings.enable_leave_requests === 'false') {
      leaveBtn.classList.add('hidden');
      leaveContent?.classList.add('hidden');
    } else {
      leaveBtn.classList.remove('hidden');
    }
  }
  if (otBtn) {
    if (appSettings.enable_ot_requests === 'false') {
      otBtn.classList.add('hidden');
      otContent?.classList.add('hidden');
    } else {
      otBtn.classList.remove('hidden');
    }
  }
  if (advBtn) {
    if (appSettings.enable_advance_requests === 'false') {
      advBtn.classList.add('hidden');
      advContent?.classList.add('hidden');
    } else {
      advBtn.classList.remove('hidden');
    }
  }

  const quickAdv = document.getElementById('quickBtnAdvance');
  if (quickAdv) {
    if (appSettings.enable_advance_requests === 'false') quickAdv.classList.add('hidden');
    else quickAdv.classList.remove('hidden');
  }
  const quickLeave = document.getElementById('quickBtnLeave');
  if (quickLeave) {
    if (appSettings.enable_leave_requests === 'false') quickLeave.classList.add('hidden');
    else quickLeave.classList.remove('hidden');
  }

  const directGpsContainer = document.getElementById('containerDirectGps');
  if (directGpsContainer) {
    if (appSettings.allow_direct_gps === 'false') {
      directGpsContainer.classList.add('hidden');
    } else {
      directGpsContainer.classList.remove('hidden');
    }
  }

  const breakDirectGpsContainer = document.getElementById('containerBreakDirectGps');
  if (breakDirectGpsContainer) {
    if (appSettings.allow_direct_gps === 'false') {
      breakDirectGpsContainer.classList.add('hidden');
    } else {
      breakDirectGpsContainer.classList.remove('hidden');
    }
  }

  const heroDirectGps = document.getElementById('containerHeroDirectGps');
  if (heroDirectGps) {
    if (appSettings.allow_direct_gps === 'false') {
      heroDirectGps.classList.add('hidden');
    }
  }

  // Device unlock methods toggles
  const pwContainer = document.getElementById('unlockMethodPasswordContainer');
  const qrContainer = document.getElementById('unlockMethodQrContainer');
  const remoteContainer = document.getElementById('unlockMethodRemoteContainer');
  const noMethodNotice = document.getElementById('unlockNoMethodNotice');

  const pwEnabled = appSettings.unlock_method_password !== 'false';
  const qrEnabled = appSettings.unlock_method_qr !== 'false';
  const remoteEnabled = appSettings.unlock_method_remote !== 'false';

  if (pwContainer) pwContainer.classList.toggle('hidden', !pwEnabled);
  if (qrContainer) qrContainer.classList.toggle('hidden', !qrEnabled);
  if (remoteContainer) remoteContainer.classList.toggle('hidden', !remoteEnabled);
  if (noMethodNotice) noMethodNotice.classList.toggle('hidden', pwEnabled || qrEnabled || remoteEnabled);

  const clockSub = document.getElementById('liveClockSubtext');
  if (clockSub) {
    clockSub.textContent = 'ระบบพร้อมลงเวลา';
  }

  const histCutoff = document.getElementById('historyCutoffLabel');
  if (histCutoff) {
    const cutDay = Number(appSettings.cutoff_day) || 25;
    if (cutDay >= 30) {
      histCutoff.textContent = 'รอบตัดวิก วันที่ 1 ถึงสิ้นเดือน ประจำเดือน';
    } else {
      histCutoff.textContent = `รอบตัดวิก ${cutDay + 1} ถึง ${cutDay} ประจำเดือน`;
    }
  }

  // Payslip Feature Toggle
  const payslipEnabled = (appSettings.enable_payslip !== 'false');
  const navPayslip = document.getElementById('navBtnPayslip');
  if (navPayslip) {
    if (!payslipEnabled) {
      navPayslip.classList.add('hidden');
    } else {
      navPayslip.classList.remove('hidden');
    }
  }

  const quickPayslip = document.getElementById('quickBtnPayslip');
  if (quickPayslip) {
    if (!payslipEnabled) {
      quickPayslip.classList.add('hidden');
    } else {
      quickPayslip.classList.remove('hidden');
    }
  }

  const payslipDisabledNotice = document.getElementById('payslipDisabledNotice');
  const payslipPinGate = document.getElementById('payslipPinGate');
  const payslipDetailContainer = document.getElementById('payslipDetailContainer');
  if (!payslipEnabled) {
    if (payslipDisabledNotice) payslipDisabledNotice.classList.remove('hidden');
    if (payslipPinGate) payslipPinGate.classList.add('hidden');
    if (payslipDetailContainer) payslipDetailContainer.classList.add('hidden');
  } else {
    if (payslipDisabledNotice) payslipDisabledNotice.classList.add('hidden');
  }

  renderLeaveTypeOptions();
}


// ==============================================================================
// 15. DYNAMIC FONT SIZE CONTROLLER (3 SIZES: MD, LG, XL)
// ==============================================================================

function initFontSizePreference() {
  const saved = localStorage.getItem('ptn_time_font_size') || 'lg'; // Default to Large (+15%)
  applyAppFontSize(saved);
}

function changeAppFontSize(size) {
  localStorage.setItem('ptn_time_font_size', size);
  applyAppFontSize(size);
}

function autoFitHeaderEmpName() {
  const el = document.getElementById('headerEmpName');
  if (!el) return;
  el.style.removeProperty('font-size');
  el.style.whiteSpace = 'nowrap';
  el.style.overflow = 'hidden';
  const basePx = parseFloat(window.getComputedStyle(el).fontSize) || 16;
  const minPx = Math.max(13.5, basePx - 5);
  let curPx = basePx;
  const fitWidth = el.clientWidth;
  if (fitWidth > 0 && el.scrollWidth > fitWidth) {
    while (curPx > minPx && el.scrollWidth > fitWidth) {
      curPx -= 0.5;
      el.style.setProperty('font-size', curPx + 'px', 'important');
    }
  }
  if (fitWidth > 0 && el.scrollWidth > fitWidth) {
    // Still slightly wider at readable floor -> wrap cleanly instead of truncating!
    el.style.whiteSpace = 'normal';
    el.style.overflow = 'visible';
  }
}
window.autoFitHeaderEmpName = autoFitHeaderEmpName;
window.addEventListener('resize', () => {
  requestAnimationFrame(autoFitHeaderEmpName);
}, { passive: true });

function applyAppFontSize(size) {
  document.documentElement.setAttribute('data-font-size', size);
  requestAnimationFrame(autoFitHeaderEmpName);
  const btnMd = document.getElementById('btnFontMd');
  const btnLg = document.getElementById('btnFontLg');
  const btnXl = document.getElementById('btnFontXl');

  if (btnMd && btnLg && btnXl) {
    btnMd.className = 'px-1.5 py-0.5 rounded transition text-slate-600 hover:bg-sky-50';
    btnLg.className = 'px-1.5 py-0.5 rounded transition text-slate-600 hover:bg-sky-50';
    btnXl.className = 'px-1.5 py-0.5 rounded transition text-slate-600 hover:bg-sky-50';

    if (size === 'md') {
      btnMd.className = 'px-1.5 py-0.5 rounded bg-sky-600 text-white font-black shadow-sm';
    } else if (size === 'xl') {
      btnXl.className = 'px-1.5 py-0.5 rounded bg-indigo-600 text-white font-black shadow-sm';
    } else {
      btnLg.className = 'px-1.5 py-0.5 rounded bg-sky-600 text-white font-black shadow-sm';
    }
  }
}

// ==============================================================================
// DAILY FORTUNE & 3-DIGIT LUCKY NUMBER (1 SET PER EMPLOYEE PER DAY)
// ==============================================================================
function getBangkokDateIsoForFortune() {
  return new Date(Date.now() + 7 * 3600 * 1000).toISOString().substring(0, 10);
}

const MAJOR_ARCANA_TAROT = [
  { numeral: '0', en: 'THE FOOL', th: 'ไพ่คนพเนจรผู้กล้า', icon: '🦋', keyword: 'เริ่มต้นใหม่ • สดใส', msg: 'การงาน: มีโอกาสใหม่ๆ หรือโปรเจกต์สนุกให้ลองทำ ลุยได้ไม่ต้องกลัว • การเงิน: คล่องตัวแต่ระวังใช้จ่ายตามใจ • ระวัง: อย่าเผลอลืมรายละเอียดเล็กน้อยเพราะรีบร้อน', tip: 'เสริมดวง: เปิดใจรับสิ่งใหม่และเช็กโน้ตซ้ำ 1 ครั้ง' },
  { numeral: 'I', en: 'THE MAGICIAN', th: 'ไพ่นักเวทมากความสามารถ', icon: '🪄', keyword: 'ไหวพริบ • ปิดงานเก่ง', msg: 'การงาน: ทักษะและการเจรจาโดดเด่นมาก แก้ปัญหาเฉพาะหน้าได้เฉียบ • การเงิน: มีลุ้นรายได้เสริมหรือโบนัสจากฝีมือ • ระวัง: ทำงานหลายอย่างพร้อมกันจนตาลาย', tip: 'เสริมดวง: วางแผนงานเรียงลำดับความสำคัญช่วงเช้า' },
  { numeral: 'II', en: 'THE HIGH PRIESTESS', th: 'ไพ่ราชินีแห่งปัญญา', icon: '🌙', keyword: 'สุขุม • รอบคอบ', msg: 'การงาน: สัญชาตญาณแม่นยำ เหมาะกับงานตรวจสอบความถูกต้องและเอกสาร • การเงิน: นิ่งมั่นคง เก็บออมได้ดี • ระวัง: พูดน้อยเกินไปจนทีมไม่เข้าใจความต้องการ', tip: 'เสริมดวง: สื่อสารกับเพื่อนร่วมงานให้ชัดเจนขึ้น' },
  { numeral: 'III', en: 'THE EMPRESS', th: 'ไพ่จักรพรรดินีผู้อุดมสมบูรณ์', icon: '👑', keyword: 'อุดมสมบูรณ์ • เมตตา', msg: 'การงาน: บริการลูกค้าด้วยรอยยิ้มจะเรียกยอดขายและคำชมได้มาก • การเงิน: มีเกณฑ์ได้ลาภปากหรือของฝาก • ระวัง: เผลอใจอ่อนกับของอร่อย/ของลดราคา', tip: 'เสริมดวง: ยิ้มต้อนรับลูกค้าคนแรกของวันอย่างสดใส' },
  { numeral: 'IV', en: 'THE EMPEROR', th: 'ไพ่จักรพรรดิผู้มั่นคง', icon: '🦁', keyword: 'ผู้นำ • เป็นระบบ', msg: 'การงาน: จัดการงานเป็นระเบียบเรียบร้อย ผู้ใหญ่ไว้ใจมอบหมายงานสำคัญ • การเงิน: คุมงบอยู่หมัด • ระวัง: ยึดติดความเป๊ะมากเกินไปจนตึงเครียด', tip: 'เสริมดวง: ยืดหยุ่นกับสถานการณ์และรับฟังมุมมองทีม' },
  { numeral: 'V', en: 'THE HIEROPHANT', th: 'ไพ่สังฆราชแห่งความเมตตา', icon: '📜', keyword: 'กัลยาณมิตร • ผู้ใหญ่หนุน', msg: 'การงาน: ได้รับคำแนะนำดีๆ จากหัวหน้าหรือรุ่นพี่ งานตามกติกาผ่านฉลุย • การเงิน: มั่นคงปลอดภัย • ระวัง: ทำงานตามกรอบเดิมจนพลาดวิธีที่เร็วกว่า', tip: 'เสริมดวง: ขอคำปรึกษาหากเจอจุดที่ยังไม่แน่ใจ' },
  { numeral: 'VI', en: 'THE LOVERS', th: 'ไพ่คู่สร้างมิตรภาพ', icon: '💞', keyword: 'ทีมเวิร์ค • เข้าขากัน', msg: 'การงาน: ประสานงานกับเพื่อนร่วมสาขา/โกดังราบรื่นมาก ช่วยกันปิดจ็อบไว • การเงิน: มีเกณฑ์จ่ายเพื่อความสุขกับคนใกล้ชิด • ระวัง: ลังเลเวลาต้องตัดสินใจเลือก', tip: 'เสริมดวง: เอ่ยคำขอบคุณเพื่อนร่วมทีมในวันนี้' },
  { numeral: 'VII', en: 'THE CHARIOT', th: 'ไพ่ราชรถแห่งชัยชนะ', icon: '🏆', keyword: 'ก้าวหน้า • ลุยสำเร็จ', msg: 'การงาน: พลังงานเต็มเปี่ยม งานเร่งด่วนจะจัดการสำเร็จทันเวลาอย่างภาคภูมิ • การเงิน: มีความเคลื่อนไหวดี • ระวัง: ขับรถหรือเดินเหินเร่งรีบเกินไป', tip: 'เสริมดวง: ตั้งเป้าหมายให้จบทีละภารกิจแล้วจะชนะขาด' },
  { numeral: 'VIII', en: 'STRENGTH', th: 'ไพ่พลังใจอันแข็งแกร่ง', icon: '🕊️', keyword: 'ใจเย็น • เอาอยู่', msg: 'การงาน: แม้เจอลูกค้าหรือเคสจุกจิก แต่ความนุ่มนวลของคุณจะเอาชนะได้ • การเงิน: บริหารจัดการได้ดี • ระวัง: เก็บความเหนื่อยไว้คนเดียว', tip: 'เสริมดวง: พูดด้วยน้ำเสียงใจเย็น แล้วเรื่องยากจะกลายเป็นง่าย' },
  { numeral: 'IX', en: 'THE HERMIT', th: 'ไพ่ผู้ทรงภูมิและสมาธิ', icon: '🏮', keyword: 'มีสมาธิ • ละเอียดถี่ถ้วน', msg: 'การงาน: เหมาะกับการเคลียร์งานที่ต้องใช้ความนิ่งและเช็กสต็อก/บัญชี • การเงิน: ไม่ค่อยเสียเงินฟุ่มเฟือย • ระวัง: พักผ่อนน้อยหรือง่วงช่วงบ่าย', tip: 'เสริมดวง: พักสายตา 5 นาทีและดื่มน้ำให้เพียงพอ' },
  { numeral: 'X', en: 'WHEEL OF FORTUNE', th: 'ไพ่วงล้อแห่งโชคชะตา', icon: '🎡', keyword: 'จังหวะดี • มีลุ้นโชค', msg: 'การงาน: โอกาสดีเข้ามาแบบไม่ทันตั้งตัว เรื่องติดขัดจะหมุนกลับมาคลี่คลาย • การเงิน: ดวงโชคลาภเปิด! มีเกณฑ์ได้ข่าวดี • ระวัง: ความเปลี่ยนแปลงกะทันหัน', tip: 'เสริมดวง: เก็บเลข 3 ตัววันนี้ไว้ให้ดี จังหวะเฮงมาเยือน' },
  { numeral: 'XI', en: 'JUSTICE', th: 'ไพ่ตราชั่งเที่ยงธรรม', icon: '⚖️', keyword: 'ยุติธรรม • แม่นยำ', msg: 'การงาน: ลงมือทำแค่ไหนได้ผลตอบแทนคุ้มค่า เอกสาร/ยอดเงินลงตัวเป๊ะ • การเงิน: สมดุล ไม่ติดขัด • ระวัง: ตรวจทานตัวเลขก่อนกดยืนยัน', tip: 'เสริมดวง: ยึดความถูกต้องและเช็กซ้ำ 1 รอบก่อนส่งงาน' },
  { numeral: 'XII', en: 'THE HANGED MAN', th: 'ไพ่มุมมองใหม่', icon: '🪷', keyword: 'รอจังหวะ • ปรับมุมคิด', msg: 'การงาน: บางเรื่องอาจต้องรอนิดหน่อย ลองเปลี่ยนวิธีทำงานแล้วจะเร็วขึ้นมาก • การเงิน: ชะลอของที่ยังไม่จำเป็น • ระวัง: ปวดเมื่อยคอบ่าไหล่', tip: 'เสริมดวง: ลุกยืดเส้นยืดสายช่วงพักเที่ยง 2 นาที' },
  { numeral: 'XIII', en: 'DEATH', th: 'ไพ่การเปลี่ยนผ่านสู่สิ่งใหม่', icon: '🌅', keyword: 'จบสิ่งเก่า • เริ่มสิ่งดี', msg: 'การงาน: ถึงเวลาเคลียร์งานค้างเก่าๆ ให้จบ เพื่อเปิดรับระบบและจังหวะใหม่ที่ดีกว่า • การเงิน: เคลียร์ค่าใช้จ่ายค้างคาได้โล่ง • ระวัง: ยึดติดวิธีเดิมๆ', tip: 'เสริมดวง: จัดเก็บของบนโต๊ะ/ชั้นวางที่ไม่ได้ใช้ให้เรียบร้อย' },
  { numeral: 'XIV', en: 'TEMPERANCE', th: 'ไพ่ความสมดุลกลมกลืน', icon: '🏺', keyword: 'สมดุล • ราบรื่น', msg: 'การงาน: งานและเวลาพักลงตัวมาก บรรยากาศในร้านอบอุ่นเป็นกันเอง • การเงิน: หมุนเวียนคล่องตัว • ระวัง: ทานน้ำน้อยเกินไประหว่างวัน', tip: 'เสริมดวง: พกขวดน้ำไว้ข้างตัวและจิบบ่อยๆ' },
  { numeral: 'XV', en: 'THE DEVIL', th: 'ไพ่เสน่ห์แรง & เตือนสติ', icon: '🔥', keyword: 'ดึงดูดยอด • คุมใจ', msg: 'การงาน: ค้าขายปิดการขายเก่ง มีแรงดึงดูดลูกค้า • การเงิน: มีเสน่ห์เรื่องเงินแต่ระวังกิเลสช้อปปิ้งออนไลน์ • ระวัง: เหนื่อยสะสมจากงานหนัก', tip: 'เสริมดวง: ตั้งสติก่อนกดสั่งของที่ไม่จำเป็นสัก 5 นาที' },
  { numeral: 'XVI', en: 'THE TOWER', th: 'ไพ่เปลี่ยนฉับพลันและตื่นรู้', icon: '⚡', keyword: 'ไหวตัวทัน • แก้เกมไว', msg: 'การงาน: อาจมีเคสด่วนแทรกเข้ามาแบบกะทันหัน แต่คุณไหวตัวทันและแก้ปัญหาจบไว • การเงิน: กันเงินสำรองไว้ • ระวัง: อารมณ์ตกใจหรือรีบร้อน', tip: 'เสริมดวง: สูดลมหายใจลึกๆ แล้วค่อยๆ แก้ทีละจุด' },
  { numeral: 'XVII', en: 'THE STAR', th: 'ไพ่ดวงดาวแห่งความหวัง', icon: '⭐', keyword: 'ราบรื่น • มีความหวัง', msg: 'การงาน: มีแสงสว่างและทางออกเสมอ วันนี้ทำงานสบายใจ ได้รับคำชื่นชม • การเงิน: มีโอกาสรับทรัพย์เล็กๆ น้อยๆ • ระวัง: คาดหวังกับคนอื่นมากไป', tip: 'เสริมดวง: เติมพลังบวกด้วยรอยยิ้มและเพลงโปรดช่วงพัก' },
  { numeral: 'XVIII', en: 'THE MOON', th: 'ไพ่พระจันทร์ลึกซึ้ง', icon: '🌔', keyword: 'เช็กให้ชัวร์ • ใจนิ่ง', msg: 'การงาน: ข้อมูลบางอย่างอาจยังไม่ชัดเจน ควรถามยืนยันให้ชัวร์ก่อนลงมือ • การเงิน: ระวังจ่ายซ้ำหรือลืมทอน • ระวัง: คิดมากเรื่องเล็กน้อย', tip: 'เสริมดวง: ทวนคำสั่งหรือรายการสินค้าให้ชัดทั้งสองฝ่าย' },
  { numeral: 'XIX', en: 'THE SUN', th: 'ไพ่พระอาทิตย์มหาเฮง', icon: '☀️', keyword: 'สำเร็จ • สดใสสุดๆ', msg: 'การงาน: วันดีที่สุด! งานราบรื่น คนรักใคร่ เอ็นดู ปิดยอดปังไม่มีสะดุด • การเงิน: สดใส มีโชคลาภเข้ามา • ระวัง: ความประมาทจากความมั่นใจเกินไป', tip: 'เสริมดวง: แบ่งปันพลังงานดีๆ ให้เพื่อนร่วมทีมวันนี้' },
  { numeral: 'XX', en: 'JUDGEMENT', th: 'ไพ่ข่าวดีที่รอคอย', icon: '🎺', keyword: 'ข่าวดี • ผลลัพธ์คุ้มค่า', msg: 'การงาน: ความทุ่มเทที่ผ่านมาเริ่มออกดอกออกผล มีเกณฑ์ได้รับข่าวดีเรื่องงาน • การเงิน: ผลตอบแทนคุ้มค่า • ระวัง: พลาดสายโทรศัพท์หรือข้อความสำคัญ', tip: 'เสริมดวง: เช็กการแจ้งเตือนและจดสิ่งที่ต้องติดตามให้ครบ' },
  { numeral: 'XXI', en: 'THE WORLD', th: 'ไพ่ความสมบูรณ์พูนสุข', icon: '🌍', keyword: 'ครบจบ • สำเร็จสมบูรณ์', msg: 'การงาน: ทุกอย่างลงตัวครบสมบูรณ์ ปิดงานใหญ่ได้สวยงามไร้กังวล • การเงิน: มั่นคงมั่งคั่ง • ระวัง: อย่าลืมฉลองความสำเร็จเล็กๆ ให้ตัวเอง', tip: 'เสริมดวง: กลับบ้านพักผ่อนอย่างสบายใจหลังเลิกงาน' }
];

function getDailyTarotChoiceKey(empId) {
  return `ptn_daily_tarot_choice_${empId || 'GUEST'}_${getBangkokDateIsoForFortune()}`;
}

function getDailyFortuneStorageKey(empId) {
  return getDailyTarotChoiceKey(empId);
}

function computeTarotReadingForCard(empId, cardIdx) {
  const dateStr = getBangkokDateIsoForFortune();
  const birthRaw = (currentEmployee && (currentEmployee.birthDate || currentEmployee.birth_date)) || '';
  const birthStr = String(birthRaw).trim().substring(0, 10);

  const thaiWeekdays = ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์'];
  const todayDt = new Date(dateStr + 'T00:00:00+07:00');
  const todayDayLabel = !Number.isNaN(todayDt.getTime()) ? (thaiWeekdays[todayDt.getDay()] || '') : '';

  let birthDayLabel = '';
  let isBirthdayToday = false;
  if (/^\d{4}-\d{2}-\d{2}$/.test(birthStr)) {
    const bDt = new Date(birthStr + 'T00:00:00+07:00');
    if (!Number.isNaN(bDt.getTime())) {
      birthDayLabel = thaiWeekdays[bDt.getDay()] || '';
      if (birthStr.substring(5, 10) === dateStr.substring(5, 10)) {
        isBirthdayToday = true;
      }
    }
  }

  const chosenIdx = (cardIdx === 0 || cardIdx === 1 || cardIdx === 2) ? cardIdx : 0;
  const seedStr = `${String(empId || 'PTN').toUpperCase()}|${birthStr}|${dateStr}|CARD:${chosenIdx}|PTN_TAROT`;
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const positiveHash = hash >>> 0;
  const luckyNum = String(positiveHash % 1000).padStart(3, '0');
  const card = MAJOR_ARCANA_TAROT[(positiveHash >>> 4) % MAJOR_ARCANA_TAROT.length];

  const dayRelation = birthDayLabel && todayDayLabel
    ? `ดวงคนเกิด${birthDayLabel} • ประจำ${todayDayLabel}`
    : (todayDayLabel ? `ประจำ${todayDayLabel}` : 'ไพ่ทาโร่ประจำวัน');

  return {
    luckyNum,
    card,
    isBirthdayToday,
    tipFull: isBirthdayToday ? `🎂 สุขสันต์วันเกิด! ${card.tip} (${dayRelation})` : `${card.tip} (${dayRelation})`,
    date: dateStr
  };
}

function getSavedDailyTarotChoice(empId) {
  const raw = localStorage.getItem(getDailyTarotChoiceKey(empId));
  if (raw === '0' || raw === '1' || raw === '2') return Number(raw);
  return null;
}

function hasClockedInTodayForFortune() {
  return Boolean(window.currentTodayLog && window.currentTodayLog.clock_in && window.currentTodayLog.clock_in !== '-');
}

function syncDailyFortuneEntryCard() {
  const card = document.getElementById('dailyFortuneEntryCard');
  if (!card) return;
  if (appSettings.enable_daily_fortune === 'false') {
    card.classList.add('hidden');
    return;
  }
  card.classList.remove('hidden');

  const empId = currentEmployee && currentEmployee.empId;
  const subEl = document.getElementById('dailyFortuneEntrySub');
  const badgeEl = document.getElementById('dailyFortuneEntryBadge');
  if (!empId) {
    card.className = 'cursor-pointer px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 shadow-xs transition';
    if (subEl) {
      subEl.className = 'text-[11px] text-slate-600 font-medium truncate';
      subEl.textContent = 'เลือกรหัสพนักงานและสแกนเข้างาน เพื่อปลดล็อก!';
    }
    if (badgeEl) {
      badgeEl.className = 'px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-slate-200 text-slate-700 flex-shrink-0';
      badgeEl.textContent = '🔒 รอเข้างาน';
    }
    return;
  }

  if (!hasClockedInTodayForFortune()) {
    card.className = 'cursor-pointer px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 shadow-xs hover:bg-slate-100 transition';
    if (subEl) {
      subEl.className = 'text-[11px] text-slate-600 font-medium truncate';
      subEl.textContent = 'สแกนเข้างานวันนี้ก่อน เพื่อเปิดไพ่ทาโร่ & เลขมงคล 3 ตัว!';
    }
    if (badgeEl) {
      badgeEl.className = 'px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-slate-200 text-slate-700 flex-shrink-0';
      badgeEl.textContent = '🔒 รอเข้างาน';
    }
    return;
  }

  card.className = 'cursor-pointer px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-violet-50 via-fuchsia-50 to-amber-50 border border-violet-200/80 flex items-center justify-between gap-2 shadow-xs hover:shadow-md active:scale-[0.99] transition';
  if (subEl) subEl.className = 'text-[11px] text-violet-700 font-medium truncate';
  if (badgeEl) badgeEl.className = 'px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-xs flex-shrink-0';

  const pickedIdx = getSavedDailyTarotChoice(empId);
  if (pickedIdx !== null) {
    const reading = computeTarotReadingForCard(empId, pickedIdx);
    if (subEl) subEl.textContent = `ไพ่: ${reading.card.th} (${reading.card.en}) • เลข ${reading.luckyNum}`;
    if (badgeEl) badgeEl.textContent = `🔢 ${reading.luckyNum}`;
  } else {
    if (subEl) subEl.textContent = 'ปลดล็อกแล้ว! แตะเลือกไพ่ทาโร่ 1 ใน 3 ใบวันนี้';
    if (badgeEl) badgeEl.textContent = '🃏 เปิดไพ่';
  }
}

let _fortuneSpinTimer = null;

function renderTarotCardDetailsUI(reading) {
  const c = reading.card;
  const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setTxt('tarotCardNumeral', c.numeral);
  setTxt('tarotCardIcon', c.icon);
  setTxt('tarotCardEnTitle', c.en);
  setTxt('tarotCardThTitle', c.th);
  setTxt('tarotCardKeyword', c.keyword);
  setTxt('fortuneMessageText', c.msg);
  setTxt('fortuneTipText', reading.tipFull);

  const bdayBanner = document.getElementById('tarotBirthdayBanner');
  if (bdayBanner) {
    bdayBanner.classList.toggle('hidden', !reading.isBirthdayToday);
  }
}

function openDailyFortuneModal(autoFromClockIn = false) {
  if (appSettings.enable_daily_fortune === 'false') return;
  if (!currentEmployee || !currentEmployee.empId) {
    if (!autoFromClockIn && typeof openEmployeePickerModal === 'function') {
      openEmployeePickerModal();
    }
    return;
  }
  if (!autoFromClockIn && !hasClockedInTodayForFortune()) {
    Swal.fire({
      icon: 'info',
      title: 'สแกนเข้างานวันนี้ก่อนนะ! 🌅',
      text: 'กรุณาสแกนเข้างานก่อน เพื่อปลดล็อกเปิดไพ่ทาโร่ & เลขมงคล 3 ตัวประจำวัน ✨',
      timer: 2600,
      showConfirmButton: false
    });
    return;
  }

  const modal = document.getElementById('modalDailyFortune');
  if (!modal) return;

  const empLabel = document.getElementById('fortuneModalEmpLabel');
  if (empLabel) {
    const nick = currentEmployee.nickname ? ` (${currentEmployee.nickname})` : '';
    empLabel.textContent = `[${currentEmployee.empId}] ${currentEmployee.fullName || ''}${nick}`;
  }

  const pickStage = document.getElementById('tarotPickStage');
  const revealStage = document.getElementById('tarotRevealStage');
  const resBox = document.getElementById('fortuneResultBox');
  const btnDone = document.getElementById('btnCloseDailyFortuneDone');
  const d0 = document.getElementById('fortuneDigit0');
  const d1 = document.getElementById('fortuneDigit1');
  const d2 = document.getElementById('fortuneDigit2');

  const pickedIdx = getSavedDailyTarotChoice(currentEmployee.empId);
  if (pickedIdx !== null) {
    const reading = computeTarotReadingForCard(currentEmployee.empId, pickedIdx);
    renderTarotCardDetailsUI(reading);
    if (d0) d0.textContent = reading.luckyNum[0];
    if (d1) d1.textContent = reading.luckyNum[1];
    if (d2) d2.textContent = reading.luckyNum[2];
    pickStage?.classList.add('hidden');
    revealStage?.classList.remove('hidden');
    resBox?.classList.remove('hidden');
    btnDone?.classList.remove('hidden');
  } else {
    pickStage?.classList.remove('hidden');
    revealStage?.classList.add('hidden');
    resBox?.classList.add('hidden');
    btnDone?.classList.add('hidden');
    if (d0) d0.textContent = '?';
    if (d1) d1.textContent = '?';
    if (d2) d2.textContent = '?';
  }

  modal.classList.remove('hidden');
}

function closeDailyFortuneModal() {
  if (_fortuneSpinTimer) {
    clearInterval(_fortuneSpinTimer);
    _fortuneSpinTimer = null;
  }
  document.getElementById('modalDailyFortune')?.classList.add('hidden');
}

function selectDailyTarotCard(cardIdx) {
  if (!currentEmployee || !currentEmployee.empId) return;
  if (_fortuneSpinTimer) return;
  if (getSavedDailyTarotChoice(currentEmployee.empId) !== null) return;

  const reading = computeTarotReadingForCard(currentEmployee.empId, cardIdx);
  try {
    localStorage.setItem(getDailyTarotChoiceKey(currentEmployee.empId), String(cardIdx));
  } catch (e) {}

  renderTarotCardDetailsUI(reading);

  // Switch from Pick Stage to Reveal Stage with flip animation
  document.getElementById('tarotPickStage')?.classList.add('hidden');
  document.getElementById('tarotRevealStage')?.classList.remove('hidden');

  const faceBox = document.getElementById('tarotCardFaceBox');
  if (faceBox) {
    faceBox.classList.remove('tarot-card-face');
    void faceBox.offsetWidth;
    faceBox.classList.add('tarot-card-face');
  }

  const d0 = document.getElementById('fortuneDigit0');
  const d1 = document.getElementById('fortuneDigit1');
  const d2 = document.getElementById('fortuneDigit2');
  const resBox = document.getElementById('fortuneResultBox');
  const btnDone = document.getElementById('btnCloseDailyFortuneDone');

  resBox?.classList.add('hidden');
  btnDone?.classList.add('hidden');

  let ticks = 0;
  _fortuneSpinTimer = setInterval(() => {
    ticks++;
    if (ticks < 10 && d0) d0.textContent = String(Math.floor(Math.random() * 10));
    else if (d0) d0.textContent = reading.luckyNum[0];

    if (ticks < 15 && d1) d1.textContent = String(Math.floor(Math.random() * 10));
    else if (d1) d1.textContent = reading.luckyNum[1];

    if (ticks < 20 && d2) d2.textContent = String(Math.floor(Math.random() * 10));
    else if (d2) d2.textContent = reading.luckyNum[2];

    if (ticks >= 20) {
      clearInterval(_fortuneSpinTimer);
      _fortuneSpinTimer = null;
      resBox?.classList.remove('hidden');
      btnDone?.classList.remove('hidden');
      syncDailyFortuneEntryCard();
    }
  }, 50);
}

function maybeTriggerDailyFortuneAfterClockIn() {
  if (appSettings.enable_daily_fortune === 'false') return;
  if (!currentEmployee || !currentEmployee.empId) return;
  const pickedIdx = getSavedDailyTarotChoice(currentEmployee.empId);
  if (pickedIdx === null) {
    openDailyFortuneModal(true);
  }
  syncDailyFortuneEntryCard();
}
