import { Staff, getStaff } from "@/lib/mockStore";

const STORAGE_KEY = "yz_session";

export interface Session {
  id: string;
  name: string;
  role: Staff["role"];
  account: string;
  roomId?: string;
  pharmacyId?: string;
}

const isBrowser = () => typeof window !== "undefined";

const normalizeAccount = (staff: Staff) =>
  staff.account || staff.phone || staff.name;

const normalizePassword = (staff: Staff) => staff.password || "123456";

export const getSession = (): Session | null => {
  if (!isBrowser()) return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Session;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
};

export const setSession = (session: Session) => {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
};

export const clearSession = () => {
  if (!isBrowser()) return;
  localStorage.removeItem(STORAGE_KEY);
};

export const loginWithCredentials = (
  account: string,
  password: string,
  role?: Staff["role"]
) => {
  const list = getStaff();
  const staff = list.find(
    (item) => normalizeAccount(item) === account.trim()
  );
  if (!staff) {
    return { ok: false, message: "账号不存在，请联系管理员。" };
  }
  // 管理员可以登录所有端，其他角色必须匹配
  if (role && staff.role !== role && staff.role !== "管理后台") {
    return { ok: false, message: "账号角色不匹配，请确认登录入口。" };
  }
  if (normalizePassword(staff) !== password) {
    return { ok: false, message: "密码错误，请重试。" };
  }
  const session: Session = {
    id: staff.id,
    name: staff.name,
    role: staff.role,
    account: normalizeAccount(staff),
    roomId: staff.roomId,
    pharmacyId: staff.pharmacyId,
  };
  setSession(session);
  return { ok: true, session };
};
