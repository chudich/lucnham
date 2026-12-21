// ln02_stubs_meta.js
// Khai báo trạng thái pending cho các phép chưa có luật chi tiết ở trang 19 của ln_02.docx

(function (global) {
  "use strict";

  const ln02_pending_methods = Object.freeze([
    { id: "thiep_hai", group: "co_khac", status: "pending" },
    { id: "dao_khac", group: "co_khac", status: "pending" },
    { id: "phuc_ngam", group: "both", status: "pending" },
    { id: "phan_ngam", group: "both", status: "pending" },
    { id: "ngang_tinh", group: "khong_co_khac", status: "pending" },
    { id: "biet_trach", group: "khong_co_khac", status: "pending" },
    { id: "bat_chuyen", group: "khong_co_khac", status: "pending" }
  ]);

  function get_pending_methods() {
    return {
      module_id: "ln02_stubs_meta",
      source_file: "ln_02.docx",
      pending_count: ln02_pending_methods.length,
      methods: ln02_pending_methods
    };
  }

  const api = {
    module_id: "ln02_stubs_meta",
    source_file: "ln_02.docx",
    methods: ln02_pending_methods,
    get_pending_methods
  };

  global.ln02_stubs_meta = api;

  if (typeof global.renderModuleStatus === "function") {
    global.renderModuleStatus();
  }
  global.dispatchEvent(new CustomEvent("lucnham:module-ready", { detail: { id: "ln02_stubs_meta" } }));
})(window);
