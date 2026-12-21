// ln02_tac_khac_rules.js
// Luật Ngũ Hành, Âm Dương & ưu tiên Tặc Khắc từ ln_02.docx

(function (global) {
  "use strict";

  const CAN_HANH = Object.freeze({
    "Giáp": "Mộc", "Ất": "Mộc", "Bính": "Hỏa", "Đinh": "Hỏa",
    "Mậu": "Thổ", "Kỷ": "Thổ", "Canh": "Kim", "Tân": "Kim",
    "Nhâm": "Thủy", "Quý": "Thủy"
  });

  const CHI_HANH = Object.freeze({
    "Tý": "Thủy", "Hợi": "Thủy", "Dần": "Mộc", "Mão": "Mộc",
    "Tỵ": "Hỏa", "Ngọ": "Hỏa", "Thân": "Kim", "Dậu": "Kim",
    "Sửu": "Thổ", "Thìn": "Thổ", "Mùi": "Thổ", "Tuất": "Thổ"
  });

  const CAN_AD = Object.freeze({
    "Giáp": "Dương", "Ất": "Âm", "Bính": "Dương", "Đinh": "Âm",
    "Mậu": "Dương", "Kỷ": "Âm", "Canh": "Dương", "Tân": "Âm",
    "Nhâm": "Dương", "Quý": "Âm"
  });

  const CHI_AD = Object.freeze({
    "Tý": "Dương", "Sửu": "Âm", "Dần": "Dương", "Mão": "Âm",
    "Thìn": "Dương", "Tỵ": "Âm", "Ngọ": "Dương", "Mùi": "Âm",
    "Thân": "Dương", "Dậu": "Âm", "Tuất": "Dương", "Hợi": "Âm"
  });

  const KHAC_MAP = Object.freeze({
    "Mộc": "Thổ", "Thổ": "Thủy", "Thủy": "Hỏa", "Hỏa": "Kim", "Kim": "Mộc"
  });

  function classifyKhoa(khoa, idx) {
    const isCanDuoi = idx === 0 && !!CAN_HANH[khoa.duoi];
    const hTren = CHI_HANH[khoa.tren] || null;
    const hDuoi = (isCanDuoi ? CAN_HANH[khoa.duoi] : CHI_HANH[khoa.duoi]) || null;
    if (!hTren || !hDuoi) return { id: khoa.id, type: "none", hTren, hDuoi, adTren: CHI_AD[khoa.tren] || null };

    if (KHAC_MAP[hDuoi] === hTren) {
      return { id: khoa.id, tren: khoa.tren, duoi: khoa.duoi, type: "tac", subtype: "duoi_tac_tren", hTren, hDuoi, adTren: CHI_AD[khoa.tren] || null };
    }
    if (KHAC_MAP[hTren] === hDuoi) {
      return { id: khoa.id, tren: khoa.tren, duoi: khoa.duoi, type: "khac", subtype: "tren_khac_duoi", hTren, hDuoi, adTren: CHI_AD[khoa.tren] || null };
    }
    return { id: khoa.id, tren: khoa.tren, duoi: khoa.duoi, type: "none", subtype: null, hTren, hDuoi, adTren: CHI_AD[khoa.tren] || null };
  }

  function selectByTacKhac(analysis) {
    const tac = analysis.filter((a) => a.type === "tac");
    const khac = analysis.filter((a) => a.type === "khac");
    if (tac.length === 1) return { rule: "tac_don", candidates: tac, group: "tac" };
    if (tac.length > 1) return { rule: "ti_dung_candidates", candidates: tac, group: "tac" };
    if (khac.length === 1) return { rule: "khac_don", candidates: khac, group: "khac" };
    if (khac.length > 1) return { rule: "ti_dung_candidates", candidates: khac, group: "khac" };
    return { rule: "no_khac_unresolved", candidates: [], group: "none" };
  }

  const api = {
    moduleId: "ln02_tac_khac_rules",
    CAN_HANH, CHI_HANH, CAN_AD, CHI_AD, KHAC_MAP,
    classifyKhoa, selectByTacKhac
  };
  global.Ln02TacKhacRules = api;
  if (typeof global.renderModuleStatus === "function") global.renderModuleStatus();
  global.dispatchEvent(new CustomEvent("lucnham:module-ready", { detail: { id: "ln02_tac_khac_rules" } }));
})(window);
