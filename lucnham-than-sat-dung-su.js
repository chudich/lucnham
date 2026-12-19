// lucnham-than-sat-dung-su.js
// Module Thập Nhị Quý Thần, Thần Sát & Gợi Ý Dụng Sự Lục Nhâm (Khóa chuẩn cổ pháp)

(function (global) {
  const CHI_12 = ["Tý","Sửu","Dần","Mão","Thìn","Tỵ","Ngọ","Mùi","Thân","Dậu","Tuất","Hợi"];
  const CAN_10 = ["Giáp","Ất","Bính","Đinh","Mậu","Kỷ","Canh","Tân","Nhâm","Quý"];

  const NGU_HANH_CHI = {
    "Tý": "Thủy", "Hợi": "Thủy",
    "Dần": "Mộc",  "Mão": "Mộc",
    "Tỵ": "Hỏa",   "Ngọ": "Hỏa",
    "Thân": "Kim", "Dậu": "Kim",
    "Thìn": "Thổ", "Tuất": "Thổ", "Sửu": "Thổ", "Mùi": "Thổ"
  };

  // Lộc Tồn & Dương Nhẫn theo Can Ngày (cổ pháp)
  const LOC_TON_MAP = {
    "Giáp": "Dần", "Ất": "Mão", "Bính": "Tỵ", "Đinh": "Ngọ",
    "Mậu": "Tỵ",   "Kỷ": "Ngọ", "Canh": "Thân","Tân": "Dậu",
    "Nhâm": "Hợi", "Quý": "Tý"
  };

  const DUONG_NHAN_MAP = {
    "Giáp": "Mão", "Ất": "Dần", "Bính": "Ngọ", "Đinh": "Tỵ",
    "Mậu": "Ngọ",  "Kỷ": "Tỵ",  "Canh": "Dậu", "Tân": "Thân",
    "Nhâm": "Tý",  "Quý": "Hợi"
  };

  // Tam Hợp cục theo Chi Ngày: [Dịch Mã, Đào Hoa, Hoa Cái, Kiếp Sát]
  const TAM_HOP_SAT = {
    "Dần": { ma: "Thân", daoHoa: "Mão", hoaCai: "Tuất", kiepSat: "Hợi" },
    "Ngọ": { ma: "Thân", daoHoa: "Mão", hoaCai: "Tuất", kiepSat: "Hợi" },
    "Tuất":{ ma: "Thân", daoHoa: "Mão", hoaCai: "Tuất", kiepSat: "Hợi" },

    "Thân":{ ma: "Dần",  daoHoa: "Dậu", hoaCai: "Thìn", kiepSat: "Tỵ" },
    "Tý":  { ma: "Dần",  daoHoa: "Dậu", hoaCai: "Thìn", kiepSat: "Tỵ" },
    "Thìn":{ ma: "Dần",  daoHoa: "Dậu", hoaCai: "Thìn", kiepSat: "Tỵ" },

    "Tỵ":  { ma: "Hợi",  daoHoa: "Ngọ", hoaCai: "Sửu",  kiepSat: "Dần" },
    "Dậu": { ma: "Hợi",  daoHoa: "Ngọ", hoaCai: "Sửu",  kiepSat: "Dần" },
    "Sửu": { ma: "Hợi",  daoHoa: "Ngọ", hoaCai: "Sửu",  kiepSat: "Dần" },

    "Hợi": { ma: "Tỵ",   daoHoa: "Tý",  hoaCai: "Mùi",  kiepSat: "Thân" },
    "Mão": { ma: "Tỵ",   daoHoa: "Tý",  hoaCai: "Mùi",  kiepSat: "Thân" },
    "Mùi": { ma: "Tỵ",   daoHoa: "Tý",  hoaCai: "Mùi",  kiepSat: "Thân" }
  };

  // Thiên Đức & Nguyệt Đức theo Tháng Tiết Khí (Chi Tháng)
  const NGUYET_DUC_MAP = {
    "Dần": "Bính", "Mão": "Giáp", "Thìn": "Nhâm",
    "Tỵ": "Canh",  "Ngọ": "Bính", "Mùi": "Giáp",
    "Thân": "Nhâm","Dậu": "Canh", "Tuất": "Bính",
    "Hợi": "Giáp", "Tý": "Nhâm",  "Sửu": "Canh"
  };

  const THIEN_DUC_MAP = {
    "Dần": "Đinh", "Mão": "Thân", "Thìn": "Nhâm",
    "Tỵ": "Tân",   "Ngọ": "Hợi",  "Mùi": "Giáp",
    "Thân": "Quý", "Dậu": "Dần",  "Tuất": "Bính",
    "Hợi": "Ất",   "Tý": "Tỵ",   "Sửu": "Canh"
  };

  const CAT_TUONG = new Set(["Quý Nhân", "Thanh Long", "Thái Thường", "Thái Âm", "Thiên Hậu", "Lục Hợp"]);
  const HUNG_TUONG = new Set(["Đằng Xà", "Chu Tước", "Câu Trần", "Thiên Không", "Bạch Hổ", "Huyền Vũ"]);

  function getTuanKhong(canChiText) {
    const parts = (canChiText || "Giáp Tý").trim().split(/\s+/);
    const canIdx = CAN_10.indexOf(parts[0]);
    const chiIdx = CHI_12.indexOf(parts[1]);
    if (canIdx === -1 || chiIdx === -1) return ["Tuất", "Hợi"];
    const offset = (chiIdx - canIdx + 12) % 12;
    return [CHI_12[(offset + 10) % 12], CHI_12[(offset + 11) % 12]];
  }

  function build(ctx, ban, khoa) {
    const ln = (ctx && ctx.lucNham) || {};
    const ngayCC = ln.ngayCanChi || "Giáp Tý";
    const [dayCanRaw, dayChiRaw] = ngayCC.split(/\s+/);
    const dayCan = CAN_10.includes(dayCanRaw) ? dayCanRaw : "Giáp";
    const dayChi = CHI_12.includes(dayChiRaw) ? dayChiRaw : "Tý";

    const thangCC = ln.thangCanChi || "Dần";
    const monthChiRaw = thangCC.split(/\s+/).pop();
    const monthChi = CHI_12.includes(monthChiRaw) ? monthChiRaw : "Dần";

    const tuanKhong = (khoa && khoa.meta && Array.isArray(khoa.meta.tuanKhong))
      ? khoa.meta.tuanKhong
      : getTuanKhong(ngayCC);

    const locTon = LOC_TON_MAP[dayCan] || null;
    const duongNhan = DUONG_NHAN_MAP[dayCan] || null;
    const tamHop = TAM_HOP_SAT[dayChi] || TAM_HOP_SAT["Tý"];
    const nguyetDuc = NGUYET_DUC_MAP[monthChi] || null;
    const thienDuc = THIEN_DUC_MAP[monthChi] || null;

    const tamTruyen = (khoa && Array.isArray(khoa.tamTruyen)) ? khoa.tamTruyen : [];
    const soTruyen = tamTruyen[0] || null;
    const truyenChiSet = new Set(tamTruyen.map(t => t.chi).filter(Boolean));
    const truyenTuongSet = new Set(tamTruyen.map(t => t.tuong).filter(Boolean));

    const thanSat = [
      { code: "TUAN_KHONG", name: "Tuần Không", chi: tuanKhong, hitTruyen: tamTruyen.some(t => tuanKhong.includes(t.chi)) },
      { code: "DICH_MA",    name: "Dịch Mã",    chi: [tamHop.ma], hitTruyen: truyenChiSet.has(tamHop.ma) },
      { code: "DAO_HOA",    name: "Đào Hoa",    chi: [tamHop.daoHoa], hitTruyen: truyenChiSet.has(tamHop.daoHoa) },
      { code: "HOA_CAI",    name: "Hoa Cái",    chi: [tamHop.hoaCai], hitTruyen: truyenChiSet.has(tamHop.hoaCai) },
      { code: "KIEP_SAT",   name: "Kiếp Sát",   chi: [tamHop.kiepSat], hitTruyen: truyenChiSet.has(tamHop.kiepSat) },
      { code: "LOC_TON",    name: "Lộc Tồn",    chi: [locTon], hitTruyen: truyenChiSet.has(locTon) },
      { code: "DUONG_NHAN", name: "Dương Nhẫn", chi: [duongNhan], hitTruyen: truyenChiSet.has(duongNhan) },
      { code: "NGUYET_DUC", name: "Nguyệt Đức", chi: [nguyetDuc], hitTruyen: false },
      { code: "THIEN_DUC",  name: "Thiên Đức",  chi: [thienDuc], hitTruyen: false }
    ];

    // Đánh giá nhanh 12 Thiên Tướng trong Tam Truyền
    const tuongEval = {
      catCount: [...truyenTuongSet].filter(t => CAT_TUONG.has(t)).length,
      hungCount: [...truyenTuongSet].filter(t => HUNG_TUONG.has(t)).length,
      soTuong: soTruyen ? soTruyen.tuong : null
    };

    // Chấm điểm Dụng Sự (chỉ mang tính tham chiếu nội bộ — cần đối chiếu Hiệp Kỷ & thực địa)
    let baseScore = 50;
    baseScore += tuongEval.catCount * 8;
    baseScore -= tuongEval.hungCount * 7;
    if (thanSat.find(s => s.code === "LOC_TON")?.hitTruyen) baseScore += 8;
    if (thanSat.find(s => s.code === "DICH_MA")?.hitTruyen) baseScore += 6;
    if (thanSat.find(s => s.code === "DUONG_NHAN")?.hitTruyen) baseScore -= 10;
    if (thanSat.find(s => s.code === "KIEP_SAT")?.hitTruyen) baseScore -= 10;
    if (soTruyen && tuanKhong.includes(soTruyen.chi)) baseScore -= 8;
    baseScore = Math.max(0, Math.min(100, baseScore));

    const dungSu = [
      {
        scope: "Lắp dựng nổi / Tiếp khách / Khai trương nhẹ",
        level: baseScore >= 60 ? "Thuận" : baseScore >= 40 ? "Trung bình" : "Cẩn trọng",
        note: "Không chạm sâu địa khí; ưu tiên tránh Dương Nhẫn, Kiếp Sát tại Sơ Truyền."
      },
      {
        scope: "Xuất hành / Giao dịch / Di chuyển",
        level: thanSat.find(s => s.code === "DICH_MA")?.hitTruyen ? "Vượng động" : "Bình hòa",
        note: "Xét thêm xung khắc tuổi và thời tiết thực tế."
      },
      {
        scope: "Cầu tài / Ký kết / Thu chi",
        level: thanSat.find(s => s.code === "LOC_TON")?.hitTruyen ? "Có lộc khí" : "Cần kiểm soát",
        note: "Tránh dồn vốn lớn khi Sơ Truyền lâm Tuần Không chưa xuất không."
      },
      {
        scope: "Động thổ / Khai sơn / Việc lớn chạm mạch",
        level: "Bắt buộc đối chiếu riêng",
        note: "Không dùng riêng Lục Nhâm; cần đối chiếu Hiệp Kỷ (Niên/Nguyệt khắc, Tam Sát) hoặc chuyên gia thực địa."
      }
    ];

    const quyNhanMeta = (ban && ban.meta) ? {
      session: ban.meta.session,
      quyNhanThienChi: ban.meta.quyNhanThienChi,
      quyNhanDiaChi: ban.meta.quyNhanDiaChi,
      tuongDirection: ban.meta.tuongDirection
    } : null;

    return {
      meta: {
        ngayCanChi: ngayCC,
        thangCanChi: thangCC,
        monthChi,
        quyNhan: quyNhanMeta,
        score: baseScore,
        disclaimer: "Tham chiếu cổ pháp nội bộ; việc chạm đất/công trình lớn cần đối chiếu Hiệp Kỷ & thực địa."
      },
      tuongEval,
      thanSat,
      dungSu
    };
  }

  global.LucNhamThanSatDungSu = {
    build,
    compute: build,
    analyze: build,
    LOC_TON_MAP,
    DUONG_NHAN_MAP,
    TAM_HOP_SAT
  };
})(window);
