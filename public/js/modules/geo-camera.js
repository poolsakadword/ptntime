/**
 * ==============================================================================
 * PTN Time Attendant - Geo & Camera Module (Geofencing, AI Face Detection, Smile Meter)
 * Website: https://ptntime.pages.dev
 * ==============================================================================
 */

// ==============================================================================
// 4. GEOLOCATION & GEOFENCING
// ==============================================================================
function calculateHaversineMeters(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371e3;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(Δφ/2)*Math.sin(Δφ/2) + Math.cos(φ1)*Math.cos(φ2)*Math.sin(Δλ/2)*Math.sin(Δλ/2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)));
}

var lastGeolocationError = null;

function isIosDevice() {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent) || 
         (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function isLineBrowser() {
  return /Line/i.test(navigator.userAgent);
}

function showLocationHelpModal(err) {
  const errCode = err ? err.code : (lastGeolocationError ? lastGeolocationError.code : 0);
  const isIos = isIosDevice();
  const isLine = isLineBrowser();

  if (isLine) {
    Swal.fire({
      icon: 'warning',
      title: 'กรุณาเปิดใน Safari',
      html: `
        <div class="text-left text-xs sm:text-sm space-y-2.5 text-slate-700">
          <p class="font-medium text-rose-700 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
            แอป LINE อาจจำกัดหรือบล็อกสิทธิ์การเข้าถึงพิกัด GPS/ดาวเทียม
          </p>
          <p class="font-semibold text-slate-900 mt-2">วิธีเปิดลงเวลาใน Safari:</p>
          <ol class="list-decimal pl-5 space-y-1.5 text-slate-600">
            <li>แตะปุ่ม <b>⋯ (จุด 3 จุด)</b> หรือปุ่มแชร์ที่มุมบนหรือล่างของหน้าจอ LINE</li>
            <li>เลือก <b>"เปิดในเบราว์เซอร์อื่น"</b> หรือ <b>"เปิดใน Safari" (Open in Safari)</b></li>
          </ol>
        </div>
      `,
      confirmButtonText: 'เข้าใจแล้ว',
      confirmButtonColor: '#2563eb'
    });
    return;
  }

  if (errCode === 1) { // PERMISSION_DENIED
    if (isIos) {
      Swal.fire({
        icon: 'warning',
        title: 'Safari ยังไม่ได้รับอนุญาตสิทธิ์ตำแหน่ง',
        html: `
          <div class="text-left text-xs sm:text-sm space-y-2.5 text-slate-700">
            <div class="font-medium text-amber-800 bg-amber-50 p-2.5 rounded-xl border border-amber-200 text-xs leading-relaxed">
              iPhone/iPad เปิดบริการตำแหน่งแล้ว แต่ <b>เบราว์เซอร์ Safari ปฏิเสธสิทธิ์สำหรับเว็บไซต์นี้</b>
            </div>
            <p class="font-semibold text-slate-900 pt-1">วิธีเปิดอนุญาตใน Safari (ทำครั้งเดียว):</p>
            <ol class="list-decimal pl-5 space-y-2 text-slate-600 text-xs sm:text-sm">
              <li>แตะที่ไอคอน <b>aA</b> หรือ <b>รูปแม่กุญแจ/การตั้งค่าเว็บ</b> ที่แถบพิมพ์ URL (ด้านบนหรือล่าง)</li>
              <li>เลือก <b>"การตั้งค่าเว็บไซต์" (Website Settings)</b></li>
              <li>ที่หัวข้อ <b>"ตำแหน่งที่ตั้ง" (Location)</b> ให้เปลี่ยนเป็น <b>"อนุญาต" (Allow)</b> หรือ "ถาม"</li>
              <li>กด <b>เสร็จสิ้น (Done)</b> แล้วแตะปุ่มหมุนวนเพื่อตรวจพิกัดใหม่</li>
            </ol>
            <div class="p-2.5 rounded-xl bg-slate-100 text-[11px] text-slate-600 border border-slate-200 leading-relaxed">
              💡 <b>หากยังไม่พบ:</b> ไปที่ <i>การตั้งค่าเครื่อง (Settings) ➜ ความเป็นส่วนตัวและความปลอดภัย (Privacy & Security) ➜ บริการหาตำแหน่งที่ตั้ง (Location Services) ➜ Safari Websites</i> เลือก <b>ขณะใช้แอป</b> และเปิด <b>ตำแหน่งที่ตั้งที่แน่นอน (Precise Location)</b>
            </div>
          </div>
        `,
        confirmButtonText: 'รับทราบ',
        confirmButtonColor: '#2563eb'
      });
    } else {
      Swal.fire({
        icon: 'warning',
        title: 'เบราว์เซอร์ยังไม่ได้รับสิทธิ์เข้าถึงตำแหน่ง',
        html: `
          <div class="text-left text-xs sm:text-sm space-y-2 text-slate-700">
            <p class="font-semibold text-slate-900">วิธีเปิดสิทธิ์ระบุตำแหน่ง:</p>
            <ol class="list-decimal pl-5 space-y-1.5 text-slate-600">
              <li>แตะที่ไอคอน <b>แม่กุญแจ 🔒 หรือการตั้งค่า</b> ข้างแถบที่อยู่ URL</li>
              <li>เลือก <b>สิทธิ์ (Permissions)</b> ➜ เปิด <b>ตำแหน่ง (Location)</b></li>
              <li>รีเฟรชหน้าเว็บแล้วแตะจับพิกัดใหม่อีกครั้ง</li>
            </ol>
          </div>
        `,
        confirmButtonText: 'รับทราบ',
        confirmButtonColor: '#2563eb'
      });
    }
  } else if (errCode === 2 || errCode === 3) { // POSITION_UNAVAILABLE or TIMEOUT
    Swal.fire({
      icon: 'info',
      title: 'สัญญาณ GPS อ่อน / ค้นหาไม่พบ',
      html: `
        <div class="text-left text-xs sm:text-sm space-y-2.5 text-slate-700">
          <div class="font-medium text-blue-800 bg-blue-50 p-2.5 rounded-xl border border-blue-200 text-xs leading-relaxed">
            ระบบเปิด GPS แล้ว แต่อุปกรณ์ค้นหาตำแหน่งดาวเทียมไม่ทัน (มักพบเมื่ออยู่ใต้หลังคาเหล็ก อาคารทึบ หรือในห้องปิด)
          </div>
          <p class="font-semibold text-slate-900 pt-1">วิธีช่วยให้อุปกรณ์จับพิกัดได้ทันที:</p>
          <ul class="list-disc pl-5 space-y-2 text-slate-600 text-xs sm:text-sm">
            <li><b>เปิด Wi-Fi ของโทรศัพท์ไว้:</b> (แม้ไม่ได้เชื่อมต่อ Wi-Fi) มือถือ iPhone และ Android จะตรวจจับเสาสัญญาณ Wi-Fi รอบข้างเพื่อคำนวณตำแหน่งอาคารได้ทันที</li>
            <li><b>ขยับเข้าใกล้ประตู หน้าต่าง หรือพื้นที่เปิดโล่ง</b> สักครู่เพื่อรับสัญญาณดาวเทียม</li>
            <li><b>สำหรับ iPhone:</b> ตรวจสอบว่าเปิด <i>"ตำแหน่งที่ตั้งที่แน่นอน" (Precise Location)</i> ในการตั้งค่า Safari</li>
          </ul>
        </div>
      `,
      confirmButtonText: 'ตกลง',
      confirmButtonColor: '#2563eb'
    });
  } else {
    Swal.fire({
      icon: 'warning',
      title: 'ไม่สามารถอ่านพิกัดได้',
      text: 'กรุณาเปิดบริการตำแหน่ง (GPS) บนโทรศัพท์ และอนุญาตให้เบราว์เซอร์เข้าถึงตำแหน่ง แล้วลองใหม่อีกครั้ง',
      confirmButtonText: 'ตกลง',
      confirmButtonColor: '#2563eb'
    });
  }
}

function refreshGpsLocation() {
  const icon = document.getElementById('iconRefreshGps');
  if (icon) icon.classList.add('animate-spin');
  getCurrentLocation(false, true);
}

function showPreciseLocationWarning(accMeters) {
  const isIos = isIosDevice();
  const accStr = Math.round(accMeters || 0).toLocaleString();
  Swal.fire({
    icon: 'warning',
    title: isIos ? 'iPhone กำลังใช้พิกัดแบบเบลอ' : 'สัญญาณพิกัด GPS ไม่แม่นยำ',
    html: `
      <div class="text-left text-xs sm:text-sm space-y-2.5 text-slate-700">
        <div class="font-medium text-amber-800 bg-amber-50 p-2.5 rounded-xl border border-amber-200 leading-relaxed">
          ความแม่นยำปัจจุบันคลาดเคลื่อนถึง <b>±${accStr} เมตร</b>${isIos ? ' (มักเกิดจากปิดโหมด <b>ตำแหน่งที่ตั้งที่แน่นอน / Precise Location</b> บน iPhone)' : ' (อาจเกิดจากอยู่ในอาคารอับสัญญาณหรือปิด Wi-Fi)'}
        </div>
        ${isIos ? `
          <p class="font-semibold text-slate-900 pt-1">วิธีเปิดตำแหน่งที่ตั้งที่แน่นอน (Precise Location) บน iPhone:</p>
          <ol class="list-decimal pl-5 space-y-1.5 text-slate-600 text-xs sm:text-sm">
            <li>เปิดแอป <b>การตั้งค่า (Settings)</b></li>
            <li>ไปที่ <b>ความเป็นส่วนตัวและความปลอดภัย (Privacy &amp; Security)</b></li>
            <li>แตะ <b>บริการหาตำแหน่งที่ตั้ง (Location Services)</b> ➜ เลือก <b>เว็บไซต์ Safari (Safari Websites)</b></li>
            <li>เปิดสวิตช์ <b>ตำแหน่งที่ตั้งที่แน่นอน (Precise Location)</b> ให้เป็นสีเขียว</li>
            <li>กลับมาที่หน้านี้แล้วแตะปุ่ม <b>ตรวจพิกัดใหม่</b></li>
          </ol>
        ` : `
          <p class="font-semibold text-slate-900 pt-1">คำแนะนำ:</p>
          <ul class="list-disc pl-5 space-y-1.5 text-slate-600 text-xs sm:text-sm">
            <li>เปิด <b>Wi-Fi</b> บนมือถือไว้ (ไม่ต้องเชื่อมต่อก็ได้) เพื่อช่วยให้จับพิกัดในอาคารแม่นยำขึ้น</li>
            <li>ขยับไปใกล้ประตู/หน้าต่าง แล้วแตะตรวจพิกัดใหม่อีกครั้ง</li>
          </ul>
        `}
      </div>
    `,
    confirmButtonText: 'เข้าใจแล้ว',
    confirmButtonColor: '#2563eb'
  });
}

function acquireBestGpsPosition(maxWaitMs = 4500) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      return reject({ code: 0, message: 'Geolocation not supported' });
    }
    let watchId = null;
    let settled = false;
    let bestPos = null;

    const cleanup = () => {
      if (watchId !== null) {
        try { navigator.geolocation.clearWatch(watchId); } catch(e) {}
        watchId = null;
      }
    };

    const finish = (pos, err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cleanup();
      if (pos) resolve(pos);
      else reject(err || { code: 3, message: 'Timeout' });
    };

    const timer = setTimeout(() => {
      if (bestPos) {
        finish(bestPos, null);
      } else {
        // Fallback once to network/Wi-Fi positioning without stale cache
        navigator.geolocation.getCurrentPosition(
          (pos) => finish(pos, null),
          (err) => finish(null, err),
          { enableHighAccuracy: false, timeout: 4000, maximumAge: 0 }
        );
      }
    }, maxWaitMs);

    watchId = navigator.geolocation.watchPosition(
      (pos) => {
        if (!bestPos || (pos.coords && pos.coords.accuracy < bestPos.coords.accuracy)) {
          bestPos = pos;
        }
        const acc = pos.coords ? Number(pos.coords.accuracy || 9999) : 9999;
        let isInsideFast = false;
        try {
          const targetBranch = getCurrentEmployeeTargetBranch();
          const targetLat = targetBranch.lat || appSettings.office_lat;
          const targetLng = targetBranch.lng || appSettings.office_lng;
          const targetRadius = targetBranch.radius_meters || appSettings.geofence_radius_meters || 200;
          const dist = calculateHaversineMeters(pos.coords.latitude, pos.coords.longitude, targetLat, targetLng);
          if (dist <= targetRadius && acc <= 30) {
            isInsideFast = true;
          }
        } catch(e) {}

        // Stop early if already locked with high accuracy inside geofence, or ultra-sharp <= 15m
        if (isInsideFast || acc <= 15) {
          finish(bestPos, null);
        }
      },
      (err) => {
        if (err && err.code === 1) {
          finish(null, err);
        } else if (bestPos) {
          finish(bestPos, null);
        } else if (err && (err.code === 2 || err.code === 3)) {
          navigator.geolocation.getCurrentPosition(
            (pos) => finish(pos, null),
            (err2) => finish(null, err2),
            { enableHighAccuracy: false, timeout: 4000, maximumAge: 0 }
          );
        } else {
          finish(null, err);
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  });
}

function getCurrentLocation(silent = false, isManual = false) {
  const statusText = document.getElementById('gpsStatusText');
  const distText = document.getElementById('gpsDistanceText');
  const badge = document.getElementById('gpsBadge');
  const pulse = document.getElementById('gpsPulseDot');
  const icon = document.getElementById('iconRefreshGps');

  if (!navigator.geolocation) {
    if (icon) icon.classList.remove('animate-spin');
    if (statusText) statusText.textContent = 'เบราว์เซอร์ไม่รองรับ GPS';
    if (isManual) {
      Swal.fire({
        icon: 'error',
        title: 'ไม่รองรับ GPS',
        text: 'เบราว์เซอร์หรืออุปกรณ์นี้ไม่รองรับระบบพิกัด Geolocation'
      });
    }
    return;
  }

  if (statusText) statusText.textContent = 'กำลังจับพิกัด GPS ที่แม่นยำที่สุด...';
  if (distText && isManual) distText.textContent = 'กำลังรอสัญญาณดาวเทียมให้นิ่งสักครู่...';
  if (badge && isManual) {
    badge.className = 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-700 cursor-pointer';
    badge.textContent = 'กำลังตรวจพิกัด...';
  }

  const handleSuccess = (pos) => {
    if (icon) icon.classList.remove('animate-spin');
    lastGeolocationError = null;
    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;
    const acc = Math.round(pos.coords.accuracy || 0);
    currentLocation = { lat, lng, accuracy: acc };
    
    // Fetch location name dynamically
    fetchLocationName(lat, lng).then(name => {
      if (name && currentLocation) {
        currentLocation.locationName = name;
      }
    });

    const targetBranch = getCurrentEmployeeTargetBranch();
    const targetLat = targetBranch.lat || appSettings.office_lat;
    const targetLng = targetBranch.lng || appSettings.office_lng;
    const targetRadius = targetBranch.radius_meters || appSettings.geofence_radius_meters || 200;
    const targetBranchName = targetBranch.branch_name || 'สำนักงานใหญ่';

    const dist = calculateHaversineMeters(lat, lng, targetLat, targetLng);
    currentDistanceMeters = dist;

    const isInside = dist <= targetRadius;
    const isBlurred = acc > 300;

    if (statusText) statusText.textContent = targetBranchName;
    if (distText) distText.textContent = `ระยะห่าง ${dist} ม. (รัศมี ${targetRadius} ม. | ±${acc} ม.)`;

    if (badge) {
      badge.title = 'แตะเพื่อจับพิกัด GPS ใหม่';
      if (isInside) {
        badge.className = 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 cursor-pointer';
        badge.textContent = 'ในพิกัด ✅';
        if (pulse) pulse.className = 'w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping';
      } else if (isBlurred) {
        badge.className = 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 cursor-pointer';
        badge.textContent = `⚠️ พิกัดเบลอ (±${acc}ม.)`;
        if (pulse) pulse.className = 'w-2.5 h-2.5 rounded-full bg-amber-500';
      } else {
        badge.className = 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 cursor-pointer';
        badge.textContent = 'นอกพื้นที่ ⚠️';
        if (pulse) pulse.className = 'w-2.5 h-2.5 rounded-full bg-rose-500';
      }
    }

    if (isBlurred && !isInside && isManual) {
      showPreciseLocationWarning(acc);
    } else if (isManual) {
      const Toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2500,
        timerProgressBar: false
      });
      Toast.fire({
        icon: isInside ? 'success' : 'warning',
        title: isInside ? `อยู่ในพื้นที่ ${targetBranchName} (±${acc} ม.)` : `อยู่นอกพื้นที่ ${targetBranchName} (${dist} ม.)`
      });
    }
  };

  const handleFailure = (err) => {
    lastGeolocationError = err;
    if (icon) icon.classList.remove('animate-spin');
    console.warn('Geolocation notice:', err && err.message, 'code:', err && err.code);

    if (badge) {
      badge.className = 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 cursor-pointer';
      badge.title = 'แตะเพื่อดูคำแนะนำการเปิดใช้งาน';
    }

    if (err && err.code === 1) { // PERMISSION_DENIED
      if (statusText) statusText.textContent = 'เบราว์เซอร์ยังไม่ได้รับอนุญาตสิทธิ์ตำแหน่ง';
      if (badge) {
        badge.textContent = isIosDevice() ? '⚠️ สิทธิ์ Safari ปิด' : '⚠️ รออนุญาตสิทธิ์';
      }
    } else if (err && (err.code === 2 || err.code === 3)) { // POSITION_UNAVAILABLE or TIMEOUT
      if (statusText) statusText.textContent = 'สัญญาณ GPS อ่อน (ลองเปิด Wi-Fi ช่วยจับพิกัด)';
      if (badge) {
        badge.textContent = '⚠️ สัญญาณ GPS อ่อน';
      }
    } else {
      if (statusText) statusText.textContent = 'ไม่พบพิกัด (กรุณาเปิดบริการตำแหน่ง)';
      if (badge) {
        badge.textContent = '⚠️ GPS ปิดอยู่';
      }
    }

    if (isManual) {
      showLocationHelpModal(err);
    }
  };

  acquireBestGpsPosition(4500).then(handleSuccess).catch(handleFailure);
}


// ==============================================================================
// 5. FULLSCREEN SELFIE CAMERA & AI FACE DETECTION SYSTEM
// ==============================================================================
var fsCameraStream = null;
let currentCameraFacing = 'user'; // 'user' (front) or 'environment' (back)
let activePendingClock = null; // { type: 'IN' | 'OUT', qrToken: string | null }
let cameraIdleTimeoutTimer = null;

// Face Detection Engine State
let faceDetectorEngine = null; // Native FaceDetector or MediaPipe FaceDetector
let isInitializingFaceEngine = false;
let faceDetectionTimer = null;
let faceDetectionFallbackTimer = null;
let isFaceDetected = false;
let isFaceDetectionFallbackActive = false;
let faceConsecutiveLossCount = 0;
let faceConsecutiveErrorCount = 0;
let offscreenFaceCanvas = null;
let offscreenFaceCtx = null;

// ==============================================================================
// SMILE METER & POSITIVE GREETINGS REAL-TIME OVERLAY
// ==============================================================================
var smileMeterInterval = null;
let currentSmileScore = 80;
let targetSmileScore = 85;

function setupSelfieGreetingsAndSmileMeter(clockType) {
  const containerMeter = document.getElementById('camSmileMeterContainer');
  const containerBubble = document.getElementById('camGreetingBubbleContainer');
  const banner = document.getElementById('camSpecialEventBanner');
  const bannerEmoji = document.getElementById('camSpecialEventEmoji');
  const bannerText = document.getElementById('camSpecialEventText');

  // Check master switch
  const isEnabled = (appSettings.enable_selfie_greetings !== 'false');
  if (!isEnabled) {
    if (containerMeter) {
      containerMeter.classList.add('opacity-0', '-translate-y-2');
      containerMeter.classList.remove('opacity-100', 'translate-y-0');
    }
    if (containerBubble) {
      containerBubble.classList.add('opacity-0', 'translate-y-2');
      containerBubble.classList.remove('opacity-100', 'translate-y-0');
    }
    return;
  }

  // 1. Setup Positive Greeting based on clockType and settings
  let typeEnabled = true;
  let eventTitle = 'ข้อความทักทายตอนเข้างาน';
  let eventIcon = '🌅';
  let messagesText = appSettings.selfie_custom_messages || '';

  if (clockType === 'BREAK_OUT' || clockType === 'BREAK_IN') {
    typeEnabled = (appSettings.enable_selfie_break_greetings !== 'false');
    eventTitle = clockType === 'BREAK_OUT' ? 'ข้อความทักทายช่วงพัก' : 'ข้อความกลับเข้าทำงาน';
    eventIcon = '☕';
    messagesText = appSettings.selfie_custom_messages_break || '';
  } else if (clockType === 'OUT') {
    typeEnabled = (appSettings.enable_selfie_clockout_greetings !== 'false');
    eventTitle = 'ข้อความขอบคุณตอนเลิกงาน';
    eventIcon = '🌆';
    messagesText = appSettings.selfie_custom_messages_out || '';
  } else {
    typeEnabled = (appSettings.enable_selfie_clockin_greetings !== 'false');
    eventTitle = 'ข้อความทักทายตอนเข้างาน';
    eventIcon = '🌅';
    messagesText = appSettings.selfie_custom_messages || '';
  }

  // Choose greeting line
  const lines = messagesText.split('\n').map(s => s.trim()).filter(Boolean);
  let chosenMessage = '';
  if (lines.length > 0) {
    const day = new Date().getDate();
    const charCode = currentEmployee && currentEmployee.empId ? currentEmployee.empId.charCodeAt(currentEmployee.empId.length - 1) : 0;
    const idx = (day + charCode) % lines.length;
    chosenMessage = lines[idx] || lines[0];
  } else {
    if (clockType === 'OUT') {
      chosenMessage = 'ขอบคุณสำหรับความทุ่มเทในวันนี้นะคะ ทำงานเหนื่อยมาทั้งวันแล้ว เก่งมากๆ ค่ะ 👏💖';
    } else if (clockType === 'BREAK_OUT' || clockType === 'BREAK_IN') {
      chosenMessage = 'ทานอาหารกลางวันให้อร่อยนะคะ ชาร์จพลังให้เต็มที่ 🍜🍱';
    } else {
      chosenMessage = 'สวัสดีตอนเช้าค่ะ วันนี้ยิ้มสดใสมาก ขอให้เป็นวันที่ราบรื่นและมีความสุขนะคะ 🌸';
    }
  }

  const msgEl = document.getElementById('camGreetingMessage');
  const titleEl = document.getElementById('camGreetingEventTitle');
  const iconEl = document.getElementById('camGreetingEventIcon');
  if (msgEl) msgEl.textContent = `"${chosenMessage}"`;
  if (titleEl) titleEl.textContent = eventTitle;
  if (iconEl) iconEl.textContent = eventIcon;

  // Show or hide Greeting Bubble
  if (containerBubble) {
    if (typeEnabled) {
      containerBubble.classList.remove('opacity-0', 'translate-y-2');
      containerBubble.classList.add('opacity-100', 'translate-y-0');
    } else {
      containerBubble.classList.add('opacity-0', 'translate-y-2');
      containerBubble.classList.remove('opacity-100', 'translate-y-0');
    }
  }

  // 2. Birthday / Saturday Special Event Check
  const now = new Date();
  const currentMonth = now.getMonth() + 1; // 1-12
  const currentDay = now.getDate();
  const dayOfWeek = now.getDay(); // 0=Sun, 6=Sat

  let isBirthday = false;
  if (appSettings.enable_birthday_greeting !== 'false' && currentEmployee && currentEmployee.birthDate) {
    try {
      const bDate = new Date(currentEmployee.birthDate);
      if (!isNaN(bDate.getTime())) {
        if (bDate.getDate() === currentDay && (bDate.getMonth() + 1) === currentMonth) {
          isBirthday = true;
        }
      }
    } catch (e) {}
  }

  const isSaturday = (appSettings.enable_saturday_greeting !== 'false' || appSettings.enable_friday_tgif !== 'false') && dayOfWeek === 6;

  if (banner && bannerEmoji && bannerText) {
    if (isBirthday) {
      bannerEmoji.textContent = '🎂';
      bannerText.textContent = `สุขสันต์วันเกิดคุณ ${currentEmployee?.nickname || currentEmployee?.fullName || ''}! ขอให้มีความสุข สดใสตลอดปีนะคะ ✨`;
      banner.classList.remove('hidden');
    } else if (isSaturday) {
      bannerEmoji.textContent = '🎉';
      bannerText.textContent = 'สุขสันต์วันเสาร์! พรุ่งนี้วันหยุดพักผ่อนแล้ว ยิ้มรับวันใหม่กันนะคะ 🌈';
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }

  // 3. Start Smile Meter simulation & display badge
  if (containerMeter) {
    containerMeter.classList.remove('opacity-0', '-translate-y-2');
    containerMeter.classList.add('opacity-100', 'translate-y-0');
  }

  currentSmileScore = 78 + Math.floor(Math.random() * 6); // 78-83%
  updateSmileMeterUI(currentSmileScore, false);
  startSmileMeterSimulation();
}

function startSmileMeterSimulation() {
  stopSmileMeterSimulation();
  smileMeterInterval = setInterval(() => {
    if (isFaceDetected) {
      targetSmileScore = 93 + Math.floor(Math.random() * 6); // 93-98%
    } else {
      targetSmileScore = 76 + Math.floor(Math.random() * 10); // 76-85%
    }
    
    if (currentSmileScore < targetSmileScore) {
      currentSmileScore += Math.ceil((targetSmileScore - currentSmileScore) * 0.4);
    } else if (currentSmileScore > targetSmileScore) {
      currentSmileScore -= Math.ceil((currentSmileScore - targetSmileScore) * 0.4);
    }
    
    updateSmileMeterUI(currentSmileScore, isFaceDetected);
  }, 400);
}

function stopSmileMeterSimulation() {
  if (smileMeterInterval) {
    clearInterval(smileMeterInterval);
    smileMeterInterval = null;
  }
}

function updateSmileMeterUI(score, faceActive) {
  const scoreText = document.getElementById('camSmileScoreText');
  const moodTag = document.getElementById('camSmileMoodTag');
  const icon = document.getElementById('camSmileIcon');
  const badge = document.getElementById('camSmileMeterBadge');

  if (!scoreText) return;

  score = Math.max(60, Math.min(99, score));
  scoreText.textContent = `Smile Score: ${score}%`;

  if (score >= 92 || faceActive) {
    if (icon) icon.textContent = '🌟';
    if (moodTag) {
      moodTag.textContent = 'ยิ้มสดใสมาก! 🌸';
      moodTag.className = 'text-xs sm:text-sm font-black px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300';
    }
    if (badge) {
      badge.className = 'flex items-center gap-2.5 px-4.5 py-2 sm:px-5 sm:py-2.5 rounded-full bg-white/95 backdrop-blur-md border border-emerald-400 shadow-xl text-emerald-950 transition-all duration-300 ring-2 ring-emerald-300/50 scale-105';
    }
  } else if (score >= 82) {
    if (icon) icon.textContent = '😊';
    if (moodTag) {
      moodTag.textContent = 'ยิ้มเข้าไว้ ✨';
      moodTag.className = 'text-xs sm:text-sm font-black px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-200';
    }
    if (badge) {
      badge.className = 'flex items-center gap-2.5 px-4.5 py-2 sm:px-5 sm:py-2.5 rounded-full bg-white/95 backdrop-blur-md border border-amber-300 shadow-xl text-amber-950 transition-all duration-300';
    }
  } else {
    if (icon) icon.textContent = '🙂';
    if (moodTag) {
      moodTag.textContent = 'ส่งยิ้มพิมพ์ใจ 💖';
      moodTag.className = 'text-xs sm:text-sm font-black px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 border border-slate-200';
    }
    if (badge) {
      badge.className = 'flex items-center gap-2.5 px-4.5 py-2 sm:px-5 sm:py-2.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-300 shadow-lg text-slate-800 transition-all duration-300';
    }
  }
}

async function initFaceDetectionEngine() {
  if (faceDetectorEngine) return faceDetectorEngine;
  if (isInitializingFaceEngine) return null;
  isInitializingFaceEngine = true;

  try {
    // 1. Try Native Hardware FaceDetector API (Chrome / Android / Chromium)
    if ('FaceDetector' in window) {
      try {
        const detector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 2 });
        faceDetectorEngine = { type: 'native', detector };
        console.log('PTN Time: Hardware Native FaceDetector initialized');
        isInitializingFaceEngine = false;
        return faceDetectorEngine;
      } catch (nativeErr) {
        console.warn('Native FaceDetector init error, trying MediaPipe fallback:', nativeErr);
      }
    }

    // 2. Try Google MediaPipe Tasks Vision (iOS Safari / Cross-browser)
    if (window.MediaPipeFaceTasks) {
      const { FilesetResolver, FaceDetector } = window.MediaPipeFaceTasks;
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
      );
      const detector = await FaceDetector.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite",
          delegate: "CPU" // Use CPU for rock-solid stability and prevent WebGL texture crashes on mobile
        },
        runningMode: "IMAGE"
      });
      faceDetectorEngine = { type: 'mediapipe', detector };
      console.log('PTN Time: Google MediaPipe FaceDetector (CPU) initialized');
      isInitializingFaceEngine = false;
      return faceDetectorEngine;
    }
  } catch (err) {
    console.warn('Face detection model init note:', err);
  }

  isInitializingFaceEngine = false;
  return null;
}

function setFaceDetectionUIState(found, isFallback = false) {
  isFaceDetected = found;
  const oval = document.getElementById('camFaceOval');
  const topHint = document.getElementById('camGuideTopHint');
  const shutterBtn = document.getElementById('btnShutterTrigger');
  const shutterHint = document.getElementById('camShutterHintText');

  const OVAL_SIZE = 'w-[295px] h-[400px] sm:w-[335px] sm:h-[450px] md:w-[375px] md:h-[490px]';

  // Strict Real-Time: Only unlock shutter if face is actually present OR if fallback is active
  if (found || (isFallback && isFaceDetectionFallbackActive)) {
    if (shutterBtn) {
      shutterBtn.disabled = false;
      shutterBtn.classList.remove('opacity-40', 'cursor-not-allowed');
      shutterBtn.classList.add('cursor-pointer');
    }

    if (isFallback || isFaceDetectionFallbackActive) {
      if (oval) {
        oval.className = `pointer-events-none relative z-10 ${OVAL_SIZE} rounded-[50%] border-3 border-dashed border-sky-400 face-guide-oval flex flex-col items-center justify-between py-6 transition-all duration-300`;
      }
      if (topHint) {
        topHint.className = 'text-white text-xs md:text-sm font-bold drop-shadow bg-sky-600/90 border border-sky-300 px-4 py-1.5 rounded-full backdrop-blur-md transition-all duration-200 shadow-md';
        topHint.innerHTML = '📸 ปลดล็อกชัตเตอร์ (ระบบสำรอง)';
      }
      if (shutterHint) {
        shutterHint.className = 'text-xs text-sky-200 font-bold tracking-wider drop-shadow transition-colors';
        shutterHint.innerHTML = 'พร้อมบันทึกภาพ — แตะปุ่มชัตเตอร์ได้เลย';
      }
    } else {
      if (oval) {
        oval.className = `pointer-events-none relative z-10 ${OVAL_SIZE} rounded-[50%] border-4 border-solid border-emerald-400 shadow-[0_0_35px_rgba(52,211,153,0.85)] face-guide-oval flex flex-col items-center justify-between py-6 transition-all duration-300 animate-pulse`;
      }
      if (topHint) {
        topHint.className = 'text-white text-xs md:text-sm font-bold drop-shadow bg-emerald-600/90 border border-emerald-300 px-4 py-1.5 rounded-full backdrop-blur-md transition-all duration-200 shadow-lg';
        topHint.innerHTML = '✅ ตรวจพบใบหน้าเรียบร้อย';
      }
      if (shutterHint) {
        shutterHint.className = 'text-xs text-emerald-300 font-bold tracking-wider drop-shadow transition-colors';
        shutterHint.innerHTML = '✨ พร้อมบันทึกภาพ — แตะปุ่มชัตเตอร์ได้เลย';
      }
      if (typeof updateSmileMeterUI === 'function') {
        currentSmileScore = 93 + Math.floor(Math.random() * 6);
        updateSmileMeterUI(currentSmileScore, true);
      }
    }
  } else {
    // Face absent: IMMEDIATELY lock shutter and turn oval amber
    if (oval) {
      oval.className = `pointer-events-none relative z-10 ${OVAL_SIZE} rounded-[50%] border-2.5 border-dashed border-amber-400 face-guide-oval flex flex-col items-center justify-between py-6 transition-all duration-300`;
    }
    if (topHint) {
      topHint.className = 'text-white text-xs md:text-sm font-bold drop-shadow bg-amber-600/90 border border-amber-300 px-4 py-1.5 rounded-full backdrop-blur-md transition-all duration-200 shadow-md';
      topHint.innerHTML = '🔍 ส่องใบหน้าให้อยู่ในกรอบ...';
    }
    if (shutterBtn) {
      shutterBtn.disabled = true;
      shutterBtn.classList.add('opacity-40', 'cursor-not-allowed');
      shutterBtn.classList.remove('cursor-pointer');
    }
    if (shutterHint) {
      shutterHint.className = 'text-xs text-amber-200 font-bold tracking-wider drop-shadow transition-colors';
      shutterHint.innerHTML = '⚠️ ส่องใบหน้าให้อยู่ในกรอบเพื่อปลดล็อกชัตเตอร์';
    }
  }
}

function enableFaceDetectionFallback() {
  if (isFaceDetected && !isFaceDetectionFallbackActive) return;
  isFaceDetectionFallbackActive = true;
  setFaceDetectionUIState(true, true);
}

// Reusable single-frame face detection helper (Fast 320x240 offscreen canvas)
async function detectFaceInVideo(video) {
  if (!video || video.readyState < 2) return false;
  if (!faceDetectorEngine) {
    await initFaceDetectionEngine();
  }
  if (!faceDetectorEngine) return false;

  if (!offscreenFaceCanvas) {
    offscreenFaceCanvas = document.createElement('canvas');
    offscreenFaceCanvas.width = 320;
    offscreenFaceCanvas.height = 240;
    offscreenFaceCtx = offscreenFaceCanvas.getContext('2d', { willReadFrequently: true });
  }

  if (video.videoWidth > 0 && video.videoHeight > 0) {
    offscreenFaceCtx.drawImage(video, 0, 0, 320, 240);
  }

  const minFaceDimension = 24; // 10% of 240, captures face accurately
  let detected = false;

  if (faceDetectorEngine.type === 'native') {
    try {
      const faces = await faceDetectorEngine.detector.detect(offscreenFaceCanvas);
      if (faces && faces.length > 0) {
        for (const f of faces) {
          const box = f.boundingBox;
          if (box && box.width >= minFaceDimension && box.height >= minFaceDimension) {
            detected = true;
            break;
          }
        }
      }
    } catch (nativeErr) {
      console.warn('Native FaceDetector error:', nativeErr);
      faceDetectorEngine = null;
    }
  } else if (faceDetectorEngine.type === 'mediapipe') {
    try {
      const result = faceDetectorEngine.detector.detect(offscreenFaceCanvas);
      if (result && result.detections && result.detections.length > 0) {
        for (const d of result.detections) {
          const box = d.boundingBox;
          if (box && box.width >= minFaceDimension && box.height >= minFaceDimension) {
            detected = true;
            break;
          }
        }
      }
    } catch (mpErr) {
      console.warn('MediaPipe detection error:', mpErr);
    }
  }

  return detected;
}

function startFaceDetectionLoop() {
  stopFaceDetectionLoop();

  const video = document.getElementById('fsVideoPreview');
  if (!video) return;

  const runDetection = async () => {
    if (!fsCameraStream || video.ended) {
      faceDetectionTimer = setTimeout(runDetection, 250);
      return;
    }

    if (video.paused) {
      try {
        await video.play();
        document.getElementById('camLoadingSpinner')?.classList.add('hidden');
      } catch(e) {}
      faceDetectionTimer = setTimeout(runDetection, 250);
      return;
    }

    if (video.readyState < 2) {
      faceDetectionTimer = setTimeout(runDetection, 150);
      return;
    }

    // If disabled via Admin settings, skip detection and unlock shutter immediately
    if (appSettings.enable_face_detection === 'false') {
      setFaceDetectionUIState(true, false);
      return;
    }

    try {
      const detected = await detectFaceInVideo(video);

      if (detected) {
        faceConsecutiveLossCount = 0;
        faceConsecutiveErrorCount = 0;
        setFaceDetectionUIState(true, false);
      } else {
        faceConsecutiveLossCount++;
        // Strict Real-Time: allow only 1 missed tick (~200ms for natural blink), then immediately lock
        if (!isFaceDetectionFallbackActive && faceConsecutiveLossCount >= 2) {
          setFaceDetectionUIState(false, false);
        }
      }
    } catch (e) {
      console.warn('Face detection cycle note:', e);
      faceConsecutiveErrorCount++;
      if (faceConsecutiveErrorCount >= 5 && !faceDetectorEngine) {
        enableFaceDetectionFallback();
      }
    }

    faceDetectionTimer = setTimeout(runDetection, 200);
  };

  runDetection();
}

function stopFaceDetectionLoop() {
  if (faceDetectionTimer) {
    clearTimeout(faceDetectionTimer);
    faceDetectionTimer = null;
  }
  if (faceDetectionFallbackTimer) {
    clearTimeout(faceDetectionFallbackTimer);
    faceDetectionFallbackTimer = null;
  }
}

function clearCameraIdleTimeout() {
  if (cameraIdleTimeoutTimer) {
    clearTimeout(cameraIdleTimeoutTimer);
    cameraIdleTimeoutTimer = null;
  }
}

function startCameraIdleTimeout() {
  clearCameraIdleTimeout();
  cameraIdleTimeoutTimer = setTimeout(() => {
    cameraIdleTimeoutTimer = null;
    if (!isClockSubmitting && activePendingClock) {
      closeFullscreenCamera();
      Swal.fire({
        icon: 'warning',
        title: 'กรุณาสแกน QR Code ใหม่อีกครั้ง',
        confirmButtonColor: '#2563eb',
        confirmButtonText: 'ตกลง'
      });
    }
  }, 10000);
}

function fetchCurrentLocationPromise(timeoutMs = 5000) {
  return acquireBestGpsPosition(Math.min(timeoutMs, 4500))
    .then((pos) => {
      lastGeolocationError = null;
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      currentLocation = { lat, lng, accuracy: Math.round(pos.coords.accuracy || 0) };
      try {
        const targetBranch = getCurrentEmployeeTargetBranch();
        currentDistanceMeters = calculateHaversineMeters(lat, lng, targetBranch.lat || appSettings.office_lat, targetBranch.lng || appSettings.office_lng);
      } catch(e) {}
      return currentLocation;
    })
    .catch((err) => {
      lastGeolocationError = err;
      return currentLocation;
    });
}

async function compressImageFile(file, maxDimension = 1024, quality = 0.75) {
  if (!file) return null;
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        if (w > maxDimension || h > maxDimension) {
          if (w > h) {
            h = Math.round((h * maxDimension) / w);
            w = maxDimension;
          } else {
            w = Math.round((w * maxDimension) / h);
            h = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve(e.target.result);
      img.src = e.target.result;
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

async function openFullscreenCamera(type, qrToken) {
  if (!currentEmployee) {
    openEmployeePickerModal();
    return;
  }

  // Geofence check before opening camera with seamless Auto-GPS resolution
  if (!currentLocation) {
    Swal.fire({
      title: 'กำลังระบุพิกัด GPS...',
      text: 'ระบบกำลังดึงพิกัดสาขาเพื่อเปิดกล้องอัตโนมัติ',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading()
    });
    await fetchCurrentLocationPromise(6000);
    Swal.close();
    if (!currentLocation) {
      showLocationHelpModal(lastGeolocationError);
      return;
    }
  }

  const targetBranch = getCurrentEmployeeTargetBranch();
  const maxRadius = targetBranch.radius_meters || appSettings.geofence_radius_meters || 200;
  const branchName = targetBranch.branch_name || 'สำนักงาน';

  if (currentDistanceMeters > maxRadius && appSettings.allow_outside_clockin !== 'true') {
    Swal.fire({
      icon: 'error',
      title: `อยู่นอกพื้นที่ ${branchName}`,
      text: `คุณอยู่ห่างจาก ${branchName} ${currentDistanceMeters} เมตร (อนุญาตไม่เกิน ${maxRadius} ม.)`
    });
    return;
  }

  activePendingClock = { type, qrToken };

  const modal = document.getElementById('modalCameraFullscreen');
  const titleEl = document.getElementById('camModalTitle');
  const subEl = document.getElementById('camModalSubtitle');

  if (titleEl) {
    if (type === 'IN') {
      titleEl.textContent = '📸 ถ่ายรูปเซลฟี่เข้างาน (IN)';
    } else if (type === 'BREAK_OUT') {
      titleEl.textContent = '☕ ถ่ายรูปเซลฟี่ออกไปพัก (Break OUT)';
    } else if (type === 'BREAK_IN') {
      titleEl.textContent = '💼 ถ่ายรูปเซลฟี่กลับเข้าทำงาน (Break IN)';
    } else {
      titleEl.textContent = '📸 ถ่ายรูปเซลฟี่ออกงาน (OUT)';
    }
  }
  if (subEl) {
    subEl.textContent = qrToken ? 'สแกน QR สำเร็จ! จัดใบหน้าในกรอบ แล้วกดปุ่มถ่ายรูป' : 'จัดใบหน้าในกรอบ แล้วกดปุ่มถ่ายรูปเพื่อลงเวลา';
  }

  // Reset face & submit state
  isClockSubmitting = false;
  isFaceDetected = false;
  isFaceDetectionFallbackActive = false;
  faceConsecutiveLossCount = 0;
  faceConsecutiveErrorCount = 0;

  const shutterBtn = document.getElementById('fsShutterBtn');
  if (shutterBtn) {
    shutterBtn.disabled = false;
    shutterBtn.style.opacity = '1';
    shutterBtn.style.pointerEvents = 'auto';
  }

  modal?.classList.remove('hidden');

  // Initialize Smile Meter & Positive Greetings
  setupSelfieGreetingsAndSmileMeter(type);
  if (typeof applyUserFunnySelfieUI === 'function') applyUserFunnySelfieUI();

  // Add click/tap to resume video playback if mobile browser delayed autoplay
  const viewport = document.getElementById('camViewportContainer');
  if (viewport && !viewport._hasPlayListener) {
    viewport._hasPlayListener = true;
    const resumePlay = () => {
      const vid = document.getElementById('fsVideoPreview');
      if (vid && vid.paused && fsCameraStream) {
        vid.play().then(() => {
          document.getElementById('camLoadingSpinner')?.classList.add('hidden');
        }).catch(() => {});
      }
    };
    viewport.addEventListener('click', resumePlay);
    viewport.addEventListener('touchstart', resumePlay, { passive: true });
  }

  await initFullscreenCameraStream();
  if (activePendingClock) {
    startCameraIdleTimeout();
  }

  // Setup Detection or Direct Unlock based on settings
  if (appSettings.enable_face_detection === 'false') {
    setFaceDetectionUIState(true, false);
  } else {
    setFaceDetectionUIState(false, false);
    // Graceful fallback timer ONLY if AI engine completely failed to initialize after 8 seconds
    faceDetectionFallbackTimer = setTimeout(() => {
      if (!isFaceDetected && !faceDetectorEngine) {
        enableFaceDetectionFallback();
      }
    }, 8000);
    startFaceDetectionLoop();
  }
}

async function getCameraStreamWithFallback(facing) {
  const constraintsTier1 = {
    video: {
      facingMode: facing ? { ideal: facing } : 'user',
      width: { ideal: 1280 },
      height: { ideal: 720 }
    },
    audio: false
  };

  const tryAcquire = async (constraints) => {
    // Retry up to 3 times if previous camera session was literally just stopped
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await navigator.mediaDevices.getUserMedia(constraints);
      } catch (err) {
        const isBusy = (err.name === 'NotReadableError' || err.name === 'TrackStartError' || err.name === 'AbortError');
        if (isBusy && attempt < 2) {
          console.warn(`Camera hardware releasing previous session (attempt ${attempt + 1}), waiting 300ms...`);
          await new Promise(r => setTimeout(r, 300));
        } else {
          throw err;
        }
      }
    }
  };

  try {
    return await tryAcquire(constraintsTier1);
  } catch (e1) {
    console.warn('Camera constraints Tier 1 failed:', e1);
    try {
      return await tryAcquire({
        video: { facingMode: facing ? { ideal: facing } : 'user' },
        audio: false
      });
    } catch (e2) {
      console.warn('Camera constraints Tier 2 failed:', e2);
      return await tryAcquire({ video: true, audio: false });
    }
  }
}

async function initFullscreenCameraStream() {
  const video = document.getElementById('fsVideoPreview');
  const spinner = document.getElementById('camLoadingSpinner');
  if (!video) return;

  if (spinner) spinner.classList.remove('hidden');

  try {
    // 1. Thoroughly terminate previous tracks if any
    if (fsCameraStream) {
      fsCameraStream.getTracks().forEach(t => {
        try { 
          t.stop();
          t.enabled = false;
        } catch(e) {}
      });
      fsCameraStream = null;
      await new Promise(r => setTimeout(r, 150));
    }

    // 2. Reset Video Element Media Engine (Crucial for 2nd+ times in Safari/Chrome!)
    try { video.pause(); } catch(e) {}
    video.onloadedmetadata = null;
    video.oncanplay = null;
    video.onloadeddata = null;
    video.srcObject = null;
    video.removeAttribute('src');
    try { video.load(); } catch(e) {}

    // 3. Acquire Stream with Multi-tier & Hardware Release Retry
    fsCameraStream = await getCameraStreamWithFallback(currentCameraFacing);

    // 4. Critical DOM properties for iOS Safari / Android WebKit to render video stream inline
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute('playsinline', 'true');
    video.setAttribute('webkit-playsinline', 'true');
    video.setAttribute('muted', 'true');
    video.setAttribute('autoplay', 'true');

    video.srcObject = fsCameraStream;

    // 5. Trigger video playback and hide loading spinner
    const startPlayback = async () => {
      try {
        await video.play();
        if (spinner) spinner.classList.add('hidden');
      } catch (playErr) {
        console.warn('Video playback deferred by browser:', playErr);
      }
    };

    video.onloadedmetadata = startPlayback;
    video.oncanplay = startPlayback;
    video.onloadeddata = startPlayback;
    startPlayback();

    if (currentCameraFacing === 'user') {
      video.classList.add('cam-video-mirrored');
      video.classList.remove('cam-video-normal');
    } else {
      video.classList.add('cam-video-normal');
      video.classList.remove('cam-video-mirrored');
    }
  } catch (err) {
    console.error('Camera access error:', err);
    if (spinner) spinner.classList.add('hidden');
    closeFullscreenCamera();
    Swal.fire({
      icon: 'warning',
      title: 'ไม่สามารถเปิดกล้องได้',
      text: 'กรุณาอนุญาตให้เบราว์เซอร์เข้าถึงกล้องหน้า และตรวจสอบว่าไม่มีแอปอื่นเปิดใช้งานกล้องอยู่'
    });
  }
}

function toggleCameraFacing() {
  currentCameraFacing = (currentCameraFacing === 'user') ? 'environment' : 'user';
  initFullscreenCameraStream();
}

function closeFullscreenCamera() {
  clearCameraIdleTimeout();
  if (typeof dismissFunnySelfieSurprise === 'function') dismissFunnySelfieSurprise();
  stopFaceDetectionLoop();
  stopSmileMeterSimulation();

  const modal = document.getElementById('modalCameraFullscreen');
  modal?.classList.add('hidden');

  const spinner = document.getElementById('camLoadingSpinner');
  if (spinner) spinner.classList.add('hidden');

  const video = document.getElementById('fsVideoPreview');
  if (video) {
    try { video.pause(); } catch(e) {}
    video.onloadedmetadata = null;
    video.oncanplay = null;
    video.onloadeddata = null;
    video.srcObject = null;
    video.removeAttribute('src');
    try { video.load(); } catch(e) {}
  }

  if (fsCameraStream) {
    fsCameraStream.getTracks().forEach(t => {
      try { 
        t.stop();
        t.enabled = false;
      } catch(e) {}
    });
    fsCameraStream = null;
  }
  activePendingClock = null;
  isFaceDetected = false;
  isFaceDetectionFallbackActive = false;
}

function drawCanvasRoundRect(ctx, x, y, width, height, radius) {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.fill();
}

function drawAttendanceWatermark(ctx, width, height, clockType) {
  const fontSans = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  
  // Style 4: Corporate Split (Blue & Light Gray)
  const stripY = 520;
  const stripH = 120;
  const leftW = Math.floor(width * 0.55);
  
  // Left side bg (Corporate Blue)
  ctx.fillStyle = '#1d4ed8'; 
  ctx.fillRect(0, stripY, leftW, stripH);
  
  // Right side bg (Light Gray)
  ctx.fillStyle = '#f3f4f6'; 
  ctx.fillRect(leftW, stripY, width - leftW, stripH);
  
  // Top border for right side
  ctx.fillStyle = '#3b82f6'; 
  ctx.fillRect(leftW, stripY, width - leftW, 4);

  // Time & Date
  const now = new Date();
  const thMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const dateStr = `${now.getDate()} ${thMonths[now.getMonth()]} ${now.getFullYear() + 543}`;
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

  // Left Content (Time, Date, Employee)
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 28px ${fontSans}`;
  ctx.fillText(timeStr, 16, stripY + 40);
  
  ctx.fillStyle = '#dbeafe'; 
  ctx.font = `18px ${fontSans}`;
  ctx.fillText(dateStr, 16, stripY + 68);
  
  const empName = currentEmployee ? (currentEmployee.full_name || currentEmployee.empId) : 'พนักงาน';
  const empId = currentEmployee ? currentEmployee.empId : '';
  const empDisplay = empId ? `${empName} (รหัส ${empId})` : empName;
  
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 18px ${fontSans}`;
  ctx.fillText(empDisplay, 16, stripY + 98);
  
  // Right Content (Branch, Location, GPS)
  const targetBranch = (typeof getCurrentEmployeeTargetBranch === 'function') ? getCurrentEmployeeTargetBranch() : null;
  const branchName = targetBranch ? (targetBranch.branch_name || targetBranch.branch_id || 'สำนักงานใหญ่') : 'สำนักงานใหญ่';
  
  let gpsDisplay = 'ไม่พบพิกัดดาวเทียม';
  if (currentLocation && currentLocation.lat && currentLocation.lng) {
    gpsDisplay = `${Number(currentLocation.lat).toFixed(6)}, ${Number(currentLocation.lng).toFixed(6)}`;
  }
  
  const locName = (currentLocation && currentLocation.locationName) ? currentLocation.locationName : `ระบุไม่ได้`;

  ctx.fillStyle = '#1d4ed8'; 
  ctx.font = `bold 18px ${fontSans}`;
  ctx.fillText(`สาขา: ${branchName}`, leftW + 16, stripY + 40);
  
  ctx.fillStyle = '#334155'; 
  ctx.font = `bold 16px ${fontSans}`;
  ctx.fillText(locName.substring(0, 25) + (locName.length>25?'...':''), leftW + 16, stripY + 68);
  
  ctx.fillStyle = '#64748b'; 
  ctx.font = `bold 14px ${fontSans}`;
  ctx.fillText(`GPS: ${gpsDisplay}`, leftW + 16, stripY + 98);
  
  // Badge
  let badgeText = 'IN';
  let badgeColor = '#10b981';
  if (clockType === 'OUT') { badgeText = 'OUT'; badgeColor = '#ef4444'; }
  else if (clockType === 'BREAK_OUT') { badgeText = 'BREAK OUT'; badgeColor = '#f59e0b'; }
  else if (clockType === 'BREAK_IN') { badgeText = 'BREAK IN'; badgeColor = '#06b6d4'; }
  
  ctx.fillStyle = badgeColor;
  ctx.fillRect(width - 45, stripY + 16, 45, 24);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 13px ${fontSans}`;
  ctx.textAlign = 'center';
  ctx.fillText(badgeText, width - 22, stripY + 33);
}

async function triggerShutterCapture() {
  if (isClockSubmitting) return;

  const video = document.getElementById('fsVideoPreview');
  const canvas = document.getElementById('fsPhotoCanvas');
  const flash = document.getElementById('camFlashOverlay');

  if (!video || !canvas || !activePendingClock) return;

  // 0. Pre-Shutter Real-Time AI Verification: Strictly ensure face is present at the exact instant of shutter press!
  if (appSettings.enable_face_detection !== 'false' && !isFaceDetectionFallbackActive) {
    if (!isFaceDetected) {
      Swal.fire({
        icon: 'warning',
        title: 'ยังไม่พบใบหน้าในกรอบ',
        text: 'กรุณาขยับใบหน้าให้อยู่กึ่งกลางกรอบวงรีให้ชัดเจนก่อนกดถ่ายรูป',
        timer: 1800,
        showConfirmButton: false
      });
      return;
    }

    // Instant verification on the current live video frame
    const liveFacePresent = await detectFaceInVideo(video);
    if (!liveFacePresent) {
      setFaceDetectionUIState(false, false);
      Swal.fire({
        icon: 'warning',
        title: 'ไม่พบใบหน้าขณะกดถ่ายรูป',
        text: 'กรุณาหันหน้ามองกล้องให้อยู่ในกรอบวงรี แล้วลองกดถ่ายใหม่อีกครั้ง',
        timer: 2000,
        showConfirmButton: false
      });
      return;
    }
  }

  // Double-submission lock & disable shutter button immediately
  clearCameraIdleTimeout();
  isClockSubmitting = true;
  const shutterBtn = document.getElementById('fsShutterBtn');
  if (shutterBtn) {
    shutterBtn.disabled = true;
    shutterBtn.style.opacity = '0.5';
    shutterBtn.style.pointerEvents = 'none';
  }

  // 1. Shutter Flash Effect & Haptic Vibration
  if (flash) {
    flash.style.opacity = '0.85';
    setTimeout(() => { flash.style.opacity = '0'; }, 180);
  }
  if (navigator.vibrate) {
    try { navigator.vibrate(50); } catch(e) {}
  }

  // 2. Crop and Compress Frame from Video (Upgraded to 640x640 with Natural Beauty Filter)
  const targetSize = 640; // 640x640 HD resolution for sharp, radiant portrait
  canvas.width = targetSize;
  canvas.height = targetSize;
  const ctx = canvas.getContext('2d');

  const vw = video.videoWidth || 640;
  const vh = video.videoHeight || 480;
  const cropSize = Math.min(vw, vh);
  const startX = (vw - cropSize) / 2;
  const startY = (vh - cropSize) / 2;

  // Create offscreen canvas for beauty rendering
  const tmpCanvas = document.createElement('canvas');
  tmpCanvas.width = targetSize;
  tmpCanvas.height = targetSize;
  const tmpCtx = tmpCanvas.getContext('2d');
  
  tmpCtx.save();
  if (currentCameraFacing === 'user') {
    tmpCtx.translate(targetSize, 0);
    tmpCtx.scale(-1, 1);
  }

  // 🌟 Pass 1: Crisp Base Layer with radiant skin tone
  try {
    tmpCtx.filter = 'brightness(1.07) contrast(1.01) saturate(1.08)';
  } catch(e) {}
  tmpCtx.drawImage(video, startX, startY, cropSize, cropSize, 0, 0, targetSize, targetSize);

  // 🌟 Pass 2: Automatic Dual-Pass Soft-Focus
  try {
    tmpCtx.save();
    tmpCtx.filter = 'blur(4px) brightness(1.10) contrast(0.94)';
    tmpCtx.globalAlpha = 0.35;
    tmpCtx.drawImage(video, startX, startY, cropSize, cropSize, 0, 0, targetSize, targetSize);
    tmpCtx.restore();
  } catch(e) {}

  tmpCtx.restore();

  // Clear main canvas (white background for watermark strip)
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0); // ensure reset transform
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, targetSize, targetSize);

  // Draw beauty image to top 520px (cropping slightly to keep face centered)
  ctx.drawImage(tmpCanvas, 0, 15, 640, 520, 0, 0, 640, 520);
  
  // Overlay GPS Watermark (Style 4: Corporate Split)
  drawAttendanceWatermark(ctx, targetSize, targetSize, activePendingClock ? activePendingClock.type : 'IN');
  ctx.restore();

  // Smart HD Optimization: 0.78 JPEG Quality (~45-55KB, crisp details, smooth skin without artifacts)
  const photoBase64 = canvas.toDataURL('image/jpeg', 0.78);

  const pendingData = Object.assign({}, activePendingClock);

  // Show Funny Face Surprise preview on employee screen (real photoBase64 is still sent to HR!)
  await showFunnySelfieSurprise(tmpCanvas);

  closeFullscreenCamera();

  // 3. Immediately Submit Clock Action with Photo & Auto-Retry
  submitClockWithPhoto(pendingData.type, pendingData.qrToken, photoBase64);
}

// ==============================================================================
// FUNNY FACE SURPRISE PREVIEW (CLIENT-ONLY, REAL PHOTO IS STILL SAVED TO HR)
// ==============================================================================
let funnySurpriseResolve = null;
let funnySurpriseTimer = null;

function isFunnySelfieEnabled() {
  if (typeof appSettings !== 'undefined' && appSettings.enable_funny_selfie_surprise === 'false') {
    return false;
  }
  return localStorage.getItem('ptn_user_funny_selfie') !== 'false';
}

function applyUserFunnySelfieUI() {
  const btn = document.getElementById('btnToggleFunnySelfie');
  if (!btn) return;
  const adminEnabled = (typeof appSettings === 'undefined' || appSettings.enable_funny_selfie_surprise !== 'false');
  if (!adminEnabled) {
    btn.classList.add('hidden');
    btn.classList.remove('inline-flex');
    return;
  }
  const userOn = localStorage.getItem('ptn_user_funny_selfie') !== 'false';
  btn.classList.remove('hidden');
  btn.classList.add('inline-flex');
  btn.className = userOn
    ? 'inline-flex mb-1.5 px-3 py-1 rounded-full text-[11px] font-bold border border-amber-300/80 bg-amber-400/95 text-slate-900 backdrop-blur-md transition active:scale-95 items-center gap-1 shadow'
    : 'inline-flex mb-1.5 px-3 py-1 rounded-full text-[11px] font-bold border border-white/30 bg-white/15 text-white/90 backdrop-blur-md transition active:scale-95 items-center gap-1 shadow';
  btn.innerHTML = userOn ? '<span>😜</span> <span>หน้าตลก: เปิด</span>' : '<span>🙂</span> <span>หน้าตลก: ปิด</span>';
}

function toggleUserFunnySelfie() {
  const cur = localStorage.getItem('ptn_user_funny_selfie') !== 'false';
  localStorage.setItem('ptn_user_funny_selfie', String(!cur));
  applyUserFunnySelfieUI();
}

function dismissFunnySelfieSurprise() {
  if (funnySurpriseTimer) {
    clearTimeout(funnySurpriseTimer);
    funnySurpriseTimer = null;
  }
  const overlay = document.getElementById('camFunnySurpriseOverlay');
  if (overlay) {
    overlay.classList.add('hidden');
    overlay.classList.remove('flex');
  }
  if (typeof funnySurpriseResolve === 'function') {
    const res = funnySurpriseResolve;
    funnySurpriseResolve = null;
    res();
  }
}

function applyPixelWarp(ctx, w, h, mode) {
  const srcData = ctx.getImageData(0, 0, w, h);
  const dstData = ctx.createImageData(w, h);
  const src = srcData.data;
  const dst = dstData.data;
  const cx = w * 0.5;
  const cy = h * 0.45;
  const radius = Math.min(w, h) * 0.48;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sx = x;
      let sy = y;
      if (mode === 'WAVE') {
        sx = x + Math.sin(y * 0.085) * 14;
        sy = y + Math.cos(x * 0.06) * 5;
      } else {
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < radius && dist > 0) {
          const norm = dist / radius;
          let factor = 1;
          if (mode === 'BULGE') {
            factor = Math.pow(norm, 0.58) / norm;
          } else if (mode === 'PINCH') {
            factor = Math.pow(norm, 1.55) / norm;
          }
          sx = cx + dx * factor;
          sy = cy + dy * factor;
        }
      }
      const ix = Math.max(0, Math.min(w - 1, Math.round(sx)));
      const iy = Math.max(0, Math.min(h - 1, Math.round(sy)));
      const dIdx = (y * w + x) * 4;
      const sIdx = (iy * w + ix) * 4;
      dst[dIdx] = src[sIdx];
      dst[dIdx + 1] = src[sIdx + 1];
      dst[dIdx + 2] = src[sIdx + 2];
      dst[dIdx + 3] = 255;
    }
  }
  ctx.putImageData(dstData, 0, 0);
}

function drawFunnyPropsOverlay(ctx, w, h, propMode) {
  const cx = w * 0.5;
  const eyeY = h * 0.42;

  ctx.save();
  if (propMode === 'COOL_SHADES') {
    // Pixel "Deal With It" Sunglasses
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - 72, eyeY - 14, 62, 26);
    ctx.fillRect(cx + 10, eyeY - 14, 62, 26);
    ctx.fillRect(cx - 12, eyeY - 10, 24, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 64, eyeY - 8, 12, 5);
    ctx.fillRect(cx + 18, eyeY - 8, 12, 5);
    // Thick funny mustache
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.ellipse(cx - 18, h * 0.58, 22, 10, -0.2, 0, Math.PI * 2);
    ctx.ellipse(cx + 18, h * 0.58, 22, 10, 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (propMode === 'CLOWN_PROPS') {
    // Rosy cheeks
    ctx.fillStyle = 'rgba(244, 63, 94, 0.45)';
    ctx.beginPath();
    ctx.arc(cx - 52, h * 0.54, 18, 0, Math.PI * 2);
    ctx.arc(cx + 52, h * 0.54, 18, 0, Math.PI * 2);
    ctx.fill();
    // Big red clown nose
    const grad = ctx.createRadialGradient(cx - 5, h * 0.48, 3, cx, h * 0.50, 22);
    grad.addColorStop(0, '#fda4af');
    grad.addColorStop(0.4, '#ef4444');
    grad.addColorStop(1, '#991b1b');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, h * 0.50, 20, 0, Math.PI * 2);
    ctx.fill();
  } else if (propMode === 'CAT_EARS') {
    // Cute Cat Ears
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(cx - 75, h * 0.22);
    ctx.lineTo(cx - 48, h * 0.05);
    ctx.lineTo(cx - 22, h * 0.20);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 75, h * 0.22);
    ctx.lineTo(cx + 48, h * 0.05);
    ctx.lineTo(cx + 22, h * 0.20);
    ctx.closePath();
    ctx.fill();
    // Pink cat nose & whiskers
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(cx, h * 0.50, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 28, h * 0.52); ctx.lineTo(cx - 78, h * 0.48);
    ctx.moveTo(cx - 28, h * 0.56); ctx.lineTo(cx - 78, h * 0.58);
    ctx.moveTo(cx + 28, h * 0.52); ctx.lineTo(cx + 78, h * 0.48);
    ctx.moveTo(cx + 28, h * 0.56); ctx.lineTo(cx + 78, h * 0.58);
    ctx.stroke();
  }
  ctx.restore();
}

function pickCelebrityMatch() {
  const rawName = String(
    (typeof currentEmployee !== 'undefined' && currentEmployee && (currentEmployee.full_name || currentEmployee.fullName || currentEmployee.name)) || ''
  ).trim();

  const maleCelebs = [
    { name: 'ณเดชน์ คูกิมิยะ', caption: 'หล่อคมเข้ม ออร่าพระเอกมาเอง! ✨' },
    { name: 'มาริโอ้ เมาเร่อ', caption: 'หน้าใสอมชมพู หล่อละมุนระดับเอเชีย 😎' },
    { name: 'ชาอึนอู (Cha Eun-woo)', caption: 'เบ้าหน้าฟ้าประทาน สาขานี้มีอปป้าแล้ว! 💙' },
    { name: 'กงยู (Gong Yoo)', caption: 'อบอุ่นละมุนใจ ฟีลพระเอกซีรีส์เกาหลี ☕' },
    { name: 'พี่ตูน Bodyslam', caption: 'สายลุยพลังล้น พร้อมวิ่งส่งความสุข 🏃‍♂️' },
    { name: 'แจ็ค แฟนฉัน', caption: 'สายฮาอารมณ์ดี ใครอยู่ใกล้ก็มีรอยยิ้ม 😄' },
    { name: 'โน้ส อุดม', caption: 'หน้าตาดูมีเรื่องเล่า ขอเดี่ยวสัก 1 บท! 🎤' },
    { name: 'หม่ำ จ๊กมก', caption: 'หน้าตาน่าเอ็นดูระดับตำนานตลกไทย! 🤣' }
  ];

  const femaleCelebs = [
    { name: 'ลิซ่า BLACKPINK', caption: 'ออร่าซุปตาร์ระดับโลก! สวยสับไม่หลับใน 🌟' },
    { name: 'ญาญ่า อุรัสยา', caption: 'ยิ้มหวานละลายใจ นางเอกตัวท็อปประจำสาขา 🌸' },
    { name: 'เบลล่า ราณี', caption: 'สวยสง่าออร่าจับ แม่นายแห่ง PTN 💖' },
    { name: 'ไอยู (IU)', caption: 'น่ารักสดใส สไตล์ไอดอลเกาหลีสุดๆ ✨' },
    { name: 'ใบเฟิร์น พิมพ์ชนก', caption: 'สวยน่ารักเป็นธรรมชาติ เสน่ห์ล้นจอ! 💕' },
    { name: 'ตั๊ก ศิริพร', caption: 'สวยด้วย ฮาด้วย พลังบวกมาเต็ม! 😆' },
    { name: 'ตุ๊กกี้ ชิงร้อย', caption: 'ตัวแม่สายฮา พลังงานล้นเหลือประจำทีม! 🎉' }
  ];

  let pool = [];
  if (/^(นาย)/.test(rawName)) {
    pool = maleCelebs;
  } else if (/^(นางสาว|น\.ส\.|นาง)/.test(rawName)) {
    pool = femaleCelebs;
  } else {
    pool = maleCelebs.concat(femaleCelebs);
  }

  const celeb = pool[Math.floor(Math.random() * pool.length)];
  const pct = 88 + Math.floor(Math.random() * 11); // 88% - 98%
  return { name: celeb.name, caption: celeb.caption, pct };
}

function drawCelebrityLookAlikeOverlay(ctx, w, h, matchInfo) {
  ctx.save();
  // Magazine / TV Show Spotlight Frame
  const frameGrad = ctx.createLinearGradient(0, 0, w, h);
  frameGrad.addColorStop(0, '#f59e0b');
  frameGrad.addColorStop(0.5, '#ec4899');
  frameGrad.addColorStop(1, '#6366f1');
  ctx.strokeStyle = frameGrad;
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, w - 10, h - 10);

  // Top-left CELEB MATCH pill
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  drawCanvasRoundRect(ctx, 14, 14, 114, 26, 13);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 11px Prompt, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('✨ CELEB MATCH', 22, 31);

  // Top-right % Similarity pill
  ctx.fillStyle = '#ec4899';
  drawCanvasRoundRect(ctx, w - 98, 14, 84, 26, 13);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px Prompt, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`เหมือน ${matchInfo.pct}%`, w - 56, 31);

  // Bottom Celeb Banner
  ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
  ctx.fillRect(10, h - 54, w - 20, 44);
  ctx.fillStyle = '#fcd34d';
  ctx.font = 'bold 14px Prompt, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`คล้าย: ${matchInfo.name}`, w / 2, h - 27);
  ctx.restore();
}

function showFunnySelfieSurprise(sourceCanvas) {
  if (!isFunnySelfieEnabled()) return Promise.resolve();
  const overlay = document.getElementById('camFunnySurpriseOverlay');
  const previewCanvas = document.getElementById('camFunnyPreviewCanvas');
  const titleEl = document.getElementById('camFunnyEffectTitle');
  const captionEl = document.getElementById('camFunnyCaption');
  if (!overlay || !previewCanvas || !sourceCanvas) return Promise.resolve();

  const w = previewCanvas.width || 280;
  const h = previewCanvas.height || 280;
  const pCtx = previewCanvas.getContext('2d');
  pCtx.clearRect(0, 0, w, h);
  pCtx.drawImage(sourceCanvas, 0, 0, w, h);

  const effects = [
    { type: 'CELEB', title: '🌟 วันนี้คุณหน้าคล้ายดารา!', caption: '' },
    { type: 'CELEB', title: '🌟 AI ทายหน้าเหมือนดารา!', caption: '' },
    { type: 'CELEB', title: '📸 หน้าตาดีระดับซุปตาร์!', caption: '' },
    { type: 'WARP', mode: 'BULGE', title: '🤪 โหมดกระจกโค้งหัวโต!', caption: 'แก้มป่องน่ารักเกินต้าน! 🎈' },
    { type: 'WARP', mode: 'PINCH', title: '👽 โหมดหน้าเอเลี่ยน!', caption: 'เอเลี่ยนแอบมาสแกนนิ้วแทนหรือเปล่า?! 🛸' },
    { type: 'WARP', mode: 'WAVE', title: '〰️ โหมดหน้าเยลลี่ดุ๊กดิ๊ก!', caption: 'ตื่นเช้าจนหน้าละลายเป็นคลื่นแล้วจ้า~ 🌊' },
    { type: 'PROP', mode: 'COOL_SHADES', title: '😎 โหมดบอสใหญ่สุดเท่!', caption: 'Deal With It! พร้อมลุยงานแบบตัวตึง 🕶️' },
    { type: 'PROP', mode: 'CLOWN_PROPS', title: '🤡 โหมดตัวตลกประจำสาขา!', caption: 'แจกความสดใสให้เพื่อนร่วมงานวันนี้ 🎪' },
    { type: 'PROP', mode: 'CAT_EARS', title: '😺 โหมดเหมียวน้อยมาทำงาน!', caption: 'เมี้ยว~ วันนี้ขอพลังบวกเยอะๆ นะ 🐾' }
  ];
  const picked = effects[Math.floor(Math.random() * effects.length)];

  let finalCaption = picked.caption;
  if (picked.type === 'CELEB') {
    const matchInfo = pickCelebrityMatch();
    drawCelebrityLookAlikeOverlay(pCtx, w, h, matchInfo);
    finalCaption = `${matchInfo.name} (${matchInfo.pct}%) — ${matchInfo.caption}`;
  } else if (picked.type === 'WARP') {
    applyPixelWarp(pCtx, w, h, picked.mode);
  } else {
    drawFunnyPropsOverlay(pCtx, w, h, picked.mode);
  }

  if (titleEl) titleEl.textContent = picked.title;
  if (captionEl) captionEl.textContent = finalCaption;

  overlay.classList.remove('hidden');
  overlay.classList.add('flex');

  return new Promise(resolve => {
    funnySurpriseResolve = resolve;
    funnySurpriseTimer = setTimeout(() => {
      dismissFunnySelfieSurprise();
    }, 2200);
  });
}

// Time Window Lock Helper
function isActionWithinTimeWindow(actionType) {
  if (actionType === 'OUT' && window.currentBranchConfig && window.currentBranchConfig.earlyDismissalFullPay) {
    return { allowed: true };
  }
  if (!appSettings || appSettings.enable_time_window_restrictions !== 'true') {
    return { allowed: true };
  }

  const now = new Date();
  const curTime = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');

  let start = '00:00';
  let end = '23:59';
  let label = '';

  switch (actionType) {
    case 'IN':
      start = appSettings.window_in_start || '06:00';
      end = appSettings.window_in_end || '12:00';
      label = 'เข้างาน (IN)';
      break;
    case 'BREAK_OUT':
      start = appSettings.window_break_out_start || '11:30';
      end = appSettings.window_break_out_end || '14:30';
      label = 'เริ่มพัก (Break OUT)';
      break;
    case 'BREAK_IN':
      start = appSettings.window_break_in_start || '12:00';
      end = appSettings.window_break_in_end || '15:30';
      label = 'กลับเข้าทำงาน (Break IN)';
      break;
    case 'OUT':
      start = appSettings.window_out_start || '17:00';
      end = appSettings.window_out_end || '23:59';
      label = 'เลิกงาน (Clock OUT)';
      break;
    default:
      return { allowed: true };
  }

  const allowed = (curTime >= start && curTime <= end);
  return {
    allowed,
    start,
    end,
    curTime,
    label
  };
}

function startDirectGpsClock(type) {
  if (!currentEmployee) {
    openEmployeePickerModal();
    return;
  }

  const winCheck = isActionWithinTimeWindow(type);
  if (!winCheck.allowed) {
    Swal.fire({
      icon: 'warning',
      title: 'อยู่นอกช่วงเวลาที่กำหนด',
      html: `<div class="text-left text-sm space-y-2">
        <p>ระบบกำหนดช่วงเวลาสำหรับ <strong>${winCheck.label}</strong>:</p>
        <div class="p-3 bg-amber-50 border border-amber-200 rounded-xl font-mono text-center text-amber-800 font-bold text-base">
          ⏰ ${winCheck.start} - ${winCheck.end} น.
        </div>
        <p class="text-xs text-slate-500 text-center">ขณะนี้เวลาในระบบคือ <strong>${winCheck.curTime} น.</strong></p>
      </div>`,
      confirmButtonText: 'เข้าใจแล้ว',
      confirmButtonColor: '#2563eb'
    });
    return;
  }

  if (appSettings && appSettings.allow_direct_gps === 'false') {
    Swal.fire({
      icon: 'warning',
      title: 'ไม่อนุญาตให้ลงเวลาด้วย GPS โดยตรง',
      text: 'ระบบตั้งค่าให้พนักงานต้องสแกน QR Code ประจำสาขาเท่านั้น กรุณาสแกน QR Code เพื่อบันทึกเวลา'
    });
    return;
  }

  openFullscreenCamera(type, null);
}

// Legacy helper for direct GPS dialog
function handleDirectGpsClock() {
  if (appSettings && appSettings.allow_direct_gps === 'false') {
    Swal.fire({
      icon: 'warning',
      title: 'ไม่อนุญาตให้ลงเวลาด้วย GPS โดยตรง',
      text: 'ระบบเปิดให้ลงเวลาผ่านการสแกน QR Code ประจำสาขาเท่านั้น กรุณาสแกน QR Code เพื่อบันทึกเวลา'
    });
    return;
  }

  Swal.fire({
    title: 'เลือกการลงเวลาด้วย GPS',
    text: 'กรุณาเลือกบันทึกเวลาเข้างาน หรือ ออกงาน',
    showCancelButton: true,
    showDenyButton: true,
    confirmButtonText: 'บันทึกเข้างาน (IN)',
    denyButtonText: 'บันทึกออกงาน (OUT)',
    cancelButtonText: 'ยกเลิก',
    confirmButtonColor: '#059669',
    denyButtonColor: '#dc2626'
  }).then((result) => {
    if (result.isConfirmed) {
      startDirectGpsClock('IN');
    } else if (result.isDenied) {
      startDirectGpsClock('OUT');
    }
  });
}


// ==========================================
// REVERSE GEOCODING (Added for Location Name)
// ==========================================
async function fetchLocationName(lat, lng) {
  try {
    const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=th`);
    if (res.ok) {
      const data = await res.json();
      const loc = [];
      if (data.locality) loc.push(data.locality);
      if (data.city && data.city !== data.locality) loc.push(data.city);
      if (data.principalSubdivision) loc.push(data.principalSubdivision);
      if (loc.length > 0) return loc.join(' ');
    }
  } catch (e) {
    console.error('Reverse Geocode Error:', e);
  }
  return null;
}

