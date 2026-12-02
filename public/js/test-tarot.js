/**
 * Standalone Tarot & Test Sandbox Controller for /test
 * Mirrors master.ptntime.pages.dev Tarot features on https://ptntime.pages.dev/test
 */
(function initTestSandboxTarot() {
  if (typeof window.MAJOR_ARCANA_TAROT === 'undefined') {
    window.MAJOR_ARCANA_TAROT = [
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
  }

  function getBkkDate() {
    return new Date(Date.now() + 7 * 3600 * 1000).toISOString().substring(0, 10);
  }

  function getTarotChoiceKey(empId) {
    return `ptn_daily_tarot_choice_${empId || 'TEST_USER'}_${getBkkDate()}`;
  }

  function getSavedChoice(empId) {
    const raw = localStorage.getItem(getTarotChoiceKey(empId));
    if (raw === '0' || raw === '1' || raw === '2') return Number(raw);
    return null;
  }

  function hasClockedIn() {
    return Boolean(window.currentTodayLog && window.currentTodayLog.clock_in && window.currentTodayLog.clock_in !== '-');
  }

  function computeReading(empId, cardIdx) {
    const dateStr = getBkkDate();
    const emp = (typeof currentEmployee !== 'undefined' && currentEmployee) ? currentEmployee : null;
    const birthStr = String((emp && (emp.birthDate || emp.birth_date)) || '').trim().substring(0, 10);
    const thaiWeekdays = ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์'];
    const todayDt = new Date(dateStr + 'T00:00:00+07:00');
    const todayDayLabel = !Number.isNaN(todayDt.getTime()) ? (thaiWeekdays[todayDt.getDay()] || '') : '';

    let birthDayLabel = '';
    let isBirthdayToday = false;
    if (/^\d{4}-\d{2}-\d{2}$/.test(birthStr)) {
      const bDt = new Date(birthStr + 'T00:00:00+07:00');
      if (!Number.isNaN(bDt.getTime())) {
        birthDayLabel = thaiWeekdays[bDt.getDay()] || '';
        if (birthStr.substring(5, 10) === dateStr.substring(5, 10)) isBirthdayToday = true;
      }
    }

    const chosenIdx = (cardIdx === 0 || cardIdx === 1 || cardIdx === 2) ? cardIdx : 0;
    const seedStr = `${String(empId || 'TEST_USER').toUpperCase()}|${birthStr}|${dateStr}|CARD:${chosenIdx}|PTN_TAROT`;
    let hash = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      hash ^= seedStr.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const positiveHash = hash >>> 0;
    const luckyNum = String(positiveHash % 1000).padStart(3, '0');
    const card = window.MAJOR_ARCANA_TAROT[(positiveHash >>> 4) % window.MAJOR_ARCANA_TAROT.length];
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

  let spinTimer = null;

  function renderDetails(reading) {
    const c = reading.card;
    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setTxt('tarotCardNumeral', c.numeral);
    setTxt('tarotCardIcon', c.icon);
    setTxt('tarotCardEnTitle', c.en);
    setTxt('tarotCardThTitle', c.th);
    setTxt('tarotCardKeyword', c.keyword);
    setTxt('fortuneMessageText', c.msg);
    setTxt('fortuneTipText', reading.tipFull);
    const bday = document.getElementById('tarotBirthdayBanner');
    if (bday) bday.classList.toggle('hidden', !reading.isBirthdayToday);
  }

  window.syncDailyFortuneEntryCard = function syncDailyFortuneEntryCard() {
    const card = document.getElementById('dailyFortuneEntryCard');
    if (!card) return;
    if (typeof appSettings !== 'undefined' && appSettings.enable_daily_fortune === 'false') {
      card.classList.add('hidden');
      return;
    }
    card.classList.remove('hidden');

    const empId = (typeof currentEmployee !== 'undefined' && currentEmployee && currentEmployee.empId) || '';
    const subEl = document.getElementById('dailyFortuneEntrySub');
    const badgeEl = document.getElementById('dailyFortuneEntryBadge');
    if (!empId) {
      card.className = 'cursor-pointer px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 shadow-xs transition';
      if (subEl) { subEl.className = 'text-[11px] text-slate-600 font-medium truncate'; subEl.textContent = 'เลือกรหัสพนักงานและสแกนเข้างาน เพื่อปลดล็อก!'; }
      if (badgeEl) { badgeEl.className = 'px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-slate-200 text-slate-700 flex-shrink-0'; badgeEl.textContent = '🔒 รอเข้างาน'; }
      return;
    }

    if (!hasClockedIn()) {
      card.className = 'cursor-pointer px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 shadow-xs hover:bg-slate-100 transition';
      if (subEl) { subEl.className = 'text-[11px] text-slate-600 font-medium truncate'; subEl.textContent = 'สแกนเข้างานวันนี้ก่อน เพื่อเปิดไพ่ทาโร่ & เลขมงคล 3 ตัว!'; }
      if (badgeEl) { badgeEl.className = 'px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-slate-200 text-slate-700 flex-shrink-0'; badgeEl.textContent = '🔒 รอเข้างาน'; }
      return;
    }

    card.className = 'cursor-pointer px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-violet-50 via-fuchsia-50 to-amber-50 border border-violet-200/80 flex items-center justify-between gap-2 shadow-xs hover:shadow-md active:scale-[0.99] transition';
    if (subEl) subEl.className = 'text-[11px] text-violet-700 font-medium truncate';
    if (badgeEl) badgeEl.className = 'px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-xs flex-shrink-0';

    const pickedIdx = getSavedChoice(empId);
    if (pickedIdx !== null) {
      const reading = computeReading(empId, pickedIdx);
      if (subEl) subEl.textContent = `ไพ่: ${reading.card.th} (${reading.card.en}) • เลข ${reading.luckyNum}`;
      if (badgeEl) badgeEl.textContent = `🔢 ${reading.luckyNum}`;
    } else {
      if (subEl) subEl.textContent = 'ปลดล็อกแล้ว! แตะเลือกไพ่ทาโร่ 1 ใน 3 ใบวันนี้';
      if (badgeEl) badgeEl.textContent = '🃏 เปิดไพ่';
    }
  };

  window.openDailyFortuneModal = function openDailyFortuneModal(forceDemo = false) {
    const emp = (typeof currentEmployee !== 'undefined' && currentEmployee) ? currentEmployee : null;
    const empId = (emp && emp.empId) || (forceDemo ? 'TEST_DEMO' : '');
    if (!empId) {
      if (typeof openEmployeePickerModal === 'function') openEmployeePickerModal();
      return;
    }
    if (!forceDemo && !hasClockedIn()) {
      Swal.fire({
        icon: 'info',
        title: 'สแกนเข้างานวันนี้ก่อนนะ! 🌅',
        text: 'กรุณาสแกนเข้างานก่อน เพื่อปลดล็อกเปิดไพ่ทาโร่ & เลขมงคล 3 ตัวประจำวัน ✨',
        timer: 2600,
        showConfirmButton: false
      });
      return;
    }

    window._activeTarotEmpId = empId;
    const modal = document.getElementById('modalDailyFortune');
    if (!modal) return;

    const empLabel = document.getElementById('fortuneModalEmpLabel');
    if (empLabel) {
      if (emp && emp.empId) {
        const nick = emp.nickname ? ` (${emp.nickname})` : '';
        empLabel.textContent = `[${emp.empId}] ${emp.fullName || ''}${nick}`;
      } else {
        empLabel.textContent = 'โหมดทดสอบเปิดไพ่ทาโร่ (Demo Preview)';
      }
    }

    const pickStage = document.getElementById('tarotPickStage');
    const revealStage = document.getElementById('tarotRevealStage');
    const resBox = document.getElementById('fortuneResultBox');
    const btnDone = document.getElementById('btnCloseDailyFortuneDone');
    const d0 = document.getElementById('fortuneDigit0');
    const d1 = document.getElementById('fortuneDigit1');
    const d2 = document.getElementById('fortuneDigit2');

    const pickedIdx = getSavedChoice(empId);
    if (pickedIdx !== null) {
      const reading = computeReading(empId, pickedIdx);
      renderDetails(reading);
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
  };

  window.closeDailyFortuneModal = function closeDailyFortuneModal() {
    if (spinTimer) { clearInterval(spinTimer); spinTimer = null; }
    document.getElementById('modalDailyFortune')?.classList.add('hidden');
  };

  window.selectDailyTarotCard = function selectDailyTarotCard(cardIdx) {
    const empId = window._activeTarotEmpId || (typeof currentEmployee !== 'undefined' && currentEmployee && currentEmployee.empId) || 'TEST_DEMO';
    if (spinTimer || getSavedChoice(empId) !== null) return;

    const reading = computeReading(empId, cardIdx);
    try { localStorage.setItem(getTarotChoiceKey(empId), String(cardIdx)); } catch (e) {}
    renderDetails(reading);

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
    spinTimer = setInterval(() => {
      ticks++;
      if (ticks < 10 && d0) d0.textContent = String(Math.floor(Math.random() * 10));
      else if (d0) d0.textContent = reading.luckyNum[0];
      if (ticks < 15 && d1) d1.textContent = String(Math.floor(Math.random() * 10));
      else if (d1) d1.textContent = reading.luckyNum[1];
      if (ticks < 20 && d2) d2.textContent = String(Math.floor(Math.random() * 10));
      else if (d2) d2.textContent = reading.luckyNum[2];

      if (ticks >= 20) {
        clearInterval(spinTimer);
        spinTimer = null;
        resBox?.classList.remove('hidden');
        btnDone?.classList.remove('hidden');
        window.syncDailyFortuneEntryCard();
      }
    }, 50);
  };

  window.openTarotDemoPreview = function openTarotDemoPreview() {
    window.openDailyFortuneModal(true);
  };

  window.resetDailyTarotDemo = function resetDailyTarotDemo() {
    const empId = (typeof currentEmployee !== 'undefined' && currentEmployee && currentEmployee.empId) || 'TEST_DEMO';
    localStorage.removeItem(getTarotChoiceKey(empId));
    localStorage.removeItem(getTarotChoiceKey('TEST_DEMO'));
    window.syncDailyFortuneEntryCard();
    if (typeof Swal !== 'undefined') {
      Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'รีเซ็ตไพ่ทดสอบของวันนี้แล้ว 🃏', timer: 1600, showConfirmButton: false });
    }
  };

  // Wrap main branch loadTodayStatus & applyFeatureToggles cleanly when running on /test
  const origLoadTodayStatus = window.loadTodayStatus;
  if (typeof origLoadTodayStatus === 'function') {
    window.loadTodayStatus = async function wrappedLoadTodayStatus() {
      const res = await origLoadTodayStatus.apply(this, arguments);
      window.syncDailyFortuneEntryCard();
      return res;
    };
  }
  const origApplyFeatureToggles = window.applyFeatureToggles;
  if (typeof origApplyFeatureToggles === 'function') {
    window.applyFeatureToggles = function wrappedApplyFeatureToggles() {
      const res = origApplyFeatureToggles.apply(this, arguments);
      window.syncDailyFortuneEntryCard();
      return res;
    };
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.syncDailyFortuneEntryCard();
  });
})();
