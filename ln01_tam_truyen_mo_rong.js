// ln01_tam_truyen_mo_rong.js
// Bổ túc & kiểm chứng logic Phát Tam Truyền từ ln_02.docx (append ln_01.docx, p.19-34):
// - Khóa Yếu lĩnh Tặc Khắc (ưu tiên dưới tặc trên) & Tỉ Dụng (ưu tiên Tặc > Khắc, đồng âm dương Can ngày)
// - Bộ 5 ca đối chiếu từ ln_02.docx để verify 1-0
// - Giữ nguyên cờ unresolved cho Thiệp Hại / Dao Khắc / Phục-Phản Ngâm / Ngang Tinh / Biệt Trách / Bát Chuyên

(function (global) {
  "use strict";

  const UNRESOLVED_BRANCHES = Object.freeze([
    "thiep_hai",
    "dao_khac",
    "phuc_ngam",
    "phan_ngam",
    "ngang_tinh",
    "biet_trach",
    "bat_chuyen"
  ]);

  const LN02_VERIFY_CASES = Object.freeze([
    {
      id: "tac_vd1_duoi_tac_tren",
      part: "tac_khac_phap",
      dayCan: "Ất",
      nguyetTuong: "Mùi",
      gioChi: "Tỵ",
      tuKhoa: [
        { id: 1, tren: "Ngọ", duoi: "Ất" },
        { id: 2, tren: "Thân", duoi: "Ngọ" },
        { id: 3, tren: "Dậu", duoi: "Mùi" },
        { id: 4, tren: "Hợi", duoi: "Dậu" }
      ],
      expectedSourceKhoaId: 2,
      expectedTamTruyen: ["Thân", "Tuất", "Tý"]
    },
    {
      id: "tac_vd2_tren_khac_duoi",
      part: "tac_khac_phap",
      dayCan: "Ất",
      nguyetTuong: "Mùi",
      gioChi: "Hợi",
      tuKhoa: [
        { id: 1, tren: "Tý", duoi: "Ất" },
        { id: 2, tren: "Thân", duoi: "Tý" },
        { id: 3, tren: "Mão", duoi: "Mùi" },
        { id: 4, tren: "Hợi", duoi: "Mão" }
      ],
      expectedSourceKhoaId: 3,
      expectedTamTruyen: ["Mão", "Hợi", "Mùi"]
    },
    {
      id: "tac_vd3_uu_tien_tac",
      part: "tac_khac_phap",
      dayCan: "Ất",
      nguyetTuong: "Mùi",
      gioChi: "Tý",
      tuKhoa: [
        { id: 1, tren: "Hợi", duoi: "Ất" },
        { id: 2, tren: "Ngọ", duoi: "Hợi" },
        { id: 3, tren: "Dần", duoi: "Mùi" },
        { id: 4, tren: "Dậu", duoi: "Dần" }
      ],
      expectedSourceKhoaId: 2,
      expectedTamTruyen: ["Ngọ", "Sửu", "Thân"]
    },
    {
      id: "ti_dung_vd1_nham_duong",
      part: "ti_dung_phap",
      dayCan: "Nhâm",
      nguyetTuong: "Mùi",
      gioChi: "Sửu",
      tuKhoa: [
        { id: 1, tren: "Tỵ", duoi: "Nhâm" },
        { id: 2, tren: "Hợi", duoi: "Tỵ" },
        { id: 3, tren: "Dần", duoi: "Thân" },
        { id: 4, tren: "Thân", duoi: "Dần" }
      ],
      expectedSourceKhoaId: 3,
      expectedTamTruyen: ["Dần", "Thân", "Dần"]
    },
    {
      id: "ti_dung_vd2_giap_duong",
      part: "ti_dung_phap",
      dayCan: "Giáp",
      nguyetTuong: "Mùi",
      gioChi: "Tý",
      tuKhoa: [
        { id: 1, tren: "Dậu", duoi: "Giáp" },
        { id: 2, tren: "Thìn", duoi: "Dậu" },
        { id: 3, tren: "Tỵ", duoi: "Tuất" },
        { id: 4, tren: "Tý", duoi: "Tỵ" }
      ],
      expectedSourceKhoaId: 4,
      expectedTamTruyen: ["Tý", "Mùi", "Dần"]
    }
  ]);

  function enhance(ctx, ban, ln01Khoa) {
    const base = global.Ln01TamTruyen;
    const result = base && typeof base.build === "function"
      ? base.build(ctx, ban, ln01Khoa)
      : { ready: false, tamTruyen: null, analysis: [] };

    const tacCount = (result.analysis || []).filter((a) => a.type === "tac").length;
    const khacCount = (result.analysis || []).filter((a) => a.type === "khac").length;

    // Bổ túc: Tỉ Dụng ưu tiên Tặc trước Khắc (khớp trang 30: "2 tặc 2 khắc, tặc ưu tiên")
    let enforcedMode = result.mode;
    if (result.mode === "ti_dung_khac" && tacCount > 0) {
      enforcedMode = "ti_dung_tac_uu_tien";
    }

    const augmented = Object.assign({}, result, {
      source: "ln_01.docx + ln_02.docx (p.19-34)",
      mode: enforcedMode,
      counts: { tac: tacCount, khac: khacCount },
      unresolved: Array.from(new Set([...(result.unresolved || []), ...UNRESOLVED_BRANCHES]))
    });

    if (ctx && ctx.modules) {
      ctx.modules.ln01_tam_truyen = augmented;
      ctx.modules.ln01_tam_truyen_mo_rong = augmented;
    }
    return augmented;
  }

  function verifyCases(thienMapBuilder) {
    const base = global.Ln01TamTruyen;
    if (!base || typeof base.build !== "function") {
      return { ok: false, reason: "Missing Ln01TamTruyen", results: [] };
    }

    const results = LN02_VERIFY_CASES.map((c) => {
      const cung = typeof thienMapBuilder === "function" ? thienMapBuilder(c) : [];
      const ctx = { lucNham: { dayCan: c.dayCan }, modules: {} };
      const out = base.build(ctx, { cung }, { tuKhoa: c.tuKhoa });
      const actual = (out.tamTruyen || []).map((s) => s.chi);
      const passKhoa = out.sourceKhoaId === c.expectedSourceKhoaId;
      const passTruyen = JSON.stringify(actual) === JSON.stringify(c.expectedTamTruyen);
      return {
        id: c.id,
        pass: passKhoa && passTruyen,
        expectedKhoa: c.expectedSourceKhoaId,
        actualKhoa: out.sourceKhoaId,
        expectedTamTruyen: c.expectedTamTruyen,
        actualTamTruyen: actual
      };
    });

    return {
      ok: results.every((r) => r.pass),
      total: results.length,
      passed: results.filter((r) => r.pass).length,
      results
    };
  }

  global.Ln01TamTruyenMoRong = {
    sourceFiles: ["ln_01.docx", "ln_02.docx"],
    UNRESOLVED_BRANCHES,
    LN02_VERIFY_CASES,
    build: enhance,
    compute: enhance,
    verifyCases
  };
})(window);
