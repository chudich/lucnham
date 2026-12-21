// ln02_next.js
// Cầu nối tổng hợp bộ logic ln_02.docx cho lucnham.html

(function (global) {
  "use strict";

  function getStatus() {
    return {
      casesData: !!global.Ln02CasesData,
      tacKhacRules: !!global.Ln02TacKhacRules,
      tiDungEngine: !!global.Ln02TiDungEngine
    };
  }

  function runFromContext(ctx, tuKhoaList, thienMap) {
    const engine = global.Ln02TiDungEngine;
    if (!engine || typeof engine.run !== "function") {
      return { ready: false, reason: "Ln02TiDungEngine not loaded" };
    }
    const out = engine.run(ctx, tuKhoaList, thienMap);
    if (ctx && ctx.modules) {
      ctx.modules.ln02_next = out;
    }
    return out;
  }

  const api = {
    moduleId: "ln02_next",
    sourceFile: "ln_02.docx",
    getStatus,
    runFromContext,
    verify: function (lookupThienFn) {
      const engine = global.Ln02TiDungEngine;
      return engine && typeof engine.verifyAll === "function"
        ? engine.verifyAll(lookupThienFn)
        : { ok: false, results: [] };
    }
  };

  global.Ln02Next = api;
  if (typeof global.renderModuleStatus === "function") global.renderModuleStatus();
  global.dispatchEvent(new CustomEvent("lucnham:module-ready", { detail: { id: "ln02_next" } }));
})(window);
