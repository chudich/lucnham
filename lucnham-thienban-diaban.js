// lucnham-thienban-diaban.js
// Module Thiên Bàn - Địa Bàn Lục Nhâm (Khóa chuẩn cổ pháp: Nguyệt Tướng, Trú/Dạ Quý Nhân, Thuận/Nghịch 12 Thiên Tướng)

(function (global) {
  const CHI_12 = ["Tý","Sửu","Dần","Mão","Thìn","Tỵ","Ngọ","Mùi","Thân","Dậu","Tuất","Hợi"];
  const NGU_HANH_CHI = {
    "Tý": "Thủy", "Hợi": "Thủy",
    "Dần": "Mộc", "Mão": "Mộc",
    "Tỵ": "Hỏa", "Ngọ": "Hỏa",
    "Thân": "Kim", "Dậu": "Kim",
    "Thìn": "Thổ", "Tuất": "Thổ", "Sửu": "Thổ", "Mùi": "Thổ"
  };

  // Thập Nhị Thiên Tướng theo thứ tự cổ pháp
  const THIEN_TUONG_12 = [
    "Quý Nhân", "Đằng Xà", "Chu Tước", "Lục Hợp",
    "Câu Trần", "Thanh Long", "Thiên Không", "Bạch Hổ",
    "Thái Thường", "Huyền Vũ", "Thái Âm", "Thiên Hậu"
  ];

  // Khẩu quyết cổ pháp:
  // "Giáp Mậu Canh ngưu dương, Ất Kỷ thử hầu hương,
  //  Bính Đinh trư kê vị, Nhâm Quý thỏ xà tàng, Lục Tân phùng mã hổ"
  // Quy ước:
  // - Trú (Ban ngày: Mão → Thân) dùng Dương Quý (day)
  // - Dạ (Ban đêm: Dậu → Dần) dùng Âm Quý (night)
  const QUY_NHAN_CO_PHAP = {
    "Giáp": { day: "Sửu", night: "Mùi" },
    "Mậu":  { day: "Sửu", night: "Mùi" },
    "Canh": { day: "Sửu", night: "Mùi" },
    "Ất":   { day: "Tý",  night: "Thân" },
    "Kỷ":   { day: "Tý",  night: "Thân" },
    "Bính": { day: "Hợi", night: "Dậu" },
    "Đinh": { day: "Hợi", night: "Dậu" },
    "Nhâm": { day: "Mão", night: "Tỵ" },
    "Quý":  { day: "Mão", night: "Tỵ" },
    "Tân":  { day: "Ngọ", night: "Dần" }
  };

  function isDayTime(gioChi) {
    // Trú (Ban ngày): Mão, Thìn, Tỵ, Ngọ, Mùi, Thân
    // Dạ (Ban đêm): Dậu, Tuất, Hợi, Tý, Sửu, Dần
    return ["Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân"].includes(gioChi);
  }

  function shiftChi(chi, steps) {
    const idx = CHI_12.indexOf(chi);
    if (idx === -1) return null;
    return CHI_12[((idx + steps) % 12 + 12) % 12];
  }

  /**
   * Lập Thiên Bàn - Địa Bàn Lục Nhâm chuẩn cổ pháp
   * @param {Object} ctx - Kết quả từ LunarLucNhamCore.resolveContext(...)
   * @param {Object} [opts] - Tùy chọn ghi đè nếu cần kiểm chứng dị bản:
   *   { isDay?: boolean, quyNhanChi?: string, tuongDirection?: "auto" | "forward" | "backward" }
   */
  function buildBan(ctx, opts = {}) {
    const ln = (ctx && ctx.lucNham) || {};
    const gioChi = (ln.gio && ln.gio.chi) || "Ngọ";
    const hasNguyetTuong = !!(ln.nguyetTuong && ln.nguyetTuong.chi);
    const nguyetTuongChi = hasNguyetTuong ? ln.nguyetTuong.chi : "Sửu";
    const nguyetTuongName = hasNguyetTuong ? (ln.nguyetTuong.name || nguyetTuongChi) : "Đại Cát (fallback)";

    const gioIdx = CHI_12.indexOf(gioChi);
    const tuongIdx = CHI_12.indexOf(nguyetTuongChi);
    const offset = (gioIdx !== -1 && tuongIdx !== -1) ? (tuongIdx - gioIdx) : 0;

    // 1. Địa Bàn cố định 12 cung; Thiên Bàn xoay theo (Nguyệt Tướng gia Giờ)
    const cung = CHI_12.map((diaChi, i) => {
      const thienChi = CHI_12[(i + offset + 12) % 12];
      return {
        index: i,
        diaChi,
        diaHanh: NGU_HANH_CHI[diaChi],
        thienChi,
        thienHanh: NGU_HANH_CHI[thienChi],
        isNguyetTuong: thienChi === nguyetTuongChi,
        isGio: diaChi === gioChi,
        thienTuong: null
      };
    });

    // 2. Xác định Quý Nhân (Trú / Dạ) theo khẩu quyết cổ pháp
    const dayCan = (ln.ngayCanChi || "Giáp").split(" ")[0];
    const qnCfg = QUY_NHAN_CO_PHAP[dayCan] || QUY_NHAN_CO_PHAP["Giáp"];
    const banNgay = typeof opts.isDay === "boolean" ? opts.isDay : isDayTime(gioChi);
    const quyNhanThienChi = opts.quyNhanChi || (banNgay ? qnCfg.day : qnCfg.night);

    // 3. Tìm cung ĐỊA BÀN nơi Thiên Tướng Quý Nhân đóng (Quý Nhân lâm Địa Bàn)
    const qnSlotIdx = cung.findIndex(c => c.thienChi === quyNhanThienChi);
    const quyNhanDiaChi = qnSlotIdx !== -1 ? cung[qnSlotIdx].diaChi : null;

    // 4. Quy tắc thuận/nghịch cổ pháp:
    //    Quý Nhân lâm Địa Bàn từ Hợi, Tý, Sửu, Dần, Mão, Thìn => THUẬN
    //    Quý Nhân lâm Địa Bàn từ Tỵ, Ngọ, Mùi, Thân, Dậu, Tuất => NGHỊCH
    const dirMode = opts.tuongDirection || "auto";
    const isForward = dirMode === "forward"
      ? true
      : dirMode === "backward"
        ? false
        : ["Hợi", "Tý", "Sửu", "Dần", "Mão", "Thìn"].includes(quyNhanDiaChi);

    // 5. An 12 Thiên Tướng từ vị trí Quý Nhân
    if (qnSlotIdx !== -1) {
      THIEN_TUONG_12.forEach((tenTuong, step) => {
        const slot = isForward
          ? (qnSlotIdx + step) % 12
          : (qnSlotIdx - step + 24) % 12;
        cung[slot].thienTuong = tenTuong;
      });
    }

    return {
      meta: {
        ngayCanChi: ln.ngayCanChi || null,
        thangCanChi: ln.thangCanChi || null,
        namCanChi: ln.namCanChi || null,
        tietHienHanh: ln.tietHienHanh || null,
        gioChi,
        nguyetTuong: { name: nguyetTuongName, chi: nguyetTuongChi, isFallback: !hasNguyetTuong },
        session: banNgay ? "Trú (Ngày)" : "Dạ (Đêm)",
        quyNhanThienChi,
        quyNhanDiaChi,
        tuongDirection: isForward ? "thuận" : "nghịch",
        shiftSteps: offset
      },
      nguyetTuongCung: cung.find(c => c.isNguyetTuong) || null,
      gioCung: cung.find(c => c.isGio) || null,
      cung,
      lookupByDia(diaChi) { return cung.find(c => c.diaChi === diaChi) || null; },
      lookupByThien(thienChi) { return cung.find(c => c.thienChi === thienChi) || null; },
      lookupByTuong(tenTuong) { return cung.find(c => c.thienTuong === tenTuong) || null; },
      shiftChi
    };
  }

  global.LucNhamThienBanDiaBan = {
    CHI_12,
    NGU_HANH_CHI,
    THIEN_TUONG_12,
    QUY_NHAN_CO_PHAP,
    buildBan
  };
})(window);
