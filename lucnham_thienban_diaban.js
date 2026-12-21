// // ln01_thienban_tukhoa.js
// Dữ liệu nền & logic khởi đầu từ ln_01.docx (trang 1-18):
// - Bảng 24 tiết khí -> Nguyệt Tướng (trang 3)
// - Ma trận Thiên bàn theo Địa bàn & Giờ (trang 4-15)
// - Thập can ký cung & Khởi Tứ Khóa (trang 16-18)

(function (global) {
  "use strict";

  const CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

  const KY_CUNG_MAP = Object.freeze({
    "Giáp": "Dần", "Ất": "Thìn", "Bính": "Tỵ", "Đinh": "Mùi",
    "Mậu": "Tỵ", "Kỷ": "Mùi", "Canh": "Thân", "Tân": "Tuất",
    "Nhâm": "Hợi", "Quý": "Sửu"
  });

  // Sinh ma trận chuẩn 12x12 theo quy tắc "Nguyệt tướng đặt lên giờ chi, đi thuận"
  // (khớp cấu trúc ma trận trang 4-15 của ln_01.docx)
  function buildMatrixForNguyetTuong(nguyetTuong) {
    const ntIdx = CHI.indexOf(nguyetTuong);
    if (ntIdx === -1) return null;

    const rows = {};
    CHI.forEach((dia, diaIdx) => {
      rows[dia] = CHI.map((_, gioIdx) => {
        const offset = (ntIdx - gioIdx + 12) % 12;
        return CHI[(diaIdx + offset) % 12];
      });
    });

    return {
      nguyetTuong,
      columnsGio: CHI.slice(),
      rows
    };
  }

  const NGUYET_TUONG_LIST = [
    "Hợi", // Vũ Thủy
    "Tuất", // Xuân Phân
    "Dậu", // Cốc Vũ
    "Thân", // Tiểu Mãn
    "Mùi", // Hạ Chí
    "Ngọ", // Đại Thử
    "Tỵ", // Xử Thử
    "Thìn", // Thu Phân
    "Mão", // Sương Giáng
    "Dần", // Tiểu Tuyết
    "Sửu", // Đông Chí
    "Tý" // Đại Hàn
  ];

  const MATRICES_BY_NGUYET_TUONG = {};
  NGUYET_TUONG_LIST.forEach((nt) => {
    MATRICES_BY_NGUYET_TUONG[nt] = buildMatrixForNguyetTuong(nt);
  });

  function buildBan(ctx) {
    const ln = (ctx && ctx.lucNham) || {};
    const gioChi = (ln.gio && ln.gio.chi) || "Ngọ";
    const ntChi = ln.nguyetTuongChi || "Ngọ";
    const core = global.LunarLucNhamCore;

    const cung = CHI.map((diaChi) => {
      const thienChi = (core && typeof core.lookupThienBan === "function")
        ? core.lookupThienBan({ nguyetTuong: ntChi, gioChi, diaBan: diaChi })
        : MATRICES_BY_NGUYET_TUONG[ntChi]?.rows?.[diaChi]?.[CHI.indexOf(gioChi)] || null;

      return {
        diaChi,
        thienChi,
        isNguyetTuong: diaChi === ntChi,
        isGio: diaChi === gioChi
      };
    });

    return {
      source: "ln_01.docx (p.1-18)",
      nguyetTuong: ntChi,
      gioChi,
      cung
    };
  }

  function compute(ctx, ban) {
    const ln = (ctx && ctx.lucNham) || {};
    const dayCan = ln.dayCan || (ln.ngayCanChi ? ln.ngayCanChi.split(" ")[0] : null);
    const dayChi = ln.dayChi || (ln.ngayCanChi ? ln.ngayCanChi.split(" ")[1] : null);
    const dia1 = dayCan ? (KY_CUNG_MAP[dayCan] || null) : null;

    const mapThien = {};
    const resolvedBan = ban || buildBan(ctx);
    (resolvedBan.cung || []).forEach((c) => {
      mapThien[c.diaChi] = c.thienChi;
    });

    if (!dayCan || !dayChi || !dia1) {
      return {
        source: "ln_01.docx (p.16-18)",
        ready: false,
        tuKhoa: []
      };
    }

    const thien1 = mapThien[dia1] || null;
    const dia2 = thien1;
    const thien2 = dia2 ? (mapThien[dia2] || null) : null;

    const dia3 = dayChi;
    const thien3 = mapThien[dia3] || null;
    const dia4 = thien3;
    const thien4 = dia4 ? (mapThien[dia4] || null) : null;

    const tuKhoa = [
      { id: 1, tren: thien1, duoi: dayCan, diaBanRef: dia1, renderOrder: ["tren", "duoi"] },
      { id: 2, tren: thien2, duoi: dia2, diaBanRef: dia2, renderOrder: ["tren", "duoi"] },
      { id: 3, tren: thien3, duoi: dayChi, diaBanRef: dia3, renderOrder: ["tren", "duoi"] },
      { id: 4, tren: thien4, duoi: dia4, diaBanRef: dia4, renderOrder: ["tren", "duoi"] }
    ];

    const out = {
      source: "ln_01.docx (p.16-18)",
      ready: true,
      dayCan,
      dayChi,
      kyCung: dia1,
      nguyetTuong: resolvedBan.nguyetTuong,
      gioChi: resolvedBan.gioChi,
      tuKhoa
    };

    if (ctx && ctx.modules) {
      ctx.modules.ln01_thienban_tukhoa = out;
    }
    return out;
  }

  // Tự động ghép nối vào lunar_lucnham_core.js nếu đã nạp
  if (global.LunarLucNhamCore && typeof global.LunarLucNhamCore.registerMatrices === "function") {
    global.LunarLucNhamCore.registerMatrices(MATRICES_BY_NGUYET_TUONG);
  }

  global.Ln01ThienBanTuKhoa = {
    sourceFile: "ln_01.docx",
    KY_CUNG_MAP,
    MATRICES_BY_NGUYET_TUONG,
    buildBan,
    compute,
    build: compute
  };
})(window);

// Dữ liệu nền & logic khởi đầu từ ln_01.docx (trang 1-18):
// - Bảng 24 tiết khí -> Nguyệt Tướng (trang 3)
// - Ma trận Thiên bàn theo Địa bàn & Giờ (trang 4-15)
// - Thập can ký cung & Khởi Tứ Khóa (trang 16-18)

(function (global) {
  "use strict";

  const CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

  const KY_CUNG_MAP = Object.freeze({
    "Giáp": "Dần", "Ất": "Thìn", "Bính": "Tỵ", "Đinh": "Mùi",
    "Mậu": "Tỵ", "Kỷ": "Mùi", "Canh": "Thân", "Tân": "Tuất",
    "Nhâm": "Hợi", "Quý": "Sửu"
  });

  // Sinh ma trận chuẩn 12x12 theo quy tắc "Nguyệt tướng đặt lên giờ chi, đi thuận"
  // (khớp cấu trúc ma trận trang 4-15 của ln_01.docx)
  function buildMatrixForNguyetTuong(nguyetTuong) {
    const ntIdx = CHI.indexOf(nguyetTuong);
    if (ntIdx === -1) return null;

    const rows = {};
    CHI.forEach((dia, diaIdx) => {
      rows[dia] = CHI.map((_, gioIdx) => {
        const offset = (ntIdx - gioIdx + 12) % 12;
        return CHI[(diaIdx + offset) % 12];
      });
    });

    return {
      nguyetTuong,
      columnsGio: CHI.slice(),
      rows
    };
  }

  const NGUYET_TUONG_LIST = [
    "Hợi", // Vũ Thủy
    "Tuất", // Xuân Phân
    "Dậu", // Cốc Vũ
    "Thân", // Tiểu Mãn
    "Mùi", // Hạ Chí
    "Ngọ", // Đại Thử
    "Tỵ", // Xử Thử
    "Thìn", // Thu Phân
    "Mão", // Sương Giáng
    "Dần", // Tiểu Tuyết
    "Sửu", // Đông Chí
    "Tý" // Đại Hàn
  ];

  const MATRICES_BY_NGUYET_TUONG = {};
  NGUYET_TUONG_LIST.forEach((nt) => {
    MATRICES_BY_NGUYET_TUONG[nt] = buildMatrixForNguyetTuong(nt);
  });

  function buildBan(ctx) {
    const ln = (ctx && ctx.lucNham) || {};
    const gioChi = (ln.gio && ln.gio.chi) || "Ngọ";
    const ntChi = ln.nguyetTuongChi || "Ngọ";
    const core = global.LunarLucNhamCore;

    const cung = CHI.map((diaChi) => {
      const thienChi = (core && typeof core.lookupThienBan === "function")
        ? core.lookupThienBan({ nguyetTuong: ntChi, gioChi, diaBan: diaChi })
        : MATRICES_BY_NGUYET_TUONG[ntChi]?.rows?.[diaChi]?.[CHI.indexOf(gioChi)] || null;

      return {
        diaChi,
        thienChi,
        isNguyetTuong: diaChi === ntChi,
        isGio: diaChi === gioChi
      };
    });

    return {
      source: "ln_01.docx (p.1-18)",
      nguyetTuong: ntChi,
      gioChi,
      cung
    };
  }

  function compute(ctx, ban) {
    const ln = (ctx && ctx.lucNham) || {};
    const dayCan = ln.dayCan || (ln.ngayCanChi ? ln.ngayCanChi.split(" ")[0] : null);
    const dayChi = ln.dayChi || (ln.ngayCanChi ? ln.ngayCanChi.split(" ")[1] : null);
    const dia1 = dayCan ? (KY_CUNG_MAP[dayCan] || null) : null;

    const mapThien = {};
    const resolvedBan = ban || buildBan(ctx);
    (resolvedBan.cung || []).forEach((c) => {
      mapThien[c.diaChi] = c.thienChi;
    });

    if (!dayCan || !dayChi || !dia1) {
      return {
        source: "ln_01.docx (p.16-18)",
        ready: false,
        tuKhoa: []
      };
    }

    const thien1 = mapThien[dia1] || null;
    const dia2 = thien1;
    const thien2 = dia2 ? (mapThien[dia2] || null) : null;

    const dia3 = dayChi;
    const thien3 = mapThien[dia3] || null;
    const dia4 = thien3;
    const thien4 = dia4 ? (mapThien[dia4] || null) : null;

    const tuKhoa = [
      { id: 1, tren: thien1, duoi: dayCan, diaBanRef: dia1, renderOrder: ["tren", "duoi"] },
      { id: 2, tren: thien2, duoi: dia2, diaBanRef: dia2, renderOrder: ["tren", "duoi"] },
      { id: 3, tren: thien3, duoi: dayChi, diaBanRef: dia3, renderOrder: ["tren", "duoi"] },
      { id: 4, tren: thien4, duoi: dia4, diaBanRef: dia4, renderOrder: ["tren", "duoi"] }
    ];

    const out = {
      source: "ln_01.docx (p.16-18)",
      ready: true,
      dayCan,
      dayChi,
      kyCung: dia1,
      nguyetTuong: resolvedBan.nguyetTuong,
      gioChi: resolvedBan.gioChi,
      tuKhoa
    };

    if (ctx && ctx.modules) {
      ctx.modules.ln01_thienban_tukhoa = out;
    }
    return out;
  }

  // Tự động ghép nối vào lunar_lucnham_core.js nếu đã nạp
  if (global.LunarLucNhamCore && typeof global.LunarLucNhamCore.registerMatrices === "function") {
    global.LunarLucNhamCore.registerMatrices(MATRICES_BY_NGUYET_TUONG);
  }

  global.Ln01ThienBanTuKhoa = {
    sourceFile: "ln_01.docx",
    KY_CUNG_MAP,
    MATRICES_BY_NGUYET_TUONG,
    buildBan,
    compute,
    build: compute
  };
})(window);
