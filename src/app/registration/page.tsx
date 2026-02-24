"use client";

import { useEffect, useMemo, useState } from "react";
import Icon from "@/components/Icon";
import LoginPanel from "@/components/LoginPanel";
import { Session, clearSession, getSession } from "@/lib/auth";
import {
  Patient,
  computeAge,
  formatTime,
  generatePatientCode,
  getConfig,
  getPatients,
  maskId,
  maskName,
  parseIdCard,
  seedMockData,
  upsertPatient,
} from "@/lib/mockStore";

const emptyForm = {
  name: "",
  sex: "",
  idNo: "",
  birth: "",
  age: "",
  phone: "",
};

const mockCards = [
  {
    name: "李明",
    sex: "男",
    idNo: "110101198903070015",
  },
  {
    name: "张静",
    sex: "女",
    idNo: "320101199504120024",
  },
  {
    name: "王强",
    sex: "男",
    idNo: "410101198801250031",
  },
  {
    name: "刘雪",
    sex: "女",
    idNo: "350101199708180048",
  },
];

function safeParse(message: string) {
  try {
    return JSON.parse(message);
  } catch {
    return null;
  }
}

function mapIdCard(payload: Record<string, any>) {
  const body = payload?.body ?? payload ?? {};
  return {
    name: body.name || body.pName || body.Name || "",
    sex: body.sex || body.pSex || body.Sex || "",
    birth: body.birth || body.pBirth || body.Birth || "",
    idNo: body.idNo || body.pCertNo || body.ID || body.IdNo || "",
  };
}

const withinRange = (
  value: string,
  startDate: string,
  endDate: string,
  startTime: string,
  endTime: string
) => {
  if (!value) return false;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return true;
  const start = startDate
    ? new Date(`${startDate}T${startTime || "00:00"}`)
    : null;
  const end = endDate
    ? new Date(`${endDate}T${endTime || "23:59"}`)
    : null;
  if (start && date < start) return false;
  if (end && date > end) return false;
  return true;
};

export default function RegistrationPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState("模拟读卡可用");
  const [raw, setRaw] = useState<string>("");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [config, setConfig] = useState(() => getConfig());
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [qrPayload, setQrPayload] = useState("");
  const [currentCode, setCurrentCode] = useState("");
  const [issuedAt, setIssuedAt] = useState("");
  const [activeTab, setActiveTab] = useState<"form" | "list">("form");
  const [filter, setFilter] = useState({
    keyword: "",
    startDate: "",
    endDate: "",
    startTime: "",
    endTime: "",
    sort: "desc",
  });

  useEffect(() => {
    seedMockData();
    setPatients(getPatients());
    setConfig(getConfig());
    const existing = getSession();
    // 允许"身份登记台"和"管理后台"角色登录
    setSession(existing?.role === "身份登记台" || existing?.role === "管理后台" ? existing : null);
  }, []);

  useEffect(() => {
    if (!form.idNo) return;
    const parsed = parseIdCard(form.idNo);
    if (parsed.birth && parsed.birth !== form.birth) {
      setForm((prev) => ({ ...prev, birth: parsed.birth }));
    }
    if (parsed.sex && parsed.sex !== form.sex) {
      setForm((prev) => ({ ...prev, sex: parsed.sex }));
    }
    if (parsed.age && parsed.age !== form.age) {
      setForm((prev) => ({ ...prev, age: parsed.age }));
    }
  }, [form.idNo, form.birth, form.sex, form.age]);

  useEffect(() => {
    if (!form.birth) return;
    const age = computeAge(form.birth);
    if (age && age !== form.age) {
      setForm((prev) => ({ ...prev, age }));
    }
  }, [form.birth, form.age]);

  const updateField = (key: keyof typeof emptyForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const applyMockCard = (bizcode: string) => {
    const card = mockCards[Math.floor(Math.random() * mockCards.length)];
    const parsed = parseIdCard(card.idNo);
    const payload = {
      bizcode,
      body: { ...card, ...parsed },
      message: "模拟读卡返回",
    };
    setRaw(JSON.stringify(payload, null, 2));
    setForm((prev) => ({
      ...prev,
      ...card,
      birth: parsed.birth,
      sex: parsed.sex,
      age: parsed.age,
    }));
    setStatus("模拟读卡完成");
  };

  const callReader = (bizcode: string) => {
    setStatus("连接读卡服务...");
    setRaw("");
    let handled = false;

    try {
      const ws = new WebSocket("ws://127.0.0.1:36669/");
      ws.onopen = () => {
        const payload = {
          bizcode,
          body:
            bizcode === "2001"
              ? { iType: "0", pPhotoPath: "d:/zp.bmp" }
              : { iType: "3" },
        };
        ws.send(JSON.stringify(payload));
        setStatus("已发送读卡指令");
      };
      ws.onmessage = (evt) => {
        const parsed = safeParse(evt.data);
        setRaw(parsed ? JSON.stringify(parsed, null, 2) : String(evt.data));
        if (parsed) {
          const mapped = mapIdCard(parsed);
          const parsedId = mapped.idNo ? parseIdCard(mapped.idNo) : null;
          setForm((prev) => ({
            ...prev,
            ...mapped,
            birth: parsedId?.birth || mapped.birth || prev.birth,
            sex: parsedId?.sex || mapped.sex || prev.sex,
            age: parsedId?.age || prev.age,
          }));
        }
        handled = true;
        setStatus("读卡完成");
        ws.close();
      };
      ws.onerror = () => {
        if (!handled) applyMockCard(bizcode);
      };
      ws.onclose = () => {
        if (!handled) applyMockCard(bizcode);
      };
    } catch {
      applyMockCard(bizcode);
    }
  };

  const handleGenerateVoucher = async () => {
    // 必填项验证
    if (!form.name.trim()) {
      setStatus("请填写患者姓名");
      return;
    }
    if (!form.idNo.trim()) {
      setStatus("请填写身份证号");
      return;
    }
    if (form.idNo.trim().length !== 18) {
      setStatus("身份证号必须为18位");
      return;
    }
    if (!/^\d{17}[\dXx]$/.test(form.idNo.trim())) {
      setStatus("身份证号格式不正确");
      return;
    }
    if (form.phone.trim() && !/^1\d{10}$/.test(form.phone.trim())) {
      setStatus("请输入正确的手机号码（11位）");
      return;
    }

    const now = new Date();
    const code = generatePatientCode();
    const patient: Patient = {
      code,
      name: form.name.trim(),
      sex: form.sex,
      idNo: form.idNo.trim(),
      birth: form.birth,
      age: form.age,
      phone: form.phone.trim(),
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
      createdAt: now.toISOString(),
      triageAt: "",
      diagnosisAt: "",
      dispensedAt: "",
    };

    const list = upsertPatient(patient);
    setPatients(list);
    setConfig(getConfig());
    setCurrentCode(code);
    setIssuedAt(now.toISOString());

    const payload = JSON.stringify({ code, issuedAt: now.toISOString() });
    setQrPayload(payload);
    try {
      const QRCode = (await import("qrcode")).default;
      const url = await QRCode.toDataURL(payload, { margin: 1, width: 280 });
      setQrDataUrl(url);
    } catch {
      setQrDataUrl("");
    }
  };

  const pendingCount = useMemo(
    () => patients.filter((item) => item.status === "registered").length,
    [patients]
  );

  const previewInfo = useMemo(
    () => ({
      "义诊编号": currentCode || "生成后显示",
      "患者姓名": maskName(form.name) || "—",
      "身份证号": maskId(form.idNo) || "—",
      "患者性别": form.sex || "—",
      "出生日期": form.birth || "—",
      "患者年龄": form.age || "—",
      "联系电话": form.phone || "—",
      "生成时间": issuedAt ? new Date(issuedAt).toLocaleString() : "—",
    }),
    [form, currentCode, issuedAt]
  );

  const listData = useMemo(() => {
    const filtered = patients.filter((item) => {
      if (
        filter.keyword &&
        !item.name.includes(filter.keyword) &&
        !item.code.includes(filter.keyword)
      ) {
        return false;
      }
      if (
        filter.startDate ||
        filter.endDate ||
        filter.startTime ||
        filter.endTime
      ) {
        return withinRange(
          item.createdAt,
          filter.startDate,
          filter.endDate,
          filter.startTime,
          filter.endTime
        );
      }
      return true;
    });
    return filtered.sort((a, b) =>
      filter.sort === "asc"
        ? a.createdAt.localeCompare(b.createdAt)
        : b.createdAt.localeCompare(a.createdAt)
    );
  }, [patients, filter]);

  if (!session) {
    return (
      <LoginPanel
        role="身份登记台"
        title="身份登记工作台"
        description="使用账号密码登录后进行刷卡登记与义诊凭证打印。"
        onAuthed={setSession}
      />
    );
  }

  return (
    <div className="space-y-6">
      <section className="panel rounded-3xl p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="section-title text-2xl font-semibold">身份登记台</h1>
            <p className="text-sm text-[var(--muted)]">
              刷卡读取或手动录入患者信息，生成义诊凭证并打印。
            </p>
            <p className="mt-2 text-xs text-neutral-500">
              当前操作员：{session.name}（{session.account}）
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="stat-card">
              <p className="text-xs text-neutral-500">今日登记</p>
              <p className="mt-1 text-lg font-semibold text-neutral-900">
                {patients.length}
              </p>
            </div>
            <div className="stat-card">
              <p className="text-xs text-neutral-500">待分诊</p>
              <p className="mt-1 text-lg font-semibold text-neutral-900">
                {pendingCount}
              </p>
            </div>
            <div className="stat-card">
              <p className="text-xs text-neutral-500">读卡状态</p>
              <p className="mt-1 text-sm font-semibold text-neutral-900">
                {status}
              </p>
            </div>
            <button
              className="rounded-full border border-neutral-200 px-4 py-2 text-xs font-semibold text-neutral-600"
              onClick={() => {
                clearSession();
                setSession(null);
              }}
            >
              切换账号
            </button>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        <button
          className={`tab-chip ${activeTab === "form" ? "tab-chip-active" : ""}`}
          onClick={() => setActiveTab("form")}
        >
          <span className="inline-flex items-center gap-2">
            <Icon name="id-card" className="h-4 w-4" />
            登记办理
          </span>
        </button>
        <button
          className={`tab-chip ${activeTab === "list" ? "tab-chip-active" : ""}`}
          onClick={() => setActiveTab("list")}
        >
          <span className="inline-flex items-center gap-2">
            <Icon name="list" className="h-4 w-4" />
            登记列表
          </span>
        </button>
      </div>

      {activeTab === "form" ? (
        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside className="space-y-4">
            <div className="sidebar-card">
              <p className="text-xs font-semibold text-neutral-500">工作流程</p>
              <ul className="mt-3 space-y-2 text-sm text-neutral-700">
                <li>1. 刷卡或手动录入</li>
                <li>2. 生成义诊凭证</li>
                <li>3. 预览并打印</li>
              </ul>
            </div>
            <div className="sidebar-card">
              <p className="text-xs font-semibold text-neutral-500">快速操作</p>
              <div className="mt-3 flex flex-col gap-2">
                <button
                  className="rounded-full bg-[var(--accent-3)] px-4 py-2 text-sm font-semibold text-white"
                  onClick={() => callReader("2001")}
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon name="id-card" className="h-4 w-4" />
                    读身份证
                  </span>
                </button>
                <button
                  className="rounded-full border border-[var(--accent-3)]/40 px-4 py-2 text-sm font-semibold text-[var(--accent-3)]"
                  onClick={() => callReader("1001")}
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon name="scan" className="h-4 w-4" />
                    读社保卡
                  </span>
                </button>
                <button
                  className="rounded-full border border-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-700"
                  onClick={() => setForm(emptyForm)}
                >
                  清空录入
                </button>
              </div>
            </div>
          </aside>

          <div className="space-y-6">
            <section className="panel rounded-3xl p-6">
              <h2 className="section-title text-lg font-semibold">患者信息录入</h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <label className="space-y-1 text-sm">
                  <span className="text-neutral-700">姓名</span>
                  <input
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 px-3 py-2"
                    placeholder="患者姓名"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="text-neutral-700">性别</span>
                  <select
                    value={form.sex}
                    onChange={(e) => updateField("sex", e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 px-3 py-2"
                  >
                    <option value="">请选择</option>
                    <option value="男">男</option>
                    <option value="女">女</option>
                    <option value="未知">未知</option>
                  </select>
                </label>
                <label className="space-y-1 text-sm">
                  <span className="text-neutral-700">身份证号</span>
                  <input
                    value={form.idNo}
                    onChange={(e) => updateField("idNo", e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 px-3 py-2"
                    placeholder="身份证号码"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="text-neutral-700">出生日期</span>
                  <input
                    value={form.birth}
                    onChange={(e) => updateField("birth", e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 px-3 py-2"
                    placeholder="YYYY-MM-DD"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="text-neutral-700">年龄（自动计算）</span>
                  <input
                    value={form.age}
                    readOnly
                    className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2"
                    placeholder="自动计算"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="text-neutral-700">联系电话</span>
                  <input
                    value={form.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 px-3 py-2"
                    placeholder="工作人员手动录入"
                  />
                </label>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  className="rounded-full bg-neutral-900 px-5 py-2 text-sm font-semibold text-white"
                  onClick={handleGenerateVoucher}
                >
                  生成义诊凭证
                </button>
                <button
                  className="rounded-full border border-neutral-200 px-5 py-2 text-sm font-semibold text-neutral-700"
                  onClick={() => setForm(emptyForm)}
                >
                  清空录入
                </button>
              </div>
            </section>

            <section className="panel rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="section-title text-lg font-semibold">义诊凭证预览</h3>
                <div className="flex gap-2">
                  <button
                    className="rounded-full border border-neutral-200 px-4 py-2 text-xs font-semibold"
                    onClick={() => window.print()}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon name="printer" className="h-4 w-4" />
                      预览 / 打印
                    </span>
                  </button>
                </div>
              </div>

              <div className="mt-4 print-area voucher-card">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-stretch">
                  <div className="flex w-full flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-[var(--accent-3)]/30 bg-[var(--accent-3)]/5 p-6 lg:w-[260px]">
                    <div className="flex h-44 w-44 items-center justify-center rounded-2xl border border-dashed border-[var(--accent-3)]/40 bg-white">
                      {qrDataUrl ? (
                        <img src={qrDataUrl} alt="二维码" className="h-40 w-40" />
                      ) : (
                        <div className="text-xs text-neutral-500">二维码预览</div>
                      )}
                    </div>
                    <div className="text-center text-xs text-neutral-600">
                      <p>扫码获取患者信息</p>
                      <p>分诊 / 接诊 / 发药统一使用</p>
                    </div>
                  </div>

                  <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-3">
                      <img src="/logo.jpg" alt="扶阳义诊" className="h-10 w-10 rounded-xl" />
                      <div>
                        <p className="voucher-title text-xs font-semibold text-[var(--accent-3)]">
                          义诊凭证
                        </p>
                        <h4 className="text-2xl font-semibold text-neutral-900">
                          {config.location || "义诊现场"}
                        </h4>
                        <p className="text-sm text-neutral-500">
                          {config.eventDate} {config.eventTime}
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-3 md:grid-cols-2">
                      {Object.entries(previewInfo).map(([label, value]) => (
                        <div
                          key={label}
                          className="flex items-center justify-between rounded-2xl border border-neutral-200 px-4 py-2 text-sm"
                        >
                          <span className="text-neutral-500">{label}</span>
                          <span className="font-semibold text-neutral-900">
                            {value}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-2xl bg-[var(--accent-3)] px-4 py-3 text-xs font-semibold text-white">
                      {config.note}
                    </div>
                  </div>
                </div>
              </div>

              {qrPayload ? (
                <p className="mt-4 text-xs text-neutral-500">
                  当前二维码内容已更新。请打印后交给患者。
                </p>
              ) : null}
            </section>

            <section className="panel rounded-3xl p-6">
              <h3 className="section-title text-base font-semibold">读卡原始返回</h3>
              <pre className="mt-3 max-h-48 overflow-auto rounded-2xl bg-neutral-900/90 p-3 text-xs text-neutral-100">
                {raw || "尚未读取"}
              </pre>
            </section>
          </div>
        </div>
      ) : (
        <section className="panel rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="section-title text-lg font-semibold">
              最近登记列表
            </h2>
            <div className="flex flex-wrap gap-2 text-xs">
              <div className="flex items-center gap-2 rounded-full border border-neutral-200 px-3 py-2">
                <Icon name="search" className="h-4 w-4 text-neutral-500" />
                <input
                  value={filter.keyword}
                  onChange={(e) =>
                    setFilter((prev) => ({
                      ...prev,
                      keyword: e.target.value,
                    }))
                  }
                  className="w-32 bg-transparent text-xs outline-none"
                  placeholder="姓名/编号"
                />
              </div>
              <div className="flex items-center gap-2 rounded-full border border-neutral-200 px-3 py-2">
                <Icon name="calendar" className="h-4 w-4 text-neutral-500" />
                <input
                  type="date"
                  value={filter.startDate}
                  onChange={(e) =>
                    setFilter((prev) => ({ ...prev, startDate: e.target.value }))
                  }
                  className="bg-transparent text-xs"
                />
                <span className="text-neutral-400">至</span>
                <input
                  type="date"
                  value={filter.endDate}
                  onChange={(e) =>
                    setFilter((prev) => ({ ...prev, endDate: e.target.value }))
                  }
                  className="bg-transparent text-xs"
                />
              </div>
              <div className="flex items-center gap-2 rounded-full border border-neutral-200 px-3 py-2">
                <Icon name="clock" className="h-4 w-4 text-neutral-500" />
                <input
                  type="time"
                  value={filter.startTime}
                  onChange={(e) =>
                    setFilter((prev) => ({ ...prev, startTime: e.target.value }))
                  }
                  className="bg-transparent text-xs"
                />
                <span className="text-neutral-400">至</span>
                <input
                  type="time"
                  value={filter.endTime}
                  onChange={(e) =>
                    setFilter((prev) => ({ ...prev, endTime: e.target.value }))
                  }
                  className="bg-transparent text-xs"
                />
              </div>
              <select
                value={filter.sort}
                onChange={(e) =>
                  setFilter((prev) => ({ ...prev, sort: e.target.value }))
                }
                className="rounded-full border border-neutral-200 px-3 py-2 text-xs"
              >
                <option value="desc">最新优先</option>
                <option value="asc">最早优先</option>
              </select>
            </div>
          </div>

          <div className="mt-5 overflow-auto">
            <table className="data-table w-full text-left text-sm">
              <thead>
                <tr>
                  <th>登记时间</th>
                  <th>患者姓名</th>
                  <th>性别</th>
                  <th>年龄</th>
                  <th>身份证号</th>
                  <th>联系电话</th>
                  <th>当前状态</th>
                </tr>
              </thead>
              <tbody>
                {listData.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center text-xs text-neutral-400">
                      暂无登记记录
                    </td>
                  </tr>
                ) : (
                  listData.map((item) => (
                    <tr key={item.code}>
                      <td>{formatTime(item.createdAt)}</td>
                      <td className="font-semibold text-neutral-900">
                        {item.name || "未命名"}
                      </td>
                      <td>{item.sex || "—"}</td>
                      <td>{item.age || "—"}</td>
                      <td>{maskId(item.idNo) || "—"}</td>
                      <td>{item.phone || "—"}</td>
                      <td>
                        <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                          item.status === "registered"
                            ? "bg-neutral-100 text-neutral-600"
                            : item.status === "triaged"
                            ? "bg-blue-100 text-blue-700"
                            : item.status === "diagnosed"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}>
                          {item.status === "registered"
                            ? "已登记"
                            : item.status === "triaged"
                            ? "已分诊"
                            : item.status === "diagnosed"
                            ? "已接诊"
                            : "已取药"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
