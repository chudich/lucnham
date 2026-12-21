// ln02_ti_dung_engine.js
// Engine Tỉ Dụng + suy Tam Truyền + kiểm chứng 5 ca của ln_02.docx

(function (global) {
  "use strict";

  const UNRESOLVED = Object.freeze([
    "thiep_hai", "dao_khac", "phuc_ngam", "phan_ngam",
    "ngang_tinh", "biet_trach", "bat_chuyen"
  ]);

  function resolveTamTruyen(soChi, thienMap) {
    const trung = soChi && thienMap ? (thienMap[soChi] || null) : null;
    const mat = trung && thienMap ? (thienMap[trung] || null) : null;
    if (!soChi || !trung || !mat) return null;
    return [soChi, trung, mat];
  }

  function run(ctx, tuKhoaList, thienMap) {
    const rules = global.Ln02TacKhacRules;
    const dayCan = (ctx && ctx.lucNham && ctx.lucNham.dayCan) || null;
    if (!rules || !Array.isArray(tuKhoaList) || !tuKhoaList.length) {
      return { ready: false, unresolved: UNRESOLVED.slice() };
    }

    const analysis = tuKhoaList.map((k, i) => rules.classifyKhoa(k, i));
    const pick = rules.selectByTacKhac(analysis);
    let chosen = null;
    let mode = pick.rule;

    if (pick.candidates.length === 1) {
      chosen = pick.candidates[0];
    } else if (pick.candidates.length > 1 && dayCan && rules.CAN_AD[dayCan]) {
      const targetAD = rules.CAN_AD[dayCan];
      const matched = pick.candidates.filter((c) => c.adTren === targetAD);
      chosen = matched.length === 1 ? matched[0] : null;
      mode = "ti_dung_" + pick.group;
    }

    const tamTruyen = chosen ? resolveTamTruyen(chosen.tren, thienMap) : null;
    const out = {
      source: "ln_02.docx",
      ready: true,
      mode,
      dayCan,
      sourceKhoaId: chosen ? chosen.id : null,
      analysis,
      tamTruyen,
      unresolved: UNRESOLVED.slice()
    };

    if (ctx && ctx.modules) ctx.modules.ln02_ti_dung_engine = out;
    return out;
  }

  function verifyAll(lookupThienFn) {
    const data = global.Ln02CasesData;
    const rules = global.Ln02TacKhacRules;
    if (!data || !rules) return { ok: false, results: [] };

    const results = data.LN02_CASES.map((c) => {
      const map = {};
      if (typeof lookupThienFn === "function") {
        (rules.CHI_HANH ? Object.keys(rules.CHI_HANH) : []).forEach((dia) => {
          map[dia] = lookupThienFn(c.nguyetTuong, c.gioChi, dia);
        });
      }
      const res = run({ lucNham: { dayCan: c.dayCan } }, c.tuKhoa, map);
      const passKhoa = res.sourceKhoaId === c.expectedSourceKhoaId;
      const passTruyen = Array.isArray(res.tamTruyen)
        ? JSON.stringify(res.tamTruyen) === JSON.stringify(c.expectedTamTruyen)
        : true;
      return { id: c.id, pass: passKhoa && passTruyen, actualKhoa: res.sourceKhoaId, actualTruyen: res.tamTruyen };
    });

    return { ok: results.every((r) => r.pass), total: results.length, results };
  }

  const api = { moduleId: "ln02_ti_dung_engine", UNRESOLVED, run, verifyAll };
  global.Ln02TiDungEngine = api;
  if (typeof global.renderModuleStatus === "function") global.renderModuleStatus();
  global.dispatchEvent(new CustomEvent("lucnham:module-ready", { detail: { id: "ln02_ti_dung_engine" } }));
})(window);
