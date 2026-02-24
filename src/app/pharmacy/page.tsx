"use client";

import { useEffect, useMemo, useState } from "react";
import Icon from "@/components/Icon";
import LoginPanel from "@/components/LoginPanel";
import { Session, clearSession, getSession } from "@/lib/auth";
import {
  Medicine,
  Patient,
  Pharmacy,
  formatTime,
  getMedicines,
  getPatients,
  getPharmacies,
  parseQrPayload,
  saveMedicines,
  savePatients,
  seedMockData,
} from "@/lib/mockStore";

export default function PharmacyPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [meds, setMeds] = useState<Medicine[]>([]);
  const [currentPharmacyId, setCurrentPharmacyId] = useState("");
  const [qrInput, setQrInput] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [current, setCurrent] = useState<Patient | null>(null);
  const [status, setStatus] = useState("待扫码");
  const [cameraOn, setCameraOn] = useState(false);
  const [tab, setTab] = useState<"pending" | "done" | "stock">("pending");

  useEffect(() => {
    seedMockData();
    const pharmacyList = getPharmacies();
    setPatients(getPatients());
    setMeds(getMedicines());
    setPharmacies(pharmacyList);
    const existing = getSession();
    // 允许"药房"和"管理后台"角色登录
    setSession(existing?.role === "药房" || existing?.role === "管理后台" ? existing : null);
    setCurrentPharmacyId(existing?.pharmacyId || pharmacyList[0]?.id || "");
  }, []);

  const currentPharmacy = useMemo(
    () => pharmacies.find((item) => item.id === currentPharmacyId),
    [pharmacies, currentPharmacyId]
  );

  const filteredMeds = useMemo(() => {
    if (!currentPharmacyId) return meds;
    return meds.filter((item) =>
      item.pharmacyIds?.length
        ? item.pharmacyIds.includes(currentPharmacyId)
        : true
    );
  }, [meds, currentPharmacyId]);

  const pendingList = useMemo(
    () =>
      patients.filter(
        (item) =>
          item.pharmacyId === currentPharmacyId && item.status === "diagnosed"
      ),
    [patients, currentPharmacyId]
  );

  const doneList = useMemo(
    () =>
      patients.filter(
        (item) =>
          item.pharmacyId === currentPharmacyId && item.status === "dispensed"
      ),
    [patients, currentPharmacyId]
  );

  const handleLookup = (overrideCode?: string) => {
    const code = overrideCode || parseQrPayload(qrInput) || codeInput.trim();
    if (!code) {
      setStatus("请输入义诊编号");
      return;
    }
    const patient = patients.find((item) => item.code === code);
    if (!patient) {
      setStatus("未找到患者，请确认编号");
      return;
    }
    setCurrent(patient);
    setStatus("已获取处方");
  };

  const simulateScan = () => {
    const target = pendingList[0] || patients.find((item) => item.status === "diagnosed");
    if (!target) {
      setStatus("暂无待取药患者");
      return;
    }
    setQrInput(JSON.stringify({ code: target.code }));
    setCodeInput("");
    handleLookup(target.code);
    setStatus("模拟扫码完成");
  };

  const canDispense = useMemo(() => {
    if (!current) return false;
    return current.prescription.every((item) => {
      const stock = meds.find((med) => med.id === item.medId)?.stock ?? 0;
      return stock >= item.qty;
    });
  }, [current, meds]);

  const handleDispense = () => {
    if (!current) return;
    // 状态检查：防止重复发药
    if (current.status === "dispensed") {
      setStatus("该患者已发药，无法重复发药");
      return;
    }
    // 状态检查：必须先接诊
    if (current.status !== "diagnosed") {
      setStatus("患者未接诊，无法发药");
      return;
    }
    if (!canDispense) {
      setStatus("库存不足，无法发药");
      return;
    }
    const now = new Date().toISOString();
    const updated: Patient = {
      ...current,
      status: "dispensed",
      dispensedAt: now,
    };
    const nextPatients = patients.map((item) =>
      item.code === updated.code ? updated : item
    );
    const nextMeds = meds.map((med) => {
      const used = updated.prescription.find((item) => item.medId === med.id);
      if (!used) return med;
      return { ...med, stock: Math.max(0, med.stock - used.qty) };
    });
    savePatients(nextPatients);
    saveMedicines(nextMeds);
    setPatients(nextPatients);
    setMeds(nextMeds);
    setCurrent(updated);
    setStatus("发药完成并核销");
  };

  if (!session) {
    return (
      <LoginPanel
        role="药房"
        title="药房工作区"
        description="登录后可扫码核方、发药核销并同步库存。"
        onAuthed={setSession}
      />
    );
  }

  return (
    <div className="space-y-6">
      <section className="panel rounded-3xl p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="section-title text-2xl font-semibold">药房工作区</h1>
            <p className="text-sm text-[var(--muted)]">
              扫码核方、发药核销、库存同步。
            </p>
            <p className="mt-1 text-xs text-neutral-500">扫码状态：{status}</p>
            <p className="mt-2 text-xs text-neutral-500">
              当前药房：{currentPharmacy?.name || "—"} ·
              {session.name}（{session.account}）
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="stat-card">
              <p className="text-xs text-neutral-500">待取药</p>
              <p className="mt-1 text-lg font-semibold text-neutral-900">
                {pendingList.length}
              </p>
            </div>
            <div className="stat-card">
              <p className="text-xs text-neutral-500">已取药</p>
              <p className="mt-1 text-lg font-semibold text-neutral-900">
                {doneList.length}
              </p>
            </div>
            <div className="stat-card">
              <p className="text-xs text-neutral-500">总接待</p>
              <p className="mt-1 text-lg font-semibold text-neutral-900">
                {pendingList.length + doneList.length}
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

      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-700">
        ⚠️ 提示：请勿在多个标签页中同时对同一患者发药，否则可能导致库存重复扣减。
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          className={`tab-chip ${tab === "pending" ? "tab-chip-active" : ""}`}
          onClick={() => setTab("pending")}
        >
          待取药
        </button>
        <button
          className={`tab-chip ${tab === "done" ? "tab-chip-active" : ""}`}
          onClick={() => setTab("done")}
        >
          已取药
        </button>
        <button
          className={`tab-chip ${tab === "stock" ? "tab-chip-active" : ""}`}
          onClick={() => setTab("stock")}
        >
          药品库存
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-4">
          <div className="sidebar-card">
            <p className="text-xs font-semibold text-neutral-500">扫码取药</p>
            <button
              className={`mt-3 w-full rounded-full px-4 py-2 text-xs font-semibold ${
                cameraOn
                  ? "bg-neutral-900 text-white"
                  : "border border-neutral-200 text-neutral-700"
              }`}
              onClick={() => setCameraOn((prev) => !prev)}
            >
              <span className="inline-flex items-center gap-2">
                <Icon name="camera" className="h-4 w-4" />
                {cameraOn ? "摄像头已启动" : "启动摄像头扫码"}
              </span>
            </button>
            <div className="mt-4 space-y-2">
              <label className="text-sm text-neutral-700">扫码内容</label>
              <textarea
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                className="h-20 w-full rounded-2xl border border-neutral-200 px-3 py-2 text-sm"
                placeholder="扫码后粘贴二维码内容（JSON）"
              />
              <label className="text-sm text-neutral-700">手动输入义诊编号</label>
              <input
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                className="w-full rounded-2xl border border-neutral-200 px-3 py-2 text-sm"
                placeholder="如 000128"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  className="rounded-full bg-neutral-900 px-4 py-2 text-sm font-semibold text-white"
                  onClick={() => handleLookup()}
                >
                  识别患者信息
                </button>
                <button
                  className="rounded-full border border-[var(--accent-3)]/40 px-4 py-2 text-sm font-semibold text-[var(--accent-3)]"
                  onClick={simulateScan}
                >
                  模拟扫码
                </button>
              </div>
            </div>
          </div>

          <div className="sidebar-card">
            <p className="text-xs font-semibold text-neutral-500">库存快照</p>
            <div className="mt-3 space-y-2 text-sm text-neutral-700">
              {filteredMeds.slice(0, 6).map((item) => (
                <div key={item.id} className="flex items-center justify-between">
                  <span>{item.name}</span>
                  <span className="text-xs text-neutral-500">
                    {item.stock}
                    {item.unit}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <div className="space-y-6">
          <section className="panel rounded-3xl p-6">
            <h2 className="section-title text-lg font-semibold">处方详情</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-4">
              <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm">
                <p className="text-xs text-neutral-500">患者姓名</p>
                <p className="mt-1 font-semibold text-neutral-900">
                  {current?.name || "—"}
                </p>
              </div>
              <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm">
                <p className="text-xs text-neutral-500">诊室医生</p>
                <p className="mt-1 font-semibold text-neutral-900">
                  {current?.roomName || "—"} {current?.doctorName || ""}
                </p>
              </div>
              <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm">
                <p className="text-xs text-neutral-500">指定药房</p>
                <p className="mt-1 font-semibold text-neutral-900">
                  {current?.pharmacyName || "—"}
                </p>
              </div>
              <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm">
                <p className="text-xs text-neutral-500">处方时间</p>
                <p className="mt-1 font-semibold text-neutral-900">
                  {formatTime(current?.diagnosisAt || "")}
                </p>
              </div>
            </div>
          </section>

          {tab === "stock" ? (
            <section className="panel rounded-3xl p-6">
              <h3 className="section-title text-lg font-semibold">药品库存</h3>
              <div className="mt-4 max-h-72 space-y-2 overflow-auto text-sm text-neutral-700">
                {filteredMeds.map((item) => (
                  <div key={item.id} className="flex items-center justify-between">
                    <span>
                      {item.name}
                      <span className="ml-2 text-xs text-neutral-400">
                        {item.code}
                      </span>
                    </span>
                    <span className="text-xs text-neutral-500">
                      {item.stock}
                      {item.unit}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          ) : (
            <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
              <section className="panel rounded-3xl p-6">
                <h3 className="section-title text-lg font-semibold">药品清单</h3>
                {current?.prescription?.length ? (
                  <ul className="mt-4 space-y-3 text-sm text-neutral-700">
                    {current.prescription.map((item) => {
                      const stock =
                        meds.find((med) => med.id === item.medId)?.stock ?? 0;
                      const ok = stock >= item.qty;
                      return (
                        <li
                          key={item.medId}
                          className="rounded-2xl border border-neutral-200 px-4 py-3"
                        >
                          <div className="flex items-center justify-between">
                            <span>
                              {item.name} {item.qty}
                              {item.unit}
                            </span>
                            <span
                              className={`text-xs ${
                                ok ? "text-emerald-600" : "text-amber-600"
                              }`}
                            >
                              {ok ? "库存充足" : "库存偏低"}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-neutral-500">
                            库存 {stock}
                            {item.unit} / 需求 {item.qty}
                            {item.unit}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="mt-4 text-xs text-neutral-400">暂无处方信息</p>
                )}
                <button
                  className="mt-5 w-full rounded-full bg-[var(--accent-3)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                  onClick={handleDispense}
                  disabled={!current || !canDispense}
                >
                  发药完成并核销
                </button>
                <p className="mt-2 text-xs text-neutral-500">
                  发药完成后库存将自动扣减，医生端同步更新。
                </p>
              </section>

              <section className="panel rounded-3xl p-6">
                <h3 className="section-title text-lg font-semibold">
                  {tab === "pending" ? "待取药患者" : "已取药记录"}
                </h3>
                <div className="mt-4 grid gap-3">
                  {(tab === "pending" ? pendingList : doneList).length === 0 ? (
                    <p className="text-xs text-neutral-400">暂无记录</p>
                  ) : (
                    (tab === "pending" ? pendingList : doneList).map((item) => (
                      <div
                        key={item.code}
                        className="rounded-2xl border border-neutral-200 px-3 py-2 text-sm"
                      >
                        <p className="font-semibold text-neutral-900">
                          {item.name || "未命名"}
                        </p>
                        <p className="text-xs text-neutral-500">
                          {tab === "pending"
                            ? "待取药"
                            : formatTime(item.dispensedAt)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
