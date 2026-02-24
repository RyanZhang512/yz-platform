"use client";

import { useEffect, useMemo, useState } from "react";
import Icon from "@/components/Icon";
import LoginPanel from "@/components/LoginPanel";
import { Session, clearSession, getSession } from "@/lib/auth";
import {
  Medicine,
  Patient,
  Pharmacy,
  PrescriptionItem,
  Room,
  formatTime,
  getMedicines,
  getPatients,
  getPharmacies,
  getRooms,
  parseQrPayload,
  savePatients,
  seedMockData,
} from "@/lib/mockStore";

export default function DoctorPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [meds, setMeds] = useState<Medicine[]>([]);
  const [currentRoomId, setCurrentRoomId] = useState("");
  const [qrInput, setQrInput] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [current, setCurrent] = useState<Patient | null>(null);
  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");
  const [medQuery, setMedQuery] = useState("");
  const [prescription, setPrescription] = useState<PrescriptionItem[]>([]);
  const [pharmacyId, setPharmacyId] = useState("");
  const [status, setStatus] = useState("等待扫码");
  const [cameraOn, setCameraOn] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<Patient | null>(null);
  const [listTab, setListTab] = useState<"waiting" | "history">("waiting");

  useEffect(() => {
    seedMockData();
    const roomList = getRooms();
    const pharmacyList = getPharmacies();
    setPatients(getPatients());
    setRooms(roomList);
    setPharmacies(pharmacyList);
    setMeds(getMedicines());
    const existing = getSession();
    const defaultRoom = existing?.roomId || roomList[0]?.id || "";
    setCurrentRoomId(defaultRoom);
    setPharmacyId(pharmacyList[0]?.id || "");
    // 允许"诊室"和"管理后台"角色登录
    setSession(existing?.role === "诊室" || existing?.role === "管理后台" ? existing : null);
  }, []);

  const currentRoom = useMemo(
    () => rooms.find((room) => room.id === currentRoomId),
    [rooms, currentRoomId]
  );

  const waitingList = useMemo(
    () =>
      patients.filter(
        (item) => item.roomId === currentRoomId && item.status === "triaged"
      ),
    [patients, currentRoomId]
  );

  const doneList = useMemo(
    () =>
      patients.filter(
        (item) =>
          item.roomId === currentRoomId &&
          (item.status === "diagnosed" || item.status === "dispensed")
      ),
    [patients, currentRoomId]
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
    setDiagnosis(patient.diagnosis || "");
    setNotes(patient.notes || "");
    setPrescription(patient.prescription || []);
    setPharmacyId(patient.pharmacyId || pharmacyId);
    setStatus("已获取患者信息");
  };

  const simulateScan = () => {
    const target = waitingList[0] || patients[0];
    if (!target) {
      setStatus("暂无可接诊患者");
      return;
    }
    setQrInput(JSON.stringify({ code: target.code }));
    setCodeInput("");
    handleLookup(target.code);
    setStatus("模拟扫码完成");
  };

  const suggestions = useMemo(() => {
    const keyword = medQuery.trim().toLowerCase();
    if (!keyword) return [];
    return meds
      .filter(
        (item) =>
          item.name.toLowerCase().includes(keyword) ||
          item.code.toLowerCase().includes(keyword)
      )
      .slice(0, 8);
  }, [medQuery, meds]);

  const addMedicine = (item: Medicine) => {
    setPrescription((prev) => {
      const existing = prev.find((entry) => entry.medId === item.id);
      if (existing) {
        return prev.map((entry) =>
          entry.medId === item.id
            ? { ...entry, qty: entry.qty + 1 }
            : entry
        );
      }
      return [...prev, { medId: item.id, name: item.name, qty: 1, unit: item.unit }];
    });
    setMedQuery("");
  };

  const updateQty = (medId: string, qty: number) => {
    setPrescription((prev) =>
      prev.map((item) => (item.medId === medId ? { ...item, qty } : item))
    );
  };

  const removeItem = (medId: string) => {
    setPrescription((prev) => prev.filter((item) => item.medId !== medId));
  };

  const handleComplete = () => {
    if (!current) return;
    // 状态检查：必须先分诊
    if (current.status !== "triaged") {
      setStatus("患者未分诊，无法接诊");
      return;
    }
    // 如果有处方，必须选择药房
    if (prescription.length > 0 && !pharmacyId) {
      setStatus("有处方的患者必须选择药房");
      return;
    }
    const now = new Date().toISOString();
    const room = currentRoom;
    const pharmacy = pharmacies.find((item) => item.id === pharmacyId);
    const updated: Patient = {
      ...current,
      doctorName: room?.doctor || current.doctorName,
      roomName: room?.name || current.roomName,
      diagnosis: diagnosis.trim(),
      notes: notes.trim(),
      prescription,
      pharmacyId,
      pharmacyName: pharmacy?.name || current.pharmacyName,
      status: "diagnosed",
      diagnosisAt: now,
    };
    const next = patients.map((item) =>
      item.code === updated.code ? updated : item
    );
    savePatients(next);
    setPatients(next);
    setCurrent(updated);
    setStatus("已完成接诊并下发处方");
  };

  const currentHistory = useMemo(
    () =>
      doneList
        .sort((a, b) => (a.diagnosisAt < b.diagnosisAt ? 1 : -1))
        .slice(0, 6),
    [doneList]
  );

  useEffect(() => {
    if (!selectedRecord && currentHistory[0]) {
      setSelectedRecord(currentHistory[0]);
    }
  }, [currentHistory, selectedRecord]);

  if (!session) {
    return (
      <LoginPanel
        role="诊室"
        title="医生诊室工作台"
        description="登录后可扫码接诊、开方并分配药房。"
        onAuthed={setSession}
      />
    );
  }

  return (
    <div className="space-y-6">
      <section className="panel rounded-3xl p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="section-title text-2xl font-semibold">诊室（医生）</h1>
            <p className="text-sm text-[var(--muted)]">
              扫码接诊、记录病案、开药并分配药房。
            </p>
            <p className="mt-2 text-xs text-neutral-500">
              当前医生：{session.name}（{session.account}）
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="stat-card">
              <p className="text-xs text-neutral-500">候诊人数</p>
              <p className="mt-1 text-lg font-semibold text-neutral-900">
                {waitingList.length}
              </p>
            </div>
            <div className="stat-card">
              <p className="text-xs text-neutral-500">已诊疗</p>
              <p className="mt-1 text-lg font-semibold text-neutral-900">
                {doneList.length}
              </p>
            </div>
            <div className="stat-card">
              <p className="text-xs text-neutral-500">扫码状态</p>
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

      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-700">
        ⚠️ 提示：请勿在多个标签页中同时操作同一患者，否则可能导致数据冲突或状态覆盖。
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-4">
          <div className="sidebar-card">
            <p className="text-xs font-semibold text-neutral-500">当前诊室</p>
            <div className="mt-3 rounded-2xl border border-neutral-200 bg-white px-3 py-3 text-sm">
              <p className="font-semibold text-neutral-900">
                {currentRoom?.name || "—"}
              </p>
              <p className="text-xs text-neutral-500">
                {currentRoom?.department || "—"} · 医生 {currentRoom?.doctor || "—"}
              </p>
              <p className="mt-2 text-xs text-neutral-500">
                接诊上限：{currentRoom?.limit || 0} 人
              </p>
            </div>
          </div>

          <div className="sidebar-card">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-neutral-500">候诊 / 历史</p>
              <div className="flex gap-2 text-xs">
                <button
                  className={`tab-chip ${
                    listTab === "waiting" ? "tab-chip-active" : ""
                  }`}
                  onClick={() => setListTab("waiting")}
                >
                  候诊
                </button>
                <button
                  className={`tab-chip ${
                    listTab === "history" ? "tab-chip-active" : ""
                  }`}
                  onClick={() => setListTab("history")}
                >
                  已接诊
                </button>
              </div>
            </div>
            <div className="mt-3 space-y-2 text-sm text-neutral-700">
              {listTab === "waiting" ? (
                waitingList.length === 0 ? (
                  <p className="text-xs text-neutral-400">暂无候诊患者</p>
                ) : (
                  waitingList.map((item) => (
                    <div key={item.code} className="rounded-xl bg-white px-3 py-2">
                      <p className="font-semibold text-neutral-900">
                        {item.name || "未命名"}
                      </p>
                      <p className="text-xs text-neutral-500">
                        编号 {item.code}
                      </p>
                    </div>
                  ))
                )
              ) : currentHistory.length === 0 ? (
                <p className="text-xs text-neutral-400">暂无记录</p>
              ) : (
                currentHistory.map((item) => (
                  <button
                    key={item.code}
                    className={`w-full rounded-xl px-3 py-2 text-left ${
                      selectedRecord?.code === item.code
                        ? "bg-neutral-900 text-white"
                        : "bg-white"
                    }`}
                    onClick={() => setSelectedRecord(item)}
                  >
                    <p className="font-semibold">{item.name || "未命名"}</p>
                    <p className="text-xs opacity-70">
                      {formatTime(item.diagnosisAt)}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>
        </aside>

        <div className="space-y-6">
          <section className="panel rounded-3xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="section-title text-lg font-semibold">扫码接诊</h2>
              <div className="flex flex-wrap gap-2">
                <button
                  className={`rounded-full px-4 py-2 text-xs font-semibold ${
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
                <button
                  className="rounded-full border border-[var(--accent-3)]/40 px-4 py-2 text-xs font-semibold text-[var(--accent-3)]"
                  onClick={simulateScan}
                >
                  模拟扫码
                </button>
              </div>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm text-neutral-700">扫码内容</label>
                <textarea
                  value={qrInput}
                  onChange={(e) => setQrInput(e.target.value)}
                  className="h-24 w-full rounded-2xl border border-neutral-200 px-3 py-2 text-sm"
                  placeholder="扫码后粘贴二维码内容（JSON）"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-neutral-700">手动输入义诊编号</label>
                <input
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  className="w-full rounded-2xl border border-neutral-200 px-3 py-2 text-sm"
                  placeholder="如 000128"
                />
                <button
                  className="mt-2 rounded-full bg-neutral-900 px-4 py-2 text-sm font-semibold text-white"
                  onClick={() => handleLookup()}
                >
                  识别患者信息
                </button>
              </div>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-4">
              <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm">
                <p className="text-xs text-neutral-500">患者姓名</p>
                <p className="mt-1 font-semibold text-neutral-900">
                  {current?.name || "—"}
                </p>
              </div>
              <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm">
                <p className="text-xs text-neutral-500">科室诊室</p>
                <p className="mt-1 font-semibold text-neutral-900">
                  {current?.department || "—"} {current?.roomName || ""}
                </p>
              </div>
              <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm">
                <p className="text-xs text-neutral-500">性别 / 年龄</p>
                <p className="mt-1 font-semibold text-neutral-900">
                  {(current?.sex || "—") + " / " + (current?.age || "—")}
                </p>
              </div>
              <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm">
                <p className="text-xs text-neutral-500">登记时间</p>
                <p className="mt-1 font-semibold text-neutral-900">
                  {formatTime(current?.createdAt || "")}
                </p>
              </div>
            </div>
          </section>

          <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
            <section className="panel rounded-3xl p-6">
              <h3 className="section-title text-lg font-semibold">诊断与处方</h3>
              <div className="mt-4 space-y-3">
                <label className="space-y-1 text-sm">
                  <span className="text-neutral-700">病案描述</span>
                  <textarea
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    className="h-20 w-full rounded-2xl border border-neutral-200 px-3 py-2"
                    placeholder="诊断结论、病案描述"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="text-neutral-700">注意事项</span>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="h-20 w-full rounded-2xl border border-neutral-200 px-3 py-2"
                    placeholder="饮食/用药/复诊说明"
                  />
                </label>
                <div className="space-y-2">
                  <label className="text-sm text-neutral-700">药品搜索</label>
                  <input
                    value={medQuery}
                    onChange={(e) => setMedQuery(e.target.value)}
                    className="w-full rounded-2xl border border-neutral-200 px-3 py-2 text-sm"
                    placeholder="输入药品编号或名称"
                  />
                  {suggestions.length > 0 ? (
                    <div className="grid gap-2 md:grid-cols-2">
                      {suggestions.map((item) => (
                        <button
                          key={item.id}
                          className="flex items-center justify-between rounded-2xl border border-neutral-200 px-3 py-2 text-left text-sm"
                          onClick={() => addMedicine(item)}
                        >
                          <span>
                            {item.name}{" "}
                            <span className="text-xs text-neutral-400">
                              {item.code}
                            </span>
                          </span>
                          <span className="text-xs text-neutral-500">
                            库存 {item.stock}
                            {item.unit}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
                <div>
                  <p className="text-sm text-neutral-700">处方清单</p>
                  {prescription.length === 0 ? (
                    <p className="mt-2 text-xs text-neutral-400">暂无药品</p>
                  ) : (
                    <div className="mt-2 space-y-2">
                      {prescription.map((item) => {
                        const stock =
                          meds.find((med) => med.id === item.medId)?.stock ?? 0;
                        return (
                          <div
                            key={item.medId}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 px-3 py-2 text-sm"
                          >
                            <div>
                              <p className="font-semibold text-neutral-900">
                                {item.name}
                              </p>
                              <p className="text-xs text-neutral-500">
                                库存 {stock}
                                {item.unit}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                min={1}
                                value={item.qty}
                                onChange={(e) =>
                                  updateQty(item.medId, Number(e.target.value))
                                }
                                className="w-20 rounded-xl border border-neutral-200 px-2 py-1 text-sm"
                              />
                              <span className="text-xs text-neutral-500">
                                {item.unit}
                              </span>
                              <button
                                className="text-xs text-[var(--accent-3)]"
                                onClick={() => removeItem(item.medId)}
                              >
                                移除
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                <label className="space-y-1 text-sm">
                  <span className="text-neutral-700">分配药房</span>
                  <select
                    value={pharmacyId}
                    onChange={(e) => setPharmacyId(e.target.value)}
                    className="w-full rounded-2xl border border-neutral-200 px-3 py-2"
                  >
                    {pharmacies.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  className="rounded-full bg-[var(--accent-3)] px-4 py-2 text-sm font-semibold text-white"
                  onClick={handleComplete}
                >
                  完成接诊并下发处方
                </button>
              </div>
            </section>

            <section className="panel rounded-3xl p-6">
              <h3 className="section-title text-lg font-semibold">库存提示</h3>
              <div className="mt-4 space-y-3 text-sm text-neutral-700">
                {prescription.length === 0 ? (
                  <p className="text-xs text-neutral-400">当前无处方药品</p>
                ) : (
                  prescription.map((item) => {
                    const stock =
                      meds.find((med) => med.id === item.medId)?.stock ?? 0;
                    const ok = stock >= item.qty;
                    return (
                      <div
                        key={item.medId}
                        className="rounded-2xl border border-neutral-200 px-3 py-2"
                      >
                        <div className="flex items-center justify-between">
                          <span>{item.name}</span>
                          <span
                            className={`text-xs font-semibold ${
                              ok ? "text-emerald-600" : "text-red-600"
                            }`}
                          >
                            {ok ? "库存充足" : "⚠️ 库存不足，请调整处方"}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-neutral-500">
                          库存 {stock}
                          {item.unit} / 需求 {item.qty}
                          {item.unit}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
              <p className="mt-3 text-xs text-neutral-500">
                库存不足时建议改为诊断咨询或调整处方。
              </p>
            </section>
          </div>

          {selectedRecord ? (
            <section className="panel rounded-3xl p-6">
              <h3 className="section-title text-lg font-semibold">接诊记录详情</h3>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm">
                  <p className="text-xs text-neutral-500">患者</p>
                  <p className="mt-1 font-semibold text-neutral-900">
                    {selectedRecord.name || "—"} · {selectedRecord.code}
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm">
                  <p className="text-xs text-neutral-500">诊室</p>
                  <p className="mt-1 font-semibold text-neutral-900">
                    {selectedRecord.roomName || "—"}{" "}
                    {selectedRecord.doctorName || ""}
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm">
                  <p className="text-xs text-neutral-500">药房</p>
                  <p className="mt-1 font-semibold text-neutral-900">
                    {selectedRecord.pharmacyName || "—"}
                  </p>
                </div>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <div className="rounded-2xl border border-neutral-200 px-3 py-2 text-sm">
                  <p className="text-xs text-neutral-500">病案描述</p>
                  <p className="mt-1 text-sm text-neutral-800">
                    {selectedRecord.diagnosis || "—"}
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-200 px-3 py-2 text-sm">
                  <p className="text-xs text-neutral-500">注意事项</p>
                  <p className="mt-1 text-sm text-neutral-800">
                    {selectedRecord.notes || "—"}
                  </p>
                </div>
              </div>
              <div className="mt-4">
                <p className="text-sm text-neutral-700">处方信息</p>
                {selectedRecord.prescription?.length ? (
                  <div className="mt-2 grid gap-2 md:grid-cols-2">
                    {selectedRecord.prescription.map((item) => (
                      <div
                        key={item.medId}
                        className="rounded-2xl border border-neutral-200 px-3 py-2 text-sm"
                      >
                        {item.name} {item.qty}
                        {item.unit}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-neutral-400">无处方记录</p>
                )}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
