// ln01_tu_khoa.js
// Dữ liệu nền & logic khởi đầu từ ln_01.docx (trang 1-18)
// Tự khớp mọi tên namespace & tự báo cho vỏ nền (không cần gõ sửa trên điện thoại)

(function (global) {
  "use strict";

  const CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

  const KY_CUNG_MAP = Object.freeze({
    "Giáp": "Dần", "Ất": "Thìn", "Bính": "Tỵ", "Đinh": "Mùi",
    "Mậu": "Tỵ", "Kỷ": "Mùi", "Canh": "Thân", "Tân": "Tuất",
    "Nhâm": "Hợi", "Quý": "Sửu"
  });

  const NGUYET_TUONG_LIST = [
    "Hợi", "Tuất", "Dậu", "Thân", "Mùi", "Ngọ",
    "Tỵ", "Thìn", "Mão", "Dần", "Sửu", "Tý"
  ];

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
        : (MATRICES_BY_NGUYET_TUONG[ntChi] &&
           MATRICES_BY_NGUYET_TUONG[ntChi].rows &&
           MATRICES_BY_NGUYET_TUONG[ntChi].rows[diaChi] &&
           MATRICES_BY_NGUYET_TUONG[ntChi].rows[diaChi][CHI.indexOf(gioChi)]) || null;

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
      ctx.modules.ln01_tu_khoa = out;
    }
    return out;
  }

  const api = {
    sourceFile: "ln_01.docx",
    KY_CUNG_MAP,
    MATRICES_BY_NGUYET_TUONG,
    buildBan,
    compute,
    build: compute
  };

  // Đăng ký ma trận vào lunar_lucnham_core.js
  if (global.LunarLucNhamCore && typeof global.LunarLucNhamCore.registerMatrices === "function") {
    global.LunarLucNhamCore.registerMatrices(MATRICES_BY_NGUYET_TUONG);
  }

  // Khớp mọi tên biến mà shell / các module phía sau có thể dò
  global.Ln01ThienBanTuKhoa = api;
  global.Ln01TuKhoa = api;
  global.Ln01ThienBanMatrix = global.Ln01ThienBanMatrix || api;

  // Báo cho vỏ nền tự cập nhật dấu check nếu trang đã render trước
  if (typeof global.renderModuleStatus === "function") {
    global.renderModuleStatus();
  }
  global.dispatchEvent(new CustomEvent("lucnham:module-ready", { detail: { id: "ln01_tu_khoa" } }));
})(window);
