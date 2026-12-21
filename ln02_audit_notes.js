// ln02_audit_notes.js
// Ghi nhận các điểm vênh / đối chiếu trong ln_02.docx (trang 19-34)

(function (global) {
  "use strict";

  const ln02_audit_notes_list = Object.freeze([
    {
      id: "tac_vd1_gio_tru",
      page: 20,
      note: "Ví dụ 1 ghi trụ giờ Tân Tỵ, nhưng phần định hình lại ghi 'trụ giờ của tứ trụ là Tân Tỵ' (đối chiếu nguyệt tướng Mùi cộng lên Tỵ)."
    },
    {
      id: "tac_vd2_gio_tru",
      page: 23,
      note: "Ví dụ 2 ghi trụ giờ Đinh Hợi; lưới 12 cung trang 24 xoay ngang 90 độ nên cần đối chiếu theo cặp dia/thien thay vì đọc mù."
    },
    {
      id: "tac_vd3_gio_tru",
      page: 26,
      note: "Ví dụ 3 ghi trụ giờ Tân Tỵ ở bảng tứ trụ nhưng phần định hình lại ghi Bính Tý; giữ nguyên dữ liệu đối chiếu như bản trích."
    },
    {
      id: "ti_dung_vd1_grid",
      page: 30,
      note: "Bản chụp page30 và page30_2 có khác biệt hiển thị lưới 4x4; ưu tiên đối chiếu theo tứ khóa và kết quả Tam truyền trang 31."
    }
  ]);

  function get_audit_summary() {
    return {
      module_id: "ln02_audit_notes",
      source_file: "ln_02.docx",
      total_notes: ln02_audit_notes_list.length,
      notes: ln02_audit_notes_list
    };
  }

  const api = {
    module_id: "ln02_audit_notes",
    source_file: "ln_02.docx",
    notes: ln02_audit_notes_list,
    get_audit_summary
  };

  global.ln02_audit_notes = api;

  if (typeof global.renderModuleStatus === "function") {
    global.renderModuleStatus();
  }
  global.dispatchEvent(new CustomEvent("lucnham:module-ready", { detail: { id: "ln02_audit_notes" } }));
})(window);
