export type PatientStatus = "registered" | "triaged" | "diagnosed" | "dispensed";

export type Department =
  | "内科"
  | "外科"
  | "儿科"
  | "妇科"
  | "中医科"
  | "火神派";

export interface Patient {
  code: string;
  name: string;
  sex: string;
  idNo: string;
  birth: string;
  age: string;
  phone: string;
  healthDesc: string;
  triageDesc: string;
  symptoms: string;
  department: Department | "";
  roomId: string;
  roomName: string;
  doctorName: string;
  pharmacyId: string;
  pharmacyName: string;
  diagnosis: string;
  notes: string;
  prescription: PrescriptionItem[];
  status: PatientStatus;
  createdAt: string;
  triageAt: string;
  diagnosisAt: string;
  dispensedAt: string;
}

export interface Room {
  id: string;
  department: Department;
  name: string;
  doctor: string;
  limit: number;
}

export interface Pharmacy {
  id: string;
  name: string;
  manager: string;
  contact: string;
}

export interface Medicine {
  id: string;
  code: string;
  name: string;
  type: "中药" | "西药";
  department: Department | "通用";
  stock: number;
  unit: string;
  pharmacyIds?: string[];
}

export interface Staff {
  id: string;
  account: string;
  password: string;
  name: string;
  role:
    | "身份登记台"
    | "签到分诊台"
    | "诊室"
    | "药房"
    | "管理后台";
  phone: string;
  status: "在岗" | "离岗";
  roomId?: string;
  pharmacyId?: string;
}

export interface Desk {
  id: string;
  name: string;
  staff: string;
  sdk: string;
  status: "在线" | "离线";
}

export interface PrescriptionItem {
  medId: string;
  name: string;
  qty: number;
  unit: string;
}

export interface SystemConfig {
  location: string;
  eventDate: string;
  eventTime: string;
  note: string;
  nextCode: number;
  codeLength: number;
}

const STORAGE_KEYS = {
  patients: "yz_patients",
  rooms: "yz_rooms",
  pharmacies: "yz_pharmacies",
  meds: "yz_meds",
  staff: "yz_staff",
  desks: "yz_desks",
  config: "yz_config",
};

const buildDefaultConfig = (): SystemConfig => {
  const now = new Date();
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(now.getDate()).padStart(2, "0")}`;
  return {
    location: "中医扶阳义诊现场",
    eventDate: date,
    eventTime: "09:00-16:30",
    note: "请保存好您的义诊凭证，后续分诊、就医、拿药均需扫码。",
    nextCode: 109,
    codeLength: 6,
  };
};

const buildDefaultPatients = (): Patient[] => {
  const now = new Date();
  const at = (minutes: number) =>
    new Date(now.getTime() - minutes * 60 * 1000).toISOString();
  return [
    {
      code: "000101",
      name: "李明",
      sex: "男",
      idNo: "110101198903070015",
      birth: "1989-03-07",
      age: "37",
      phone: "13800001111",
      healthDesc: "",
      triageDesc: "",
      symptoms: "",
      department: "",
      roomId: "",
      roomName: "",
      doctorName: "",
      pharmacyId: "",
      pharmacyName: "",
      diagnosis: "",
      notes: "",
      prescription: [],
      status: "registered",
      createdAt: at(110),
      triageAt: "",
      diagnosisAt: "",
      dispensedAt: "",
    },
    {
      code: "000102",
      name: "张静",
      sex: "女",
      idNo: "320101199504120024",
      birth: "1995-04-12",
      age: "30",
      phone: "13800002222",
      healthDesc: "",
      triageDesc: "",
      symptoms: "",
      department: "",
      roomId: "",
      roomName: "",
      doctorName: "",
      pharmacyId: "",
      pharmacyName: "",
      diagnosis: "",
      notes: "",
      prescription: [],
      status: "registered",
      createdAt: at(70),
      triageAt: "",
      diagnosisAt: "",
      dispensedAt: "",
    },
    {
      code: "000103",
      name: "王强",
      sex: "男",
      idNo: "410101198801250031",
      birth: "1988-01-25",
      age: "38",
      phone: "13800003333",
      healthDesc: "",
      triageDesc: "长期咳嗽、胸闷",
      symptoms: "咳嗽伴轻微发热",
      department: "内科",
      roomId: "R-IM-1",
      roomName: "内科诊室 1",
      doctorName: "张恒",
      pharmacyId: "",
      pharmacyName: "",
      diagnosis: "",
      notes: "",
      prescription: [],
      status: "triaged",
      createdAt: at(150),
      triageAt: at(55),
      diagnosisAt: "",
      dispensedAt: "",
    },
    {
      code: "000104",
      name: "刘雪",
      sex: "女",
      idNo: "350101199708180048",
      birth: "1997-08-18",
      age: "28",
      phone: "13800004444",
      healthDesc: "",
      triageDesc: "腹部不适、乏力",
      symptoms: "经期紊乱、轻微腹痛",
      department: "妇科",
      roomId: "R-OB-1",
      roomName: "妇科诊室 1",
      doctorName: "钱晗",
      pharmacyId: "",
      pharmacyName: "",
      diagnosis: "",
      notes: "",
      prescription: [],
      status: "triaged",
      createdAt: at(180),
      triageAt: at(40),
      diagnosisAt: "",
      dispensedAt: "",
    },
    {
      code: "000105",
      name: "赵勇",
      sex: "男",
      idNo: "110101198505230013",
      birth: "1985-05-23",
      age: "40",
      phone: "13800005555",
      healthDesc: "",
      triageDesc: "关节疼痛",
      symptoms: "运动后膝盖疼痛",
      department: "外科",
      roomId: "R-SG-1",
      roomName: "外科诊室 1",
      doctorName: "吕梁",
      pharmacyId: "P-WN-1",
      pharmacyName: "西药房 1",
      diagnosis: "轻度关节炎，建议短期消炎止痛。",
      notes: "避免剧烈运动，3天后复诊。",
      prescription: [
        { medId: "M-102", name: "布洛芬", qty: 1, unit: "盒" },
        { medId: "M-103", name: "维生素C", qty: 1, unit: "瓶" },
      ],
      status: "diagnosed",
      createdAt: at(210),
      triageAt: at(80),
      diagnosisAt: at(30),
      dispensedAt: "",
    },
    {
      code: "000106",
      name: "周婷",
      sex: "女",
      idNo: "320101199203140028",
      birth: "1992-03-14",
      age: "34",
      phone: "13800006666",
      healthDesc: "",
      triageDesc: "体虚乏力",
      symptoms: "睡眠欠佳、易疲劳",
      department: "中医科",
      roomId: "R-TCM-1",
      roomName: "中医诊室 1",
      doctorName: "孙沅",
      pharmacyId: "P-CN-1",
      pharmacyName: "中药房 1",
      diagnosis: "气虚体弱，建议温补调理。",
      notes: "晚餐清淡，避免生冷。",
      prescription: [
        { medId: "M-001", name: "黄芪", qty: 20, unit: "g" },
        { medId: "M-002", name: "当归", qty: 15, unit: "g" },
      ],
      status: "diagnosed",
      createdAt: at(260),
      triageAt: at(120),
      diagnosisAt: at(45),
      dispensedAt: "",
    },
    {
      code: "000107",
      name: "钱敏",
      sex: "女",
      idNo: "110101201204050052",
      birth: "2012-04-05",
      age: "13",
      phone: "13800007777",
      healthDesc: "",
      triageDesc: "发热咳嗽",
      symptoms: "咳嗽伴低热",
      department: "儿科",
      roomId: "R-CH-1",
      roomName: "儿科诊室 1",
      doctorName: "周晓",
      pharmacyId: "P-WN-2",
      pharmacyName: "西药房 2",
      diagnosis: "上呼吸道感染。",
      notes: "多饮水，观察体温。",
      prescription: [{ medId: "M-104", name: "复方甘草片", qty: 1, unit: "盒" }],
      status: "dispensed",
      createdAt: at(300),
      triageAt: at(150),
      diagnosisAt: at(60),
      dispensedAt: at(20),
    },
    {
      code: "000108",
      name: "孙乐",
      sex: "男",
      idNo: "340101199911160079",
      birth: "1999-11-16",
      age: "27",
      phone: "13800008888",
      healthDesc: "",
      triageDesc: "腰背酸痛",
      symptoms: "劳累后腰背酸痛",
      department: "火神派",
      roomId: "R-HS-1",
      roomName: "火神派诊室",
      doctorName: "吴火",
      pharmacyId: "P-CN-2",
      pharmacyName: "中药房 2",
      diagnosis: "寒湿痹阻，建议温补。",
      notes: "注意保暖，避免久坐。",
      prescription: [
        { medId: "M-003", name: "熟地黄", qty: 15, unit: "g" },
        { medId: "M-004", name: "党参", qty: 10, unit: "g" },
      ],
      status: "dispensed",
      createdAt: at(340),
      triageAt: at(190),
      diagnosisAt: at(90),
      dispensedAt: at(10),
    },
  ];
};

const DEFAULT_ROOMS: Room[] = [
  { id: "R-IM-1", department: "内科", name: "内科诊室 1", doctor: "张恒", limit: 20 },
  { id: "R-IM-2", department: "内科", name: "内科诊室 2", doctor: "赵敏", limit: 18 },
  { id: "R-SG-1", department: "外科", name: "外科诊室 1", doctor: "吕梁", limit: 16 },
  { id: "R-CH-1", department: "儿科", name: "儿科诊室 1", doctor: "周晓", limit: 20 },
  { id: "R-OB-1", department: "妇科", name: "妇科诊室 1", doctor: "钱晗", limit: 16 },
  { id: "R-TCM-1", department: "中医科", name: "中医诊室 1", doctor: "孙沅", limit: 22 },
  { id: "R-HS-1", department: "火神派", name: "火神派诊室", doctor: "吴火", limit: 18 },
];

const DEFAULT_PHARMACIES: Pharmacy[] = [
  { id: "P-CN-1", name: "中药房 1", manager: "李倩", contact: "13800001234" },
  { id: "P-CN-2", name: "中药房 2", manager: "陈琳", contact: "13800002233" },
  { id: "P-WN-1", name: "西药房 1", manager: "郑宇", contact: "13800004567" },
  { id: "P-WN-2", name: "西药房 2", manager: "韩雨", contact: "13800005678" },
  { id: "P-WN-3", name: "西药房 3", manager: "周峰", contact: "13800006789" },
];

const DEFAULT_MEDS: Medicine[] = [
  {
    id: "M-001",
    code: "CN001",
    name: "黄芪",
    type: "中药",
    department: "中医科",
    stock: 120,
    unit: "g",
    pharmacyIds: ["P-CN-1", "P-CN-2"],
  },
  {
    id: "M-002",
    code: "CN002",
    name: "当归",
    type: "中药",
    department: "中医科",
    stock: 86,
    unit: "g",
    pharmacyIds: ["P-CN-1", "P-CN-2"],
  },
  {
    id: "M-003",
    code: "CN003",
    name: "熟地黄",
    type: "中药",
    department: "火神派",
    stock: 40,
    unit: "g",
    pharmacyIds: ["P-CN-2"],
  },
  {
    id: "M-004",
    code: "CN004",
    name: "党参",
    type: "中药",
    department: "通用",
    stock: 75,
    unit: "g",
    pharmacyIds: ["P-CN-1", "P-CN-2"],
  },
  {
    id: "M-005",
    code: "CN005",
    name: "川芎",
    type: "中药",
    department: "通用",
    stock: 64,
    unit: "g",
    pharmacyIds: ["P-CN-1"],
  },
  {
    id: "M-006",
    code: "CN006",
    name: "白芍",
    type: "中药",
    department: "通用",
    stock: 58,
    unit: "g",
    pharmacyIds: ["P-CN-2"],
  },
  {
    id: "M-101",
    code: "WN101",
    name: "阿莫西林",
    type: "西药",
    department: "内科",
    stock: 65,
    unit: "盒",
    pharmacyIds: ["P-WN-1", "P-WN-2", "P-WN-3"],
  },
  {
    id: "M-102",
    code: "WN102",
    name: "布洛芬",
    type: "西药",
    department: "外科",
    stock: 52,
    unit: "盒",
    pharmacyIds: ["P-WN-1", "P-WN-2"],
  },
  {
    id: "M-103",
    code: "WN103",
    name: "维生素C",
    type: "西药",
    department: "通用",
    stock: 98,
    unit: "瓶",
    pharmacyIds: ["P-WN-1", "P-WN-2", "P-WN-3"],
  },
  {
    id: "M-104",
    code: "WN104",
    name: "复方甘草片",
    type: "西药",
    department: "通用",
    stock: 80,
    unit: "盒",
    pharmacyIds: ["P-WN-2", "P-WN-3"],
  },
  {
    id: "M-105",
    code: "WN105",
    name: "葡萄糖注射液",
    type: "西药",
    department: "内科",
    stock: 36,
    unit: "瓶",
    pharmacyIds: ["P-WN-3"],
  },
];

const DEFAULT_STAFF: Staff[] = [
  {
    id: "S-001",
    account: "reg01",
    password: "123456",
    name: "王珊",
    role: "身份登记台",
    phone: "13600001234",
    status: "在岗",
  },
  {
    id: "S-002",
    account: "triage01",
    password: "123456",
    name: "刘婷",
    role: "签到分诊台",
    phone: "13600004567",
    status: "在岗",
  },
  {
    id: "S-003",
    account: "doc01",
    password: "123456",
    name: "张恒",
    role: "诊室",
    phone: "13600007890",
    status: "在岗",
    roomId: "R-IM-1",
  },
  {
    id: "S-004",
    account: "doc02",
    password: "123456",
    name: "赵敏",
    role: "诊室",
    phone: "13600007891",
    status: "在岗",
    roomId: "R-IM-2",
  },
  {
    id: "S-005",
    account: "pharm01",
    password: "123456",
    name: "李倩",
    role: "药房",
    phone: "13600001111",
    status: "在岗",
    pharmacyId: "P-CN-1",
  },
  {
    id: "S-006",
    account: "pharm02",
    password: "123456",
    name: "郑宇",
    role: "药房",
    phone: "13600001112",
    status: "在岗",
    pharmacyId: "P-WN-1",
  },
  {
    id: "S-007",
    account: "admin01",
    password: "123456",
    name: "王璐",
    role: "管理后台",
    phone: "13600002222",
    status: "在岗",
  },
];

const DEFAULT_DESKS: Desk[] = [
  { id: "D-01", name: "签到台 A", staff: "刘婷", sdk: "SDK-36669", status: "在线" },
  { id: "D-02", name: "签到台 B", staff: "待分配", sdk: "SDK-36669", status: "离线" },
];

const isBrowser = () => typeof window !== "undefined";

const safeGet = <T,>(key: string, fallback: T): T => {
  if (!isBrowser()) return fallback;
  const raw = localStorage.getItem(key);
  if (!raw) {
    localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
};

const safeSet = (key: string, value: unknown) => {
  if (!isBrowser()) return;
  localStorage.setItem(key, JSON.stringify(value));
};

export const seedMockData = () => {
  if (!isBrowser()) return;
  if (!localStorage.getItem(STORAGE_KEYS.config)) {
    safeSet(STORAGE_KEYS.config, buildDefaultConfig());
  }
  if (!localStorage.getItem(STORAGE_KEYS.rooms)) {
    safeSet(STORAGE_KEYS.rooms, DEFAULT_ROOMS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.pharmacies)) {
    safeSet(STORAGE_KEYS.pharmacies, DEFAULT_PHARMACIES);
  }
  if (!localStorage.getItem(STORAGE_KEYS.meds)) {
    safeSet(STORAGE_KEYS.meds, DEFAULT_MEDS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.staff)) {
    safeSet(STORAGE_KEYS.staff, DEFAULT_STAFF);
  }
  if (!localStorage.getItem(STORAGE_KEYS.desks)) {
    safeSet(STORAGE_KEYS.desks, DEFAULT_DESKS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.patients)) {
    safeSet(STORAGE_KEYS.patients, buildDefaultPatients());
  }
};

export const getConfig = () =>
  safeGet<SystemConfig>(STORAGE_KEYS.config, buildDefaultConfig());
export const saveConfig = (config: SystemConfig) =>
  safeSet(STORAGE_KEYS.config, config);

export const getPatients = () =>
  safeGet<Patient[]>(STORAGE_KEYS.patients, []);
export const savePatients = (patients: Patient[]) =>
  safeSet(STORAGE_KEYS.patients, patients);

export const getRooms = () => safeGet<Room[]>(STORAGE_KEYS.rooms, DEFAULT_ROOMS);
export const saveRooms = (rooms: Room[]) => safeSet(STORAGE_KEYS.rooms, rooms);

export const getPharmacies = () =>
  safeGet<Pharmacy[]>(STORAGE_KEYS.pharmacies, DEFAULT_PHARMACIES);
export const savePharmacies = (items: Pharmacy[]) =>
  safeSet(STORAGE_KEYS.pharmacies, items);

export const getMedicines = () =>
  safeGet<Medicine[]>(STORAGE_KEYS.meds, DEFAULT_MEDS);
export const saveMedicines = (items: Medicine[]) =>
  safeSet(STORAGE_KEYS.meds, items);

export const getStaff = () => safeGet<Staff[]>(STORAGE_KEYS.staff, DEFAULT_STAFF);
export const saveStaff = (items: Staff[]) => safeSet(STORAGE_KEYS.staff, items);

export const getDesks = () => safeGet<Desk[]>(STORAGE_KEYS.desks, DEFAULT_DESKS);
export const saveDesks = (items: Desk[]) => safeSet(STORAGE_KEYS.desks, items);

export const generatePatientCode = () => {
  const config = getConfig();
  const code = String(config.nextCode).padStart(config.codeLength, "0");
  const nextConfig = { ...config, nextCode: config.nextCode + 1 };
  saveConfig(nextConfig);
  return code;
};

export const upsertPatient = (patient: Patient) => {
  const list = getPatients();
  const index = list.findIndex((item) => item.code === patient.code);
  if (index >= 0) {
    list[index] = patient;
  } else {
    list.unshift(patient);
  }
  savePatients(list);
  return list;
};

export const maskName = (value: string) => {
  if (!value) return "";
  if (value.length === 1) return `${value}*`;
  return `${value.slice(0, 1)}${"*".repeat(value.length - 2)}${value.slice(-1)}`;
};

export const maskId = (value: string) => {
  if (!value) return "";
  if (value.length <= 8) return `${value.slice(0, 2)}****${value.slice(-2)}`;
  return `${value.slice(0, 4)}****${value.slice(-4)}`;
};

export const computeAge = (birth: string) => {
  if (!birth) return "";
  const date = new Date(birth);
  if (Number.isNaN(date.getTime())) return "";
  const now = new Date();
  let age = now.getFullYear() - date.getFullYear();
  const month = now.getMonth() - date.getMonth();
  if (month < 0 || (month === 0 && now.getDate() < date.getDate())) {
    age -= 1;
  }
  return age >= 0 ? String(age) : "";
};

export const parseIdCard = (idNo: string) => {
  const value = idNo.trim();
  if (value.length !== 18) return { birth: "", sex: "", age: "" };
  const birth = `${value.slice(6, 10)}-${value.slice(10, 12)}-${value.slice(
    12,
    14
  )}`;
  const sexFlag = Number(value.slice(16, 17));
  const sex = Number.isNaN(sexFlag) ? "" : sexFlag % 2 === 1 ? "男" : "女";
  return { birth, sex, age: computeAge(birth) };
};

export const parseQrPayload = (raw: string) => {
  if (!raw) return "";
  try {
    const payload = JSON.parse(raw);
    if (payload?.code) return String(payload.code);
    if (payload?.patientCode) return String(payload.patientCode);
  } catch {
    return raw.trim();
  }
  return raw.trim();
};

export const formatTime = (value: string) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(date.getDate()).padStart(2, "0")} ${String(
    date.getHours()
  ).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
};
