// ln_registry_check.js
// Kiểm tra 1-0: File nào có trong HTML? File nào đã nạp? Biến nào đã khớp?

(function (global) {
  "use strict";

  const EXPECTED_GLOBALS = {
    "tietkhi_core.js": ["getLucNhamTietKhiAt", "getTietKhiForMonth"],
    "lunar_lucnham_core.js": ["LunarLucNhamCore"],
    "ln01_thienban_matrix.js": ["Ln01ThienBanMatrix"],
    "ln01_tu_khoa.js": ["Ln01TuKhoa", "Ln01ThienBanTuKhoa"],
    "ln01_tam_truyen.js": ["Ln01TamTruyen"],
    "ln01_tam_truyen_mo_rong.js": ["Ln01TamTruyenMoRong"],
    "ln02_cases_data.js": ["Ln02CasesData"],
    "ln02_tac_khac_rules.js": ["Ln02TacKhacRules"],
    "ln02_ti_dung_engine.js": ["Ln02TiDungEngine"],
    "ln02_next.js": ["Ln02Next"],
    "ln02_audit_notes.js": ["ln02_audit_notes"],
    "ln02_stubs_meta.js": ["ln02_stubs_meta"],
    "ln02_pending_hooks.js": ["ln02_pending_hooks"],
    "ln_clues_aggregator.js": ["ln_clues_aggregator"],
    "lucnham_thienban_diaban.js": ["LucNhamThienBanDiaBan", "LucNhamThienBan"],
    "lucnham_tu_khoa_tam_truyen.js": ["LucNhamTuKhoaTamTruyen"],
    "lucnham_than_sat_dung_su.js": ["LucNhamThanSatDungSu"],
    "lucnham_dung_su.js": ["LucNhamDungSu"]
  };

  function cleanName(src) {
    return String(src || "")
      .replace(/\u200b/g, "")
      .split("?")[0]
      .split("/")
      .pop();
  }

  function hasAnyGlobal(names) {
    if (!names || !names.length) return true;
    return names.some((n) => typeof global[n] !== "undefined" && global[n] !== null);
  }

  function runCheck() {
    const missingRaw = Array.isArray(global.__lnMissing) ? global.__lnMissing : [];
    const missingSet = new Set(missingRaw.map(cleanName));
    const scripts = Array.from(document.querySelectorAll("script[src]"));

    const declaredFiles = scripts.map((s) => ({
      rawSrc: s.getAttribute("src"),
      file: cleanName(s.getAttribute("src")),
      hasZeroWidth: /\u200b/.test(s.getAttribute("src") || "")
    }));

    const rows = declaredFiles.map((item) => {
      const f = item.file;
      const isMissing = missingSet.has(f);
      const expected = EXPECTED_GLOBALS[f] || [];
      const globalOk = hasAnyGlobal(expected);

      let status = "OK";
      let reason = "Đã nạp & khớp biến";

      if (item.hasZeroWidth) {
        status = "CHƯA";
        reason = "Có ký tự ẩn (\\u200b) trong src";
      } else if (isMissing) {
        status = "CHƯA";
        reason = "Lỗi nạp file (404 / sai tên / lệch hoa-thường)";
      } else if (expected.length && !globalOk) {
        status = "CHƯA";
        reason = "File tải được nhưng thiếu biến: " + expected.join(" | ");
      }

      return {
        file: f,
        status,
        reason,
        expected
      };
    });

    const summary = {
      checkedAt: new Date().toISOString(),
      totalDeclared: rows.length,
      okCount: rows.filter((r) => r.status === "OK").length,
      failCount: rows.filter((r) => r.status === "CHƯA").length,
      declaredFiles: rows.map((r) => r.file),
      rows
    };

    global.LucNhamCheckReport = summary;
    renderReportBox(summary);
    return summary;
  }

  function renderReportBox(summary) {
    let box = document.getElementById("lnVerifyBox");
    if (!box) {
      box = document.createElement("div");
      box.id = "lnVerifyBox";
      box.style.cssText =
        "margin:12px auto;max-width:1180px;padding:12px 14px;border-radius:10px;" +
        "background:#fffdf9;border:1px solid rgba(138,114,77,.35);font:12.5px/1.45 system-ui,sans-serif;";
      document.body.prepend(box);
    }

    const lines = summary.rows
      .map((r) => {
        const badge = r.status === "OK" ? "✅ OK" : "❌ CHƯA";
        return `<div><b>${badge}</b> <code>${r.file}</code> — ${r.reason}</div>`;
      })
      .join("");

    box.innerHTML =
      `<div style="font-weight:700;margin-bottom:6px">Kiểm tra JS trong nền: ${summary.okCount}/${summary.totalDeclared} OK (${summary.failCount} CHƯA)</div>` +
      lines;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(runCheck, 0));
  } else {
    setTimeout(runCheck, 0);
  }

  global.LucNhamVerify = { runCheck };
})(window);
