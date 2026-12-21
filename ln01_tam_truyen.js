// ln01_tam_truyen.js
// Tầng suy diễn Phát Tam Truyền từ phần còn lại của ln_01.docx (trang 19-34):
// - Phân loại Tứ Khóa (có khắc / không khắc)
// - Tặc Khắc pháp (ưu tiên dưới tặc trên)
// - Tỉ Dụng pháp (đồng âm dương với Can ngày)
// - Suy Sơ -> Trung -> Mạt truyền qua Thiên/Địa bàn

(function (global) {
  "use strict";

  const CAN_NGU_HANH = Object.freeze({
    "Giáp": "Mộc", "Ất": "Mộc",
    "Bính": "Hỏa", "Đinh": "Hỏa",
    "Mậu": "Thổ", "Kỷ": "Thổ",
    "Canh": "Kim", "Tân": "Kim",
    "Nhâm": "Thủy", "Quý": "Thủy"
  });

  const CHI_NGU_HANH = Object.freeze({
    "Dần": "Mộc", "Mão": "Mộc",
    "Tỵ": "Hỏa", "Ngọ": "Hỏa",
    "Thìn": "Thổ", "Tuất": "Thổ", "Sửu": "Thổ", "Mùi": "Thổ",
    "Thân": "Kim", "Dậu": "Kim",
    "Hợi": "Thủy", "Tý": "Thủy"
  });

  const CAN_AM_DUONG = Object.freeze({
    "Giáp": "Dương", "Ất": "Âm",
    "Bính": "Dương", "Đinh": "Âm",
    "Mậu": "Dương", "Kỷ": "Âm",
    "Canh": "Dương", "Tân": "Âm",
    "Nhâm": "Dương", "Quý": "Âm"
  });

  const CHI_AM_DUONG = Object.freeze({
    "Tý": "Dương", "Sửu": "Âm", "Dần": "Dương", "Mão": "Âm",
    "Thìn": "Dương", "Tỵ": "Âm", "Ngọ": "Dương", "Mùi": "Âm",
    "Thân": "Dương", "Dậu": "Âm", "Tuất": "Dương", "Hợi": "Âm"
  });

  // KHAC_MAP[A] = B nghĩa là A khắc B
  const KHAC_MAP = Object.freeze({
    "Mộc": "Thổ",
    "Thổ": "Thủy",
    "Thủy": "Hỏa",
    "Hỏa": "Kim",
    "Kim": "Mộc"
  });

  function getHanh(token, isCan) {
    if (!token) return null;
    if (isCan && CAN_NGU_HANH[token]) return CAN_NGU_HANH[token];
    return CHI_NGU_HANH[token] || null;
  }

  function getAmDuong(token, isCan) {
    if (!token) return null;
    if (isCan && CAN_AM_DUONG[token]) return CAN_AM_DUONG[token];
    return CHI_AM_DUONG[token] || null;
  }

  function buildThienMap(ctx, ban) {
    const map = Object.create(null);
    if (ban && Array.isArray(ban.cung)) {
      ban.cung.forEach((c) => {
        if (c && c.diaChi && c.thienChi) {
          map[c.diaChi] = c.thienChi;
        }
      });
    }
    const ln = (ctx && ctx.lucNham) || {};
    const ntChi = ln.nguyetTuongChi;
    const gioChi = ln.gio && ln.gio.chi;
    const core = global.LunarLucNhamCore;

    if (Object.keys(map).length === 0 && core && typeof core.lookupThienBan === "function" && ntChi && gioChi) {
      (core.CHI || []).forEach((diaChi) => {
        map[diaChi] = core.lookupThienBan({ nguyetTuong: ntChi, gioChi, diaBan: diaChi });
      });
    }
    return map;
  }

  function normalizeKhoaList(ctx, ban, ln01Khoa) {
    if (ln01Khoa && Array.isArray(ln01Khoa.tuKhoa) && ln01Khoa.tuKhoa.length === 4) {
      return ln01Khoa.tuKhoa.map((k, idx) => ({
        id: k.id || idx + 1,
        tren: k.tren,
        duoi: k.duoi,
        duoiIsCan: idx === 0
      }));
    }
    const mod = ctx && ctx.modules && (ctx.modules.ln01_thienban_tukhoa || ctx.modules.ln01_thienban_matrix);
    if (mod && Array.isArray(mod.tuKhoa) && mod.tuKhoa.length === 4) {
      return mod.tuKhoa.map((k, idx) => ({
        id: k.id || idx + 1,
        tren: k.tren,
        duoi: k.duoi,
        duoiIsCan: idx === 0
      }));
    }
    const src = global.Ln01ThienBanMatrix || global.Ln01ThienBanTuKhoa;
    if (src && typeof src.compute === "function") {
      const built = src.compute(ctx, ban);
      if (built && Array.isArray(built.tuKhoa)) {
        return built.tuKhoa.map((k, idx) => ({
          id: k.id || idx + 1,
          tren: k.tren,
          duoi: k.duoi,
          duoiIsCan: idx === 0
        }));
      }
    }
    return [];
  }

  function classifyPair(tren, duoi, duoiIsCan) {
    const hTren = getHanh(tren, false);
    const hDuoi = getHanh(duoi, !!duoiIsCan);
    if (!hTren || !hDuoi) {
      return { type: "none", subtype: null, hTren, hDuoi };
    }
    // Dưới khắc trên => Tặc (dưới tặc trên)
    if (KHAC_MAP[hDuoi] === hTren) {
      return { type: "tac", subtype: "dưới tặc trên", hTren, hDuoi };
    }
    // Trên khắc dưới => Khắc (trên khắc dưới)
    if (KHAC_MAP[hTren] === hDuoi) {
      return { type: "khac", subtype: "trên khắc dưới", hTren, hDuoi };
    }
    return { type: "none", subtype: null, hTren, hDuoi };
  }

  function pickByTiDung(candidates, dayCan) {
    const dayAD = getAmDuong(dayCan, true);
    if (!dayAD || !candidates.length) return { chosen: null, dayAD, matched: [] };
    const matched = candidates.filter((c) => getAmDuong(c.tren, false) === dayAD);
    if (matched.length === 1) {
      return { chosen: matched[0], dayAD, matched };
    }
    return { chosen: null, dayAD, matched };
  }

  function traceTamTruyen(soChi, thienMap) {
    const trungChi = soChi ? (thienMap[soChi] || null) : null;
    const matChi = trungChi ? (thienMap[trungChi] || null) : null;
    if (!soChi || !trungChi || !matChi) return null;
    return [
      { step: 1, label: "Sơ truyền", chi: soChi, diaBan: null },
      { step: 2, label: "Trung truyền", chi: trungChi, diaBan: soChi },
      { step: 3, label: "Mạt truyền", chi: matChi, diaBan: trungChi }
    ];
  }

  function build(ctx, ban, ln01Khoa) {
    const ln = (ctx && ctx.lucNham) || {};
    const dayCan = ln.dayCan || (ln.ngayCanChi ? ln.ngayCanChi.split(" ")[0] : null);
    const khoaList = normalizeKhoaList(ctx, ban, ln01Khoa);
    const thienMap = buildThienMap(ctx, ban);

    const unresolved = [
      "thiep_hai",
      "dao_khac",
      "phuc_ngam",
      "phan_ngam",
      "ngang_tinh",
      "biet_trach",
      "bat_chuyen"
    ];

    if (!khoaList.length || !dayCan) {
      const out = {
        source: "ln_01.docx (p.19-34)",
        ready: false,
        mode: null,
        hasKhac: false,
        analysis: [],
        tamTruyen: null,
        unresolved
      };
      if (ctx && ctx.modules) ctx.modules.ln01_tam_truyen = out;
      return out;
    }

    const analysis = khoaList.map((k) => {
      const rel = classifyPair(k.tren, k.duoi, k.duoiIsCan);
      return {
        id: k.id,
        tren: k.tren,
        duoi: k.duoi,
        type: rel.type,
        subtype: rel.subtype,
        hTren: rel.hTren,
        hDuoi: rel.hDuoi,
        amDuongTren: getAmDuong(k.tren, false)
      };
    });

    const tacList = analysis.filter((a) => a.type === "tac");
    const khacList = analysis.filter((a) => a.type === "khac");
    const hasKhac = (tacList.length + khacList.length) > 0;

    let mode = null;
    let sourceKhoa = null;
    let tiDungInfo = null;
    let reason = "";

    if (!hasKhac) {
      // Nhánh không có khắc: chưa đủ điều kiện biên 1-0 cho Ngang Tinh / Biệt Trách / Bát Chuyên
      mode = "no_khac_unresolved";
      reason = "Tứ khóa không có tương khắc; nhánh không có khắc chưa đủ biên 1-0 trong ln_01.docx.";
    } else if (tacList.length === 1) {
      // Ưu tiên dưới tặc trên
      mode = "tac_khac_uu_tien_tac";
      sourceKhoa = tacList[0];
      reason = `Có 1 khóa dưới tặc trên (Khóa ${sourceKhoa.id}: ${sourceKhoa.tren}/${sourceKhoa.duoi}), ưu tiên phát truyền.`;
    } else if (tacList.length > 1) {
      // Nhiều tặc -> Tỉ Dụng
      mode = "ti_dung_tac";
      tiDungInfo = pickByTiDung(tacList, dayCan);
      sourceKhoa = tiDungInfo.chosen;
      reason = sourceKhoa
        ? `Có ${tacList.length} khóa tặc; can ngày ${dayCan} (${tiDungInfo.dayAD}) chọn Khóa ${sourceKhoa.id} (${sourceKhoa.tren}).`
        : `Có ${tacList.length} khóa tặc nhưng không khớp duy nhất theo Tỉ Dụng (cần xét Thiệp Hại/biên).`;
    } else if (khacList.length === 1) {
      mode = "tac_khac_khac_don";
      sourceKhoa = khacList[0];
      reason = `Chỉ có 1 khóa trên khắc dưới (Khóa ${sourceKhoa.id}: ${sourceKhoa.tren}/${sourceKhoa.duoi}).`;
    } else {
      // Nhiều khắc -> Tỉ Dụng
      mode = "ti_dung_khac";
      tiDungInfo = pickByTiDung(khacList, dayCan);
      sourceKhoa = tiDungInfo.chosen;
      reason = sourceKhoa
        ? `Có ${khacList.length} khóa khắc; can ngày ${dayCan} (${tiDungInfo.dayAD}) chọn Khóa ${sourceKhoa.id} (${sourceKhoa.tren}).`
        : `Có ${khacList.length} khóa khắc nhưng không khớp duy nhất theo Tỉ Dụng (cần xét Thiệp Hại/biên).`;
    }

    const tamTruyen = sourceKhoa ? traceTamTruyen(sourceKhoa.tren, thienMap) : null;

    const out = {
      source: "ln_01.docx (p.19-34)",
      ready: true,
      mode,
      hasKhac,
      dayCan,
      sourceKhoaId: sourceKhoa ? sourceKhoa.id : null,
      reason,
      tiDungInfo,
      analysis,
      tamTruyen,
      unresolved
    };

    if (ctx && ctx.modules) {
      ctx.modules.ln01_tam_truyen = out;
    }
    return out;
  }

  global.Ln01TamTruyen = {
    sourceFile: "ln_01.docx",
    CAN_NGU_HANH,
    CHI_NGU_HANH,
    KHAC_MAP,
    build,
    compute: build
  };
// Dán / gắn vào cuối ln01_tam_truyen.js (hoặc ln01_tu_khoa.js) — chữ thường 100%
(function (global) {
  "use strict";

    const ln01_pending_hooks = Object.freeze({
    source_doc: "ln_01.docx",
    status: "partial_base",
    needs_data_for: [
      {
        topic: "phat_tam_truyen_day_du",
        missing: "7/9 phép phát truyền (thiep_hai, dao_khac, phuc_ngam, phan_ngam, ngang_tinh, biet_trach, bat_chuyen)",
        awaiting_docx: ["ln_02.docx", "ln_03.docx"]
      },
      {
        topic: "an_than_sat_luc_than",
        missing: "an thập nhị quý thần/thiên tướng, lục thân, tuần không đối chiếu đầy đủ",
        awaiting_docx: ["ln_03.docx", "ln_04.docx", "ln_05.docx"]
      }
    ],
    clues_in_doc: [
      "khung khởi tứ khóa & thập can ký cung đã có",
      "ma trận nguyệt tướng - giờ chi cần khớp đồng bộ với các ca append trang 19-34"
    ]
  });

  const api_tam_truyen = {
    sourceFile: "ln_01.docx",
    CAN_NGU_HANH,
    CHI_NGU_HANH,
    KHAC_MAP,
    build,
    compute: build,
    pending_hooks: ln01_pending_hooks
  };

  global.Ln01TamTruyen = api_tam_truyen;
  global.ln01_tam_truyen = api_tam_truyen;
  global.ln01_pending_hooks = ln01_pending_hooks;
  }
})(window);

