// lunar_lucnham_core.js
// Core Âm lịch + Can Chi cổ pháp Lục Nhâm, liên kết trực tiếp tietkhi_core.js
// Đồng bộ quy ước nền từ ln_01.docx (trang 1-18)

(function (global) {
  "use strict";

  const CAN = ["Giáp","Ất","Bính","Đinh","Mậu","Kỷ","Canh","Tân","Nhâm","Quý"];
  const CHI = ["Tý","Sửu","Dần","Mão","Thìn","Tỵ","Ngọ","Mùi","Thân","Dậu","Tuất","Hợi"];

  const GIO_FRAMES = [
    { chi: "Tý",   range: "23:00–00:59", sampleHour: 23, sampleMin: 30 },
    { chi: "Sửu",  range: "01:00–02:59", sampleHour: 1,  sampleMin: 30 },
    { chi: "Dần",  range: "03:00–04:59", sampleHour: 3,  sampleMin: 30 },
    { chi: "Mão",  range: "05:00–06:59", sampleHour: 5,  sampleMin: 30 },
    { chi: "Thìn", range: "07:00–08:59", sampleHour: 7,  sampleMin: 30 },
    { chi: "Tỵ",   range: "09:00–10:59", sampleHour: 9,  sampleMin: 30 },
    { chi: "Ngọ",  range: "11:00–12:59", sampleHour: 11, sampleMin: 30 },
    { chi: "Mùi",  range: "13:00–14:59", sampleHour: 13, sampleMin: 30 },
    { chi: "Thân", range: "15:00–16:59", sampleHour: 15, sampleMin: 30 },
    { chi: "Dậu",  range: "17:00–18:59", sampleHour: 17, sampleMin: 30 },
    { chi: "Tuất", range: "19:00–20:59", sampleHour: 19, sampleMin: 30 },
    { chi: "Hợi",  range: "21:00–22:59", sampleHour: 21, sampleMin: 30 }
  ];

  // ln_01.docx - trang 3
  const TIET_KHI_NGUYET_TUONG = Object.freeze({
    "Đại Hàn": "Tý",
    "Đông Chí": "Sửu",
    "Tiểu Tuyết": "Dần",
    "Sương Giáng": "Mão",
    "Thu Phân": "Thìn",
    "Xử Thử": "Tỵ",
    "Đại Thử": "Ngọ",
    "Hạ Chí": "Mùi",
    "Tiểu Mãn": "Thân",
    "Cốc Vũ": "Dậu",
    "Xuân Phân": "Tuất",
    "Vũ Thủy": "Hợi"
  });

  // ln_01.docx - trang 16 (Thập can ký cung)
  const KY_CUNG_MAP = Object.freeze({
    "Giáp": "Dần", "Ất": "Thìn", "Bính": "Tỵ", "Đinh": "Mùi",
    "Mậu": "Tỵ", "Kỷ": "Mùi", "Canh": "Thân", "Tân": "Tuất",
    "Nhâm": "Hợi", "Quý": "Sửu"
  });

  const matrixStore = Object.create(null);
  const hooks = Object.create(null);

  function onHook(name, fn) {
    if (typeof fn !== "function") return () => {};
    if (!hooks[name]) hooks[name] = new Set();
    hooks[name].add(fn);
    return () => hooks[name].delete(fn);
  }

  function runHooks(name, payload) {
    const set = hooks[name];
    if (!set) return;
    set.forEach((fn) => {
      try { fn(payload); } catch (err) { console.error(`[lunar_lucnham_core] hook ${name}:`, err); }
    });
  }

  function registerMatrices(byNguyetTuong) {
    if (!byNguyetTuong || typeof byNguyetTuong !== "object") return;
    Object.keys(byNguyetTuong).forEach((nt) => {
      matrixStore[nt] = byNguyetTuong[nt];
    });
    runHooks("matrices:updated", Object.keys(matrixStore));
  }

  function lookupThienBan({ nguyetTuong, gioChi, diaBan }) {
    const table = matrixStore[nguyetTuong];
    if (table && table.rows && Array.isArray(table.rows[diaBan])) {
      const cols = Array.isArray(table.columnsGio) ? table.columnsGio : CHI;
      const idx = cols.indexOf(gioChi);
      if (idx !== -1) return table.rows[diaBan][idx];
    }
    const ntIdx = CHI.indexOf(nguyetTuong);
    const gioIdx = CHI.indexOf(gioChi);
    const diaIdx = CHI.indexOf(diaBan);
    if ([ntIdx, gioIdx, diaIdx].includes(-1)) return null;
    const offset = (ntIdx - gioIdx + 12) % 12;
    return CHI[(diaIdx + offset) % 12];
  }

  function toJulianDay(year, month, day) {
    const a = Math.floor((14 - month) / 12);
    const y = year + 4800 - a;
    const m = month + 12 * a - 3;
    return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  }

  function getCanChiDayByJDN(jdn) {
    const canIdx = (jdn + 9) % 10;
    const chiIdx = (jdn + 1) % 12;
    return { can: CAN[canIdx], chi: CHI[chiIdx], text: `${CAN[canIdx]} ${CHI[chiIdx]}`, canIdx, chiIdx };
  }

  function getGioCanChi(dayCanText, chi) {
    const dayCan = (dayCanText || "").split(" ")[0];
    const dayCanIdx = CAN.indexOf(dayCan);
    const chiIdx = CHI.indexOf(chi);
    if (dayCanIdx === -1 || chiIdx === -1) return null;
    const tyStem = (2 * (dayCanIdx % 5)) % 10;
    const canIdx = (tyStem + chiIdx) % 10;
    return `${CAN[canIdx]} ${chi}`;
  }

  function getLunarInfo(year, month, day) {
    if (global._calendar && global._calendar.SolarDate) {
      try {
        const sd = new global._calendar.SolarDate({ day, month, year });
        const ld = sd.toLunarDate();
        ld.init();
        return {
          day: ld.day,
          month: ld.month,
          leap: !!ld.leap,
          label: `${ld.day}/${ld.month}${ld.leap ? "N" : ""}`,
          canChiDay: ld.getDayName(),
          canChiMonth: ld.getMonthName(),
          canChiYear: ld.getYearName()
        };
      } catch (_) {}
    }

    const jdn = toJulianDay(year, month, day);
    const ccDay = getCanChiDayByJDN(jdn);
    const approxLunarDay = ((jdn + 18) % 30) + 1;
    const approxLunarMonth = ((month + 10) % 12) + 1;
    return {
      day: approxLunarDay,
      month: approxLunarMonth,
      leap: false,
      label: `${approxLunarDay}/${approxLunarMonth}~`,
      canChiDay: ccDay.text,
      canChiMonth: "—",
      canChiYear: `${CAN[((year - 4) % 10 + 10) % 10]} ${CHI[((year - 4) % 12 + 12) % 12]}`
    };
  }

  function resolveContext(year, month, day, chi, opts = {}) {
    const splitTy23 = !!opts.splitTy23;
    const frame = GIO_FRAMES.find(g => g.chi === chi) || GIO_FRAMES[6];

    const baseJdn = toJulianDay(year, month, day);
    const effectiveJdn = (splitTy23 && chi === "Tý") ? baseJdn + 1 : baseJdn;
    const effectiveDate = new Date(Date.UTC(year, month - 1, day + ((splitTy23 && chi === "Tý") ? 1 : 0), 12, 0, 0));

    const lunarBase = getLunarInfo(year, month, day);
    const lunarEff = (effectiveJdn === baseJdn)
      ? lunarBase
      : getLunarInfo(
          effectiveDate.getUTCFullYear(),
          effectiveDate.getUTCMonth() + 1,
          effectiveDate.getUTCDate()
        );

    const canChiNgay = lunarEff.canChiDay || getCanChiDayByJDN(effectiveJdn).text;
    const dayCan = canChiNgay.split(" ")[0] || null;
    const dayChi = canChiNgay.split(" ")[1] || null;
    const canChiGio = getGioCanChi(canChiNgay, frame.chi);

    const probeInstant = new Date(Date.UTC(year, month - 1, day, frame.sampleHour - 7, frame.sampleMin, 0));
    const tk = (typeof global.getLucNhamTietKhiAt === "function")
      ? global.getLucNhamTietKhiAt(probeInstant)
      : null;

    const ntObj = tk ? tk.nguyetTuong : null;
    const ntChi = (typeof ntObj === "string") ? ntObj : (ntObj && ntObj.chi) || null;
    const kyCung = dayCan ? (KY_CUNG_MAP[dayCan] || null) : null;

    const ctx = {
      duong: { day, month, year, weekday: new Date(year, month - 1, day).getDay() },
      am: lunarBase,
      lucNham: {
        gio: { chi: frame.chi, range: frame.range, canChi: canChiGio, splitTy23 },
        dayCan,
        dayChi,
        ngayCanChi: canChiNgay,
        kyCung,
        thangCanChi: tk ? tk.thangCanChi : lunarEff.canChiMonth,
        namCanChi: tk ? tk.namCanChi : lunarEff.canChiYear,
        tietHienHanh: tk ? tk.tietHienHanh : null,
        loaiHienHanh: tk ? tk.loaiHienHanh : null,
        tietMoThang: tk ? tk.tietMoThang : null,
        khiChuTuong: tk ? tk.khiChuTuong : null,
        nguyetTuong: ntObj,
        nguyetTuongChi: ntChi,
        nextTietKhi: tk ? tk.next : null
      },
      transitions: (typeof global.getTietTransitionOnDayCore === "function")
        ? global.getTietTransitionOnDayCore(year, month, day)
        : [],
      modules: Object.create(null)
    };

    runHooks("context:resolved", ctx);
    return ctx;
  }

  global.LunarLucNhamCore = {
    CAN,
    CHI,
    GIO_FRAMES,
    TIET_KHI_NGUYET_TUONG,
    KY_CUNG_MAP,
    getLunarInfo,
    getGioCanChi,
    registerMatrices,
    lookupThienBan,
    onHook,
    resolveContext
  };
})(window);
