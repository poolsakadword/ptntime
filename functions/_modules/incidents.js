/**
 * Incident & Damage Deductions Module for PTN Time
 * บริษัท พีทีเอ็น ฟาร์มาเซ็นเตอร์ จำกัด
 */
import { normalizeDateToIso } from './db.js';
import { isUserSuperAdmin, userHasPermission } from './security.js';

export const incidentHandlers = {
  submitIncidentReport: async (db, params, context) => {
    const { settings, today, curTimeStr, dayOfWeekNumber, bangkokTime, nowUtc } = context;
    const callerUser = params.username || 'Supervisor';

    const incidentDate = normalizeDateToIso(params.incidentDate) || today;
    const branchId = params.branchId || params.branch_id || 'B01';
    const category = params.category || 'OTHER';
    const title = String(params.title || '').trim();
    const description = String(params.description || '').trim();
    const evidencePhotoUrl = params.evidencePhotoUrl || params.photoUrl || '';
    const totalAmount = Math.max(0, Number(params.totalIncidentAmount !== undefined ? params.totalIncidentAmount : (params.amount || 0)));

    let involvedEmpIds = Array.isArray(params.involvedEmpIds) ? params.involvedEmpIds.filter(Boolean) : [];
    if (involvedEmpIds.length === 0 && params.empId) {
      involvedEmpIds = [String(params.empId).trim()];
    }
    if (involvedEmpIds.length === 0) {
      return { success: false, message: 'กรุณาเลือกพนักงานผู้รับผิดชอบอย่างน้อย 1 ท่าน' };
    }
    if (totalAmount <= 0) {
      return { success: false, message: 'กรุณาระบุจำนวนเงินความเสียหาย' };
    }
    if (!title) {
      return { success: false, message: 'กรุณาระบุหัวข้อหรือสาเหตุของเหตุการณ์' };
    }

    const splitCount = involvedEmpIds.length;
    const splitAmount = Math.round((totalAmount / splitCount) * 100) / 100;

    // Generate incident_code (e.g. INC-202611-001)
    const ym = incidentDate.replace(/-/g, '').substring(0, 6);
    const countRow = await db.prepare('SELECT COUNT(*) as c FROM incident_deductions WHERE incident_date LIKE ?').bind(incidentDate.substring(0, 7) + '%').first().catch(() => ({ c: 0 }));
    const nextNum = (countRow?.c || 0) + 1;
    const code = `INC-${ym}-${String(nextNum).padStart(3, '0')}`;

    const insertRes = await db.prepare(`
      INSERT INTO incident_deductions
      (incident_code, incident_date, branch_id, category, title, description, evidence_photo_url, total_incident_amount, company_absorbed_amount, net_employee_amount, split_count, status, reporter_username)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 'PENDING', ?)
    `).bind(
      code, incidentDate, branchId, category, title, description, evidencePhotoUrl || '',
      totalAmount, totalAmount, splitCount, callerUser
    ).run();
    const savedIncidentId = insertRes.meta?.last_row_id || insertRes.lastRowId;

    // Create tentative pending schedule for current active month
    const months = ['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
    const d = new Date(bangkokTime);
    const defaultPeriod = months[d.getMonth()] + ' ' + (d.getFullYear() + 543);

    for (const empId of involvedEmpIds) {
      await db.prepare(`
        INSERT INTO incident_deduction_schedules
        (incident_id, emp_id, target_period, installment_no, total_installments, amount, status)
        VALUES (?, ?, ?, 1, 1, ?, 'PENDING')
      `).bind(savedIncidentId, empId, defaultPeriod, splitAmount).run();
    }

    return {
      success: true,
      incidentCode: code,
      incidentId: savedIncidentId,
      message: `บันทึกรายงานความเสียหาย [${code}] เรียบร้อยแล้ว (ส่งเรื่องไปยัง HR เพื่อตรวจสอบและอนุมัติ)`
    };
  },

  getBranchIncidents: async (db, params, context) => {
    const { settings, today, curTimeStr, dayOfWeekNumber, bangkokTime, nowUtc } = context;
    const branchId = params.branchId || params.branch_id || 'B01';

    let sql = `
      SELECT i.*, b.branch_name
      FROM incident_deductions i
      LEFT JOIN branches b ON i.branch_id = b.branch_id
      WHERE 1=1
    `;
    const binds = [];
    if (branchId && branchId !== 'ALL') {
      sql += ' AND i.branch_id = ?';
      binds.push(branchId);
    }
    sql += ' ORDER BY i.id DESC LIMIT 50';

    const incidentsRes = await db.prepare(sql).bind(...binds).all().catch(() => ({ results: [] }));
    const incidents = incidentsRes.results || [];

    const schedulesRes = await db.prepare(`
      SELECT s.*, e.full_name, e.nickname
      FROM incident_deduction_schedules s
      LEFT JOIN employees e ON s.emp_id = e.emp_id
      ORDER BY s.incident_id DESC
    `).all().catch(() => ({ results: [] }));

    const schedMap = {};
    for (const s of (schedulesRes.results || [])) {
      if (!schedMap[s.incident_id]) schedMap[s.incident_id] = [];
      schedMap[s.incident_id].push(s);
    }

    const items = incidents.map(inc => {
      const incScheds = schedMap[inc.id] || [];
      const empSet = new Set(incScheds.map(s => s.emp_id));
      const empNames = Array.from(empSet).map(empId => {
        const item = incScheds.find(s => s.emp_id === empId);
        return item ? `[${empId}] ${item.full_name}${item.nickname ? ' (' + item.nickname + ')' : ''}` : empId;
      });

      return {
        ...inc,
        schedules: incScheds,
        involvedEmpCount: empSet.size || inc.split_count || 1,
        involvedEmployeesList: empNames,
        involvedEmployeesText: empNames.join(', ')
      };
    });

    return {
      success: true,
      incidents: items
    };
  },

  getEmployeeIncidentBreakdown: async (db, params, context) => {
    const empId = params.empId ? String(params.empId).trim() : '';
    const period = params.period ? String(params.period).trim() : '';
    const group = String(params.group || 'ALL').toUpperCase();
    if (!empId) return { success: false, message: 'ระบุ empId' };

    let sql = `
      SELECT s.*, i.incident_code, i.incident_date, i.branch_id, i.category, i.title, i.description, i.evidence_photo_url, b.branch_name
      FROM incident_deduction_schedules s
      JOIN incident_deductions i ON s.incident_id = i.id
      LEFT JOIN branches b ON i.branch_id = b.branch_id
      WHERE s.emp_id = ? AND s.status = 'SCHEDULED' AND i.status = 'APPROVED'
    `;
    const binds = [empId];
    if (period) {
      sql += ' AND s.target_period = ?';
      binds.push(period);
    }
    if (group === 'ADVANCE') {
      sql += " AND UPPER(i.category) = 'SALARY_ADVANCE'";
    } else if (group === 'OTHER') {
      sql += " AND UPPER(i.category) != 'SALARY_ADVANCE'";
    }
    sql += ' ORDER BY i.incident_date ASC';

    const rows = await db.prepare(sql).bind(...binds).all().catch(() => ({ results: [] }));
    const items = rows.results || [];
    const totalAmount = items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    return {
      success: true,
      empId,
      period,
      totalAmount,
      items
    };
  },

  getMyActiveIncidentDeductions: async (db, params) => {
    const empId = params.empId ? String(params.empId).trim() : '';
    if (!empId) return { success: false, message: 'ระบุ empId' };

    const closedRows = (await db.prepare("SELECT key, value FROM settings WHERE key LIKE 'Period_Status_%'").all().catch(() => ({ results: [] }))).results || [];
    const closedPeriodSet = new Set(
      closedRows.filter(r => String(r.value || '').startsWith('CLOSED')).map(r => String(r.key).slice('Period_Status_'.length))
    );

    const rowsRes = await db.prepare(`
      SELECT s.id AS sched_id, s.incident_id, s.target_period, s.installment_no, s.total_installments,
             s.amount, s.status AS sched_status,
             i.incident_code, i.incident_date, i.branch_id, i.category, i.title, i.description, i.evidence_photo_url,
             b.branch_name
      FROM incident_deduction_schedules s
      JOIN incident_deductions i ON s.incident_id = i.id
      LEFT JOIN branches b ON i.branch_id = b.branch_id
      WHERE s.emp_id = ? AND i.status = 'APPROVED' AND s.status != 'CANCELLED'
      ORDER BY i.incident_date DESC, i.id DESC, s.installment_no ASC
    `).bind(empId).all().catch(() => ({ results: [] }));

    const rows = rowsRes.results || [];
    const groupMap = new Map();

    for (const r of rows) {
      const incId = r.incident_id;
      if (!groupMap.has(incId)) {
        groupMap.set(incId, {
          incident_id: incId,
          incident_code: r.incident_code || '#' + incId,
          incident_date: r.incident_date || '',
          branch_name: r.branch_name || r.branch_id || '',
          category: r.category || 'OTHER',
          title: r.title || '',
          description: r.description || '',
          evidence_photo_url: r.evidence_photo_url || '',
          empTotalAmount: 0,
          empDeductedAmount: 0,
          empRemainingAmount: 0,
          totalInstallments: Number(r.total_installments) || 1,
          deductedInstallments: 0,
          schedules: []
        });
      }

      const grp = groupMap.get(incId);
      const amt = Number(r.amount) || 0;
      const isDeducted = r.sched_status === 'DEDUCTED' || (r.sched_status === 'SCHEDULED' && closedPeriodSet.has(r.target_period));

      grp.empTotalAmount += amt;
      if (isDeducted) {
        grp.empDeductedAmount += amt;
        grp.deductedInstallments++;
      } else {
        grp.empRemainingAmount += amt;
      }

      grp.schedules.push({
        target_period: r.target_period || '',
        installment_no: Number(r.installment_no) || 1,
        total_installments: Number(r.total_installments) || 1,
        amount: Math.round(amt * 100) / 100,
        is_deducted: isDeducted
      });
    }

    const activeItems = [];
    let totalRemainingAmount = 0;

    for (const grp of groupMap.values()) {
      grp.empTotalAmount = Math.round(grp.empTotalAmount * 100) / 100;
      grp.empDeductedAmount = Math.round(grp.empDeductedAmount * 100) / 100;
      grp.empRemainingAmount = Math.round(grp.empRemainingAmount * 100) / 100;
      grp.totalInstallments = Math.max(grp.totalInstallments, grp.schedules.length);

      const allDeducted = grp.schedules.length === 0 || grp.schedules.every(s => s.is_deducted) || grp.empRemainingAmount <= 0;
      if (!allDeducted) {
        totalRemainingAmount += grp.empRemainingAmount;
        activeItems.push(grp);
      }
    }

    return {
      success: true,
      empId,
      activeCount: activeItems.length,
      totalRemainingAmount: Math.round(totalRemainingAmount * 100) / 100,
      items: activeItems
    };
  }
};
