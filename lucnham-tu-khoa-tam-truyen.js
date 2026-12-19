// lucnham-tu-khoa-tam-truyen.js
// Module Tứ Khóa & Tam Truyền Lục Nhâm (Khóa chuẩn cổ pháp)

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

  // Ký Cung Nhật Can (cổ pháp)
  const KY_CUNG_CAN = {
    "Giáp": "Dần", "Ất": "Thìn", "Bính": "Tỵ",  "Đinh": "Mùi",
    "Mậu":  "Tỵ",  "Kỷ": "Mùi",   "Canh": "Thân","Tân": "Tuất",
    "Nhâm": "Hợi", "Quý": "Sửu"
  };

  // Dương Can (0,2,4,6,8) -> true; Âm Can -> false
  function isYangCan(can) {
    const idx = CAN_10.indexOf(can);
    return idx !== -1 && idx % 2 === 0;
  }

  // Ngũ hành sinh: sinh[A] = B (A sinh B)
  const SINH = { "Mộc": "Hỏa", "Hỏa": "Thổ", "Thổ": "Kim", "Kim": "Thủy", "Thủy": "Mộc" };
  // Ngũ hành khắc: khac[A] = B (A khắc B)
  const KHAC = { "Mộc": "Thổ", "Thổ": "Thủy", "Thủy": "Hỏa", "Hỏa": "Kim", "Kim": "Mộc" };

  // Lục hợp Địa Chi
  const LUC_HOP_CHI = {
    "Tý": "Sửu", "Sửu": "Tý",
    "Dần": "Hợi", "Hợi": "Dần",
    "Mão": "Tuất","Tuất": "Mão",
    "Thìn": "Dậu","Dậu": "Thìn",
    "Tỵ": "Thân", "Thân": "Tỵ",
    "Ngọ": "Mùi", "Mùi": "Ngọ"
  };

  // Dịch Mã theo Tam Hợp cục của Nhật Chi
  const DICH_MA_MAP = {
    "Dần": "Thân", "Ngọ": "Thân", "Tuất": "Thân",
    "Thân": "Dần", "Tý": "Dần",  "Thìn": "Dần",
    "Tỵ": "Hợi",   "Dậu": "Hợi", "Sửu": "Hợi",
    "Hợi": "Tỵ",   "Mão": "Tỵ",  "Mùi": "Tỵ"
  };

  // Tính Tuần Thủ & 2 Chi Tuần Không từ Can Chi Ngày
  function getTuanKhong(canChiText) {
    const parts = (canChiText || "Giáp Tý").trim().split(/\s+/);
    const canIdx = CAN_10.indexOf(parts[0]);
    const chiIdx = CHI_12.indexOf(parts[1]);
    if (canIdx === -1 || chiIdx === -1) {
      return { tuanThu: "Giáp Tý", khong: ["Tuất", "Hợi"] };
    }
    const offset = (chiIdx - canIdx + 12) % 12;
    const tuanThu = `Giáp ${CHI_12[offset]}`;
    const khong1 = CHI_12[(offset + 10) % 12];
    const khong2 = CHI_12[(offset + 11) % 12];
    return { tuanThu, khong: [khong1, khong2] };
  }

  // Quan hệ khắc giữa Hạ (Địa) và Thượng (Thiên):
  // - "tac": Hạ khắc Thượng (Hạ tặc Thượng)
  // - "khac": Thượng khắc Hạ (Thượng khắc Hạ)
  function evalKhac(diaChi, thienChi) {
    const hDia = NGU_HANH_CHI[diaChi];
    const hThien = NGU_HANH_CHI[thienChi];
    if (!hDia || !hThien) return null;
    if (KHAC[hDia] === hThien) return "tac";
    if (KHAC[hThien] === hDia) return "khac";
    return null;
  }

  // Lục Thân tương đối so với hành Nhật Can (lấy từ Ký Cung làm chuẩn tham chiếu)
  function getLucThan(dayHanh, targetHanh) {
    if (!dayHanh || !targetHanh) return "—";
    if (dayHanh === targetHanh) return "Huynh Đệ";
    if (SINH[targetHanh] === dayHanh) return "Phụ Mẫu";
    if (SINH[dayHanh] === targetHanh) return "Tử Tôn";
    if (KHAC[targetHanh] === dayHanh) return "Quan Quỷ";
    if (KHAC[dayHanh] === targetHanh) return "Thê Tài";
    return "—";
  }

  function findThienOnDia(ban, diaChi) {
    const c = ban.lookupByDia ? ban.lookupByDia(diaChi) : null;
    return c ? c.thienChi : diaChi;
  }

  function findTuongOnDia(ban, diaChi) {
    const c = ban.lookupByDia ? ban.lookupByDia(diaChi) : null;
    return c ? (c.thienTuong || null) : null;
  }

  function isXung(chiA, chiB) {
    const a = CHI_12.indexOf(chiA);
    const b = CHI_12.indexOf(chiB);
    return a !== -1 && b !== -1 && Math.abs(a - b) === 6;
  }

  function build(ctx, ban) {
    const ln = (ctx && ctx.lucNham) || {};
    const ngayCC = ln.ngayCanChi || "Giáp Tý";
    const [dayCan, dayChiRaw] = ngayCC.split(/\s+/);
    const dayCanSafe = CAN_10.includes(dayCan) ? dayCan : "Giáp";
    const dayChiSafe = CHI_12.includes(dayChiRaw) ? dayChiRaw : "Tý";

    const kyCung = KY_CUNG_CAN[dayCanSafe] || "Dần";
    const dayYang = isYangCan(dayCanSafe);
    const dayHanh = NGU_HANH_CHI[kyCung];

    // Fallback bàn nếu chưa có ban
    const safeBan = (ban && typeof ban.lookupByDia === "function") ? ban : {
      meta: { shiftSteps: 0 },
      cung: CHI_12.map(chi => ({ diaChi: chi, thienChi: chi, thienTuong: null })),
      lookupByDia(chi) { return { diaChi: chi, thienChi: chi, thienTuong: null }; }
    };

    // 1. Tứ Khóa
    const k1Dia = kyCung;
    const k1Thien = findThienOnDia(safeBan, k1Dia);

    const k2Dia = k1Thien;
    const k2Thien = findThienOnDia(safeBan, k2Dia);

    const k3Dia = dayChiSafe;
    const k3Thien = findThienOnDia(safeBan, k3Dia);

    const k4Dia = k3Thien;
    const k4Thien = findThienOnDia(safeBan, k4Dia);

    const rawKhoa = [
      { id: 1, name: "Nhất Khóa (Can)", dia: k1Dia, thien: k1Thien, isCan: true },
      { id: 2, name: "Nhị Khóa",        dia: k2Dia, thien: k2Thien, isCan: true },
      { id: 3, name: "Tam Khóa (Chi)",  dia: k3Dia, thien: k3Thien, isCan: false },
      { id: 4, name: "Tứ Khóa",        dia: k4Dia, thien: k4Thien, isCan: false }
    ];

    const tuKhoa = rawKhoa.map(k => {
      const relation = evalKhac(k.dia, k.thien);
      return {
        ...k,
        diaHanh: NGU_HANH_CHI[k.dia],
        thienHanh: NGU_HANH_CHI[k.thien],
        tuong: findTuongOnDia(safeBan, k.dia),
        relation // "tac" | "khac" | null
      };
    });

    // 2. Kiểm tra Phục Ngâm / Phản Ngâm / Bát Chuyên / Biệt Trách
    const shiftSteps = (safeBan.meta && typeof safeBan.meta.shiftSteps === "number")
      ? ((safeBan.meta.shiftSteps % 12) + 12) % 12
      : 0;
    const isPhucNgam = shiftSteps === 0;
    const isPhanNgam = shiftSteps === 6;

    const pairs = tuKhoa.map(k => `${k.dia}-${k.thien}`);
    const uniquePairs = new Set(pairs);
    const isBietTrach = uniquePairs.size <= 2; // Khuyết khóa (3-4 khóa trùng nhau)

    // 3. Xác định Sơ Truyền theo cổ pháp
    let cachCuc = "Tặc Khắc";
    let soChi = null;
    let lyDoSo = "";

    const tacList = tuKhoa.filter(k => k.relation === "tac");
    const khacList = tuKhoa.filter(k => k.relation === "khac");

    function pickByBiDungAndTriNhat(list, label) {
      if (list.length === 1) {
        lyDoSo = `${label} duy nhất tại Khóa ${list[0].id}`;
        return list[0].thien;
      }
      // Bỉ Dụng: ưu tiên khóa cùng âm/dương với Nhật Can (xét theo hành Địa bàn/Thiên bàn)
      const biDung = list.filter(k => {
        const h = NGU_HANH_CHI[k.thien];
        const yangH = ["Mộc", "Hỏa", "Thổ"].includes(h);
        return yangH === dayYang;
      });
      const pool = biDung.length ? biDung : list;
      if (pool.length === 1) {
        lyDoSo = `${label} nhiều khóa → Bỉ Dụng chọn Khóa ${pool[0].id}`;
        return pool[0].thien;
      }
      // Tri Nhật: ưu tiên khóa có Địa bàn trùng Nhật Chi (hoặc Ký Cung nếu ngày Dương)
      const triNhat = pool.find(k => dayYang ? k.dia === dayChiSafe : k.dia === kyCung) || pool[0];
      lyDoSo = `${label} nhiều khóa → Bỉ Dụng hòa → Tri Nhật chọn Khóa ${triNhat.id}`;
      return triNhat.thien;
    }

    if (isPhucNgam) {
      cachCuc = "Phục Ngâm";
      if (tacList.length) {
        soChi = pickByBiDungAndTriNhat(tacList, "Phục Ngâm có Tặc");
      } else if (khacList.length) {
        soChi = pickByBiDungAndTriNhat(khacList, "Phục Ngâm có Khắc");
      } else {
        soChi = dayYang ? k1Thien : k3Thien;
        lyDoSo = dayYang ? "Phục Ngâm vô khắc → Nhật Can Thượng" : "Phục Ngâm vô khắc → Nhật Chi Thượng";
      }
    } else if (tacList.length > 0) {
      cachCuc = isPhanNgam ? "Phản Ngâm (Tặc)" : "Tặc Khắc";
      soChi = pickByBiDungAndTriNhat(tacList, "Tặc");
    } else if (khacList.length > 0) {
      cachCuc = isPhanNgam ? "Phản Ngâm (Khắc)" : "Khắc (Hạ vô Tặc)";
      soChi = pickByBiDungAndTriNhat(khacList, "Khắc");
    } else if (isBietTrach) {
      cachCuc = "Biệt Trách";
      soChi = dayYang ? (LUC_HOP_CHI[kyCung] || k1Thien) : (LUC_HOP_CHI[dayChiSafe] || k3Thien);
      lyDoSo = dayYang ? "Biệt Trách dương nhật → Hợp của Ký Cung" : "Biệt Trách âm nhật → Hợp của Nhật Chi";
    } else {
      cachCuc = "Mão Tinh (Hối Khắc)";
      if (dayYang) {
        soChi = findThienOnDia(safeBan, "Dậu");
        lyDoSo = "Vô Tặc/Khắc, Dương nhật → Thiên bàn lâm Dậu";
      } else {
        const cDau = safeBan.cung && safeBan.cung.find(c => c.thienChi === "Dậu");
        soChi = cDau ? cDau.diaChi : "Dậu";
        lyDoSo = "Vô Tặc/Khắc, Âm nhật → Địa bàn có Dậu";
      }
    }

    // 4. Trung Truyền & Mạt Truyền
    let trungChi = findThienOnDia(safeBan, soChi);
    let matChi = findThienOnDia(safeBan, trungChi);

    // Phản Ngâm vô khắc / đặc biệt: nếu trùng lặp thì lấy xung đối
    if (isPhanNgam && trungChi === soChi) {
      const idx = CHI_12.indexOf(soChi);
      trungChi = CHI_12[(idx + 6) % 12];
      matChi = soChi;
    }

    const truyenChiList = [soChi, trungChi, matChi];
    const tamTruyen = truyenChiList.map((chi, i) => {
      const hanh = NGU_HANH_CHI[chi];
      const slot = safeBan.lookupByThien ? safeBan.lookupByThien(chi) : null;
      return {
        step: i + 1,
        label: i === 0 ? "Sơ Truyền" : i === 1 ? "Trung Truyền" : "Mạt Truyền",
        chi,
        hanh,
        lucThan: getLucThan(dayHanh, hanh),
        diaChi: slot ? slot.diaChi : null,
        tuong: slot ? slot.thienTuong : null
      };
    });

    const tk = getTuanKhong(ngayCC);
    const dichMa = DICH_MA_MAP[dayChiSafe] || null;

    return {
      meta: {
        ngayCanChi: ngayCC,
        dayCan: dayCanSafe,
        dayChi: dayChiSafe,
        dayPolarity: dayYang ? "Dương" : "Âm",
        kyCung,
        cachCuc,
        lyDoSo,
        isPhucNgam,
        isPhanNgam,
        isBietTrach,
        tuanThu: tk.tuanThu,
        tuanKhong: tk.khong,
        dichMa
      },
      tuKhoa,
      tamTruyen,
      flags: {
        tacCount: tacList.length,
        khacCount: khacList.length,
        hasXungInTruyen: isXung(soChi, matChi)
      }
    };
  }

  global.LucNhamTuKhoaTamTruyen = {
    build,
    lapKhoa: build,
    compute: build,
    analyze: build,
    getTuanKhong,
    KY_CUNG_CAN,
    DICH_MA_MAP
  };
})(window);
