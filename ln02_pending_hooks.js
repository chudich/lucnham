// ln02_pending_hooks.js
// Gom note các phần lưng lửng của ln_02.docx (trang 19-34) để bộ tổng hợp dò manh mối

(function (global) {
  "use strict";

  const ln02_pending_hooks = Object.freeze({
    source_doc: "ln_02.docx",
    status: "partial_rules",
    implemented_methods: ["tac_khac_phap", "ti_dung_phap"],
    needs_data_for: [
      {
        topic: "thiep_hai_va_dao_khac",
        missing: "quy tắc đếm bậc khắc/thiệp hại và xét khắc từ xa khi tỉ dụng không phân định được",
        awaiting_docx: ["ln_03.docx"]
      },
      {
        topic: "nhom_khong_co_khac",
        missing: "ngang_tinh, biet_trach, bat_chuyen (điều kiện thiếu khóa, đồng vị can-chi, địa bàn dậu)",
        awaiting_docx: ["ln_03.docx", "ln_04.docx"]
      },
      {
        topic: "phuc_ngam_phan_ngam",
        missing: "luật phát truyền riêng cho thiên-địa bàn trùng khít hoặc đối xung 180 độ",
        awaiting_docx: ["ln_03.docx", "ln_04.docx"]
      }
    ],
    clues_in_doc: [
      "trang 19 đã liệt kê đủ khung 9 phép (có khắc / không có khắc / giao thoa)",
      "trang 20-34 có 5 ca kiểm chứng nhưng tồn tại vài điểm vênh trụ giờ & lưới 4x4 cần đối chiếu chéo",
      "chính tả gốc giữ 'tỵ' và có chú thích chuyển ngữ/tác giả"
    ]
  });

  global.ln02_pending_hooks = ln02_pending_hooks;
  if (global.ln02_stubs_meta) {
    global.ln02_stubs_meta.pending_hooks = ln02_pending_hooks;
  }
  if (typeof global.renderModuleStatus === "function") global.renderModuleStatus();
  global.dispatchEvent(new CustomEvent("lucnham:module-ready", { detail: { id: "ln02_pending_hooks" } }));
})(window);
