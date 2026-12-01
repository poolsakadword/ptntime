/**
 * Daily AI Fortune Generator (Gemini 3.6 Flash)
 * บริษัท พีทีเอ็น ฟาร์มาเซ็นเตอร์ จำกัด
 */
export const aiFortuneHandlers = {
  getDailyAiFortune: async (db, params) => {
    const empId = String(params.empId || '').trim();
    const nickname = String(params.nickname || '').trim();
    const fullName = String(params.fullName || '').trim();
    const department = String(params.department || '').trim();
    const birthDayLabel = String(params.birthDayLabel || '').trim();
    const isBirthdayToday = Boolean(params.isBirthdayToday);
    const luckyNum = String(params.luckyNum || '000').trim();
    const dateStr = String(params.dateStr || '').trim();

    const row = await db.prepare(`SELECT value FROM settings WHERE key = 'GeminiApiKey'`).first().catch(() => null);
    const geminiKey = String(row?.value || '').trim();
    if (!geminiKey) {
      return { success: false, reason: 'NO_API_KEY' };
    }

    const displayName = nickname || fullName || empId || 'เพื่อนร่วมงาน';
    const prompt = `
คุณคือนักพยากรณ์พลังบวกประจำแอปลงเวลาทำงาน PTN Time ของบริษัท พีทีเอ็น ฟาร์มาเซ็นเตอร์ จำกัด
ช่วยแต่งคำทำนายประจำวันสั้นๆ อบอุ่น สดใส และให้กำลังใจในการทำงาน 100% (ห้ามมีคำทำนายแง่ลบ)

ข้อมูลพนักงาน:
- ชื่อเล่น/ชื่อ: ${displayName}
- แผนก: ${department || 'พนักงาน'}
- เกิดวัน: ${birthDayLabel || 'ไม่ระบุ'}
- วันนี้วันเกิดพนักงานหรือไม่: ${isBirthdayToday ? 'ใช่! วันนี้วันเกิดของพนักงานพอดี' : 'ไม่ใช่'}
- วันที่ทำนาย: ${dateStr}
- เลขมงคล 3 ตัวประจำวัน: ${luckyNum}

ตอบกลับเป็น JSON เท่านั้น ตามโครงสร้างนี้:
{
  "vibe": "หัวข้อสั้นๆ พร้อมอิโมจิ 1 อัน เช่น 🌟 ดวงงานรุ่งพุ่งแรง",
  "msg": "คำทำนายเชิงบวก 1-2 ประโยคที่อ่านแล้วมีกำลังใจ (ภาษาไทยสุภาพ เป็นกันเอง)",
  "tip": "เคล็ดลับน่ารักๆ ประจำวัน 1 ประโยคสั้นๆ"
}
    `.trim();

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      const gRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.65,
              maxOutputTokens: 512
            }
          })
        }
      );
      clearTimeout(timer);
      const gData = await gRes.json();
      if (gData?.error) {
        return { success: false, reason: gData.error.message || 'API_ERROR' };
      }
      const rawText = gData?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) return { success: false, reason: 'EMPTY_RESPONSE', raw: rawText.substring(0, 120) };
      const parsed = JSON.parse(jsonMatch[0]);
      if (!parsed.vibe || !parsed.msg) return { success: false, reason: 'INVALID_JSON' };
      return {
        success: true,
        source: 'gemini',
        fortune: {
          vibe: String(parsed.vibe).trim(),
          msg: String(parsed.msg).trim(),
          tip: String(parsed.tip || '').trim()
        }
      };
    } catch (e) {
      return { success: false, reason: e.message || 'GEMINI_ERROR' };
    }
  }
};
