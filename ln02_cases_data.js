// ln02_cases_data.js
// Kho dữ liệu 5 ca đối chiếu trích từ ln_02.docx (trang 19-34)

(function (global) {
  "use strict";

  const LN02_CASES = Object.freeze([
    {
      id: "tac_vd1",
      part: "tac_khac_phap",
      title: "Ví dụ 1: Dưới Tặc Trên",
      dayCan: "Ất",
      dayChi: "Mùi",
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
      id: "tac_vd2",
      part: "tac_khac_phap",
      title: "Ví dụ 2: Trên Khắc Dưới",
      dayCan: "Ất",
      dayChi: "Mùi",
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
      id: "tac_vd3",
      part: "tac_khac_phap",
      title: "Ví dụ 3: Dưới Tặc Trên Ưu Tiên",
      dayCan: "Ất",
      dayChi: "Mùi",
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
      id: "ti_dung_vd1",
      part: "ti_dung_phap",
      title: "Ví dụ 1: Dưới Tặc Trên Tỉ Dụng",
      dayCan: "Nhâm",
      dayChi: "Thân",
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
      id: "ti_dung_vd2",
      part: "ti_dung_phap",
      title: "Ví dụ 2: Trên Khắc Dưới Tỉ Dụng",
      dayCan: "Giáp",
      dayChi: "Tuất",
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

  const api = { moduleId: "ln02_cases_data", sourceFile: "ln_02.docx", LN02_CASES };
  global.Ln02CasesData = api;
  if (typeof global.renderModuleStatus === "function") global.renderModuleStatus();
  global.dispatchEvent(new CustomEvent("lucnham:module-ready", { detail: { id: "ln02_cases_data" } }));
})(window);
