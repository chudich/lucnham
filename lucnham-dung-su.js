// lucnham-dung-su.js
// Module cuối: Lọc Dụng Sự, Gợi Ý Khung Giờ & Kết Nối Hub Lục Nhâm

(function (global) {
  const CHI_12 = ["Tý","Sửu","Dần","Mão","Thìn","Tỵ","Ngọ","Mùi","Thân","Dậu","Tuất","Hợi"];
  const CAN_10 = ["Giáp","Ất","Bính","Đinh","Mậu","Kỷ","Canh","Tân","Nhâm","Quý"];

  // Bảng Lục Hợp & Tam Hợp để chấm độ êm của khung giờ trong ngày
  const LUC_HOP = {
    "Tý": "Sửu", "Sửu": "Tý",
    "Dần": "Hợi", "Hợi": "Dần",
    "Mão": "Tuất","Tuất": "Mão",
    "Thìn": "Dậu","Dậu": "Thìn",
    "Tỵ": "Thân", "Thân": "Tỵ",
    "Ngọ": "Mùi", "Mùi": "Ngọ"
  };

  const TAM_HOP = {
    "Dần": ["Ngọ", "Tuất"], "Ngọ": ["Dần", "Tuất"], "Tuất": ["Dần", "Ngọ"],
    "Thân": ["Tý", "Thìn"],  "Tý": ["Thân", "Thìn"],  "Thìn": ["Thân", "Tý"],
    "Tỵ": ["Dậu", "Sửu"],    "Dậu": ["Tỵ", "Sửu"],    "Sửu": ["Tỵ", "Dậu"],
    "Hợi": ["Mão", "Mùi"],   "Mão": ["Hợi", "Mùi"],   "Mùi": ["Hợi", "Mão"]
  };

  const XUNG_CHI = {
    "Tý": "Ngọ", "Ngọ": "Tý",
    "Sửu": "Mùi","Mùi": "Sửu",
    "Dần": "Thân","Thân": "Dần",
    "Mão": "Dậu","Dậu": "Mão",
    "Thìn": "Tuất","Tuất": "Thìn",
    "Tỵ": "Hợi","Hợi": "Tỵ"
  };

  const SCOPE_CATALOG = [
    {
      id: "noi-tro-tiep-khach",
      label: "Lắp dựng nổi / Tiếp khách / Khai trương nhẹ",
      hubCategory: "dung-su",
      mode: "light",
      requiresSiteCheck: false
    },
    {
      id: "xuat-hanh-giao-dich",
      label: "Xuất hành / Giao dịch / Di chuyển",
      hubCategory: "lich",
      mode: "motion",
      requiresSiteCheck: false
    },
    {
      id: "tai-chinh-ky-ket",
      label: "Cầu tài / Ký kết / Thu chi",
      hubCategory: "dich-ly",
      mode: "finance",
      requiresSiteCheck: false
    },
    {
      id: "cham-dat-cong-trinh",
      label: "Động thổ / Khai sơn / Việc lớn chạm mạch",
      hubCategory: "phong-thuy",
      mode: "heavy",
      requiresSiteCheck: true
    }
  ];

  function scoreHourFrame(frame, dayChi, tuanKhong, dichMa, nguyetTuongChi) {
    const chi = frame.chi;
    let score = 50;
    const reasons = [];

    if (LUC_HOP[dayChi] === chi) { score += 18; reasons.push("Nhị hợp ngày"); }
    if ((TAM_HOP[dayChi] || []).includes(chi)) { score += 14; reasons.push("Tam hợp ngày"); }
    if (dichMa === chi) { score += 12; reasons.push("Dịch Mã"); }
    if (nguyetTuongChi && LUC_HOP[nguyetTuongChi] === chi) { score += 8; reasons.push("Hợp Nguyệt Tướng"); }

    if (XUNG_CHI[dayChi] === chi) { score -= 24; reasons.push("Xung ngày"); }
    if (Array.isArray(tuanKhong) && tuanKhong.includes(chi)) { score -= 16; reasons.push("Tuần Không"); }

    const clamped = Math.max(0, Math.min(100, score));
    const rating = clamped >= 72 ? "Thuận" : clamped >= 48 ? "Bình hòa" : "Tránh";
    return {
      chi,
      range: frame.range,
      score: clamped,
      rating,
      reasons
    };
  }

  function build(ctx, ban, khoa, thanSatData) {
    const duong = (ctx && ctx.duong) || { day: 20, month: 12, year: 2026 };
    const ln = (ctx && ctx.lucNham) || {};
    const ngayCC = ln.ngayCanChi || "Giáp Tý";
    const [, dayChiRaw] = ngayCC.split(/\s+/);
    const dayChi = CHI_12.includes(dayChiRaw) ? dayChiRaw : "Tý";

    const khoaMeta = (khoa && khoa.meta) || {};
    const tuanKhong = Array.isArray(khoaMeta.tuanKhong) ? khoaMeta.tuanKhong : ["Tuất", "Hợi"];
    const dichMa = khoaMeta.dichMa || null;
    const cachCuc = khoaMeta.cachCuc || "—";
    const nguyetTuongChi = (ln.nguyetTuong && ln.nguyetTuong.chi) || null;

    const baseScore = (thanSatData && thanSatData.meta && typeof thanSatData.meta.score === "number")
      ? thanSatData.meta.score
      : 50;

    const satHits = new Set(
      ((thanSatData && thanSatData.thanSat) || [])
        .filter(s => s.hitTruyen)
        .map(s => s.code)
    );

    const hasTransition = Array.isArray(ctx && ctx.transitions) && ctx.transitions.length > 0;

    // 1. Đánh giá từng phạm vi Dụng Sự
    const recommendations = SCOPE_CATALOG.map(sc => {
      if (sc.requiresSiteCheck) {
        return {
          ...sc,
          status: "Bắt buộc đối chiếu riêng",
          confidence: "Cảnh báo",
          advice: "Không dùng riêng Lục Nhâm; cần đối chiếu Hiệp Kỷ (Niên/Nguyệt khắc, Tam Sát) hoặc khảo sát thực địa."
        };
      }

      let adj = baseScore;
      const notes = [];

      if (sc.mode === "motion") {
        if (satHits.has("DICH_MA")) { adj += 12; notes.push("Dịch Mã nhập truyền"); }
        if (khoaMeta.isPhanNgam) { adj -= 12; notes.push("Phản Ngâm biến động mạnh"); }
      } else if (sc.mode === "finance") {
        if (satHits.has("LOC_TON")) { adj += 14; notes.push("Lộc Tồn nhập truyền"); }
        if (satHits.has("TUAN_KHONG")) { adj -= 12; notes.push("Sơ/Truyền chạm Tuần Không"); }
      } else if (sc.mode === "light") {
        if (satHits.has("DUONG_NHAN")) { adj -= 12; notes.push("Tránh Dương Nhẫn"); }
        if (satHits.has("KIEP_SAT")) { adj -= 12; notes.push("Tránh Kiếp Sát"); }
      }

      if (hasTransition) {
        adj -= 6;
        notes.push("Ngày có giao Tiết/Khí");
      }

      adj = Math.max(0, Math.min(100, adj));
      const status = adj >= 65 ? "Thuận" : adj >= 42 ? "Trung bình" : "Cẩn trọng";

      return {
        ...sc,
        score: adj,
        status,
        advice: notes.length ? notes.join("; ") : "Khí trường tương đối cân bằng."
      };
    });

    // 2. Xếp hạng 12 khung giờ trong ngày
    const frames = (global.LunarLucNhamCore && Array.isArray(global.LunarLucNhamCore.GIO_FRAMES))
      ? global.LunarLucNhamCore.GIO_FRAMES
      : CHI_12.map((chi, i) => ({ chi, range: `${((i * 2 + 23) % 24).toString().padStart(2, "0")}:00–${((i * 2 + 24) % 24).toString().padStart(2, "0")}:59` }));

    const hourRanking = frames
      .map(f => scoreHourFrame(f, dayChi, tuanKhong, dichMa, nguyetTuongChi))
      .sort((a, b) => b.score - a.score);

    const bestHours = hourRanking.filter(h => h.rating === "Thuận").slice(0, 4);
    const avoidHours = hourRanking.filter(h => h.rating === "Tránh");

    // 3. Tóm tắt 1 dòng cho Hub
    const overallStatus = baseScore >= 65 ? "Khá thuận (việc nhẹ)" : baseScore >= 42 ? "Bình hòa (chọn giờ kỹ)" : "Nên hạn chế việc lớn";

    return {
      meta: {
        date: `${duong.day}/${duong.month}/${duong.year}`,
        ngayCanChi: ngayCC,
        cachCuc,
        baseScore,
        overallStatus,
        hasTransition,
        disclaimer: "Chỉ mang tính tham chiếu Lục Nhâm; không thay thế khảo sát thực địa hay đối chiếu Hiệp Kỷ."
      },
      recommendations,
      bestHours,
      avoidHours,
      hourRanking
    };
  }

  global.LucNhamDungSu = {
    build,
    recommend: build,
    compute: build,
    analyze: build,
    SCOPE_CATALOG
  };
})(window);
