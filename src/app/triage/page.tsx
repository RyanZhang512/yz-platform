"use client";

import { useEffect, useMemo, useState } from "react";
import Icon from "@/components/Icon";
import LoginPanel from "@/components/LoginPanel";
import { Session, clearSession, getSession } from "@/lib/auth";
import {
  Department,
  Patient,
  Room,
  formatTime,
  getPatients,
  getRooms,
  parseQrPayload,
  savePatients,
  seedMockData,
} from "@/lib/mockStore";

const departments: Department[] = [
  "内科",
  "外科",
  "儿科",
  "妇科",
  "中医科",
  "火神派",
];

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

export default function TriagePage() {
  const [session, setSession] = useState<Session | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [qrInput, setQrInput] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [lookupStatus, setLookupStatus] = useState("等待扫码");
  const [current, setCurrent] = useState<Patient | null>(null);
  const [triageDesc, setTriageDesc] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [department, setDepartment] = useState<Department | "">("");
  const [assignedRoomId, setAssignedRoomId] = useState("");
  const [cameraOn, setCameraOn] = useState(false);
  const [activeTab, setActiveTab] = useState<"work" | "list">("work");
  const [deptFilter, setDeptFilter] = useState<Department | "全部">("全部");
  const [listFilter, setListFilter] = useState({
    keyword: "",
    startDate: "",
    endDate: "",
    startTime: "",
    endTime: "",
    sort: "desc",
    dept: "全部",
    room: "全部",
  });

  useEffect(() => {
    seedMockData();
    setPatients(getPatients());
    setRooms(getRooms());
    const existing = getSession();
    // 允许"签到分诊台"和"管理后台"角色登录
    setSession(existing?.role === "签到分诊台" || existing?.role === "管理后台" ? existing : null);
  }, []);

  const pendingCount = useMemo(
    () => patients.filter((item) => item.status === "registered").length,
    [patients]
  );

  const triagedCount = useMemo(
    () => patients.filter((item) => item.status === "triaged").length,
    [patients]
  );

  const queueByRoom = useMemo(() => {
    const map = new Map<string, number>();
    rooms.forEach((room) => {
      const count = patients.filter(
        (patient) => patient.roomId === room.id && patient.status === "triaged"
      ).length;
      map.set(room.id, count);
    });
    return map;
  }, [patients, rooms]);

  const handleLookup = (overrideCode?: string) => {
    const code = overrideCode || parseQrPayload(qrInput) || codeInput.trim();
    if (!code) {
      setLookupStatus("请输入义诊编号");
      return;
    }
    const patient = patients.find((item) => item.code === code);
    if (!patient) {
      setLookupStatus("未找到患者，请确认编号");
      setCurrent(null);
      return;
    }
    setCurrent(patient);
    setTriageDesc(patient.triageDesc || patient.healthDesc || "");
    setSymptoms(patient.symptoms || "");
    setDepartment(patient.department || "");
    setAssignedRoomId(patient.roomId || "");
    if (patient.department) {
      setDeptFilter(patient.department);
    }
    setLookupStatus("已获取患者信息");
  };

  const simulateScan = () => {
    const target =
      patients.find((item) => item.status === "registered") || patients[0];
    if (!target) {
      setLookupStatus("暂无可分诊患者");
      return;
    }
    setQrInput(JSON.stringify({ code: target.code }));
    setCodeInput("");
    handleLookup(target.code);
    setLookupStatus("模拟扫码完成");
  };

  const handleAutoAssign = () => {
    const targetDepartment =
      department || (deptFilter === "全部" ? "" : deptFilter);
    if (!targetDepartment) return;
    const candidates = rooms.filter(
      (room) => room.department === targetDepartment
    );
    if (!candidates.length) return;
    const sorted = [...candidates].sort((a, b) => {
      const countA = queueByRoom.get(a.id) || 0;
      const countB = queueByRoom.get(b.id) || 0;
      return countA - countB;
    });
    setDepartment(sorted[0].department);
    setAssignedRoomId(sorted[0].id);
  };

  const handleSelectRoom = (room: Room) => {
    setDepartment(room.department);
    setAssignedRoomId(room.id);
    setDeptFilter(room.department);
  };

  const handleComplete = () => {
    if (!current) return;
    // 状态检查：防止重复分诊
    if (current.status !== "registered") {
      setLookupStatus("该患者已分诊，无法重复分诊");
      return;
    }
    if (!department || !assignedRoomId) {
      setLookupStatus("请先选择科室并分配诊室");
      return;
    }
    const room = rooms.find((item) => item.id === assignedRoomId);
    const updated: Patient = {
      ...current,
      triageDesc: triageDesc.trim(),
      symptoms: symptoms.trim(),
      department,
      roomId: assignedRoomId,
      roomName: room?.name || "",
      doctorName: room?.doctor || "",
      status: "triaged",
      triageAt: new Date().toISOString(),
    };
    const next = patients.map((item) =>
      item.code === updated.code ? updated : item
    );
    savePatients(next);
    setPatients(next);
    setCurrent(updated);
    setLookupStatus("分诊完成，等待接诊");
  };

  const recent = useMemo(
    () =>
      [...patients]
        .filter((item) => item.triageAt)
        .sort((a, b) => (a.triageAt < b.triageAt ? 1 : -1))
        .slice(0, 6),
    [patients]
  );

  const roomCards = useMemo(() => {
    return rooms.filter((room) =>
      deptFilter === "全部" ? true : room.department === deptFilter
    );
  }, [rooms, deptFilter]);

  const listData = useMemo(() => {
    const filtered = patients.filter((item) => {
      if (
        listFilter.keyword &&
        !item.name.includes(listFilter.keyword) &&
        !item.code.includes(listFilter.keyword)
      ) {
        return false;
      }
      if (listFilter.dept !== "全部" && item.department !== listFilter.dept) {
        return false;
      }
      if (listFilter.room !== "全部" && item.roomName !== listFilter.room) {
        return false;
      }
      if (
        listFilter.startDate ||
        listFilter.endDate ||
        listFilter.startTime ||
        listFilter.endTime
      ) {
        return withinRange(
          item.triageAt || item.createdAt,
          listFilter.startDate,
          listFilter.endDate,
          listFilter.startTime,
          listFilter.endTime
        );
      }
      return true;
    });
    return filtered.sort((a, b) => {
      const timeA = a.triageAt || a.createdAt;
      const timeB = b.triageAt || b.createdAt;
      return listFilter.sort === "asc"
        ? timeA.localeCompare(timeB)
        : timeB.localeCompare(timeA);
    });
  }, [patients, listFilter]);

  if (!session) {
    return (
      <LoginPanel
        role="签到分诊台"
        title="签到分诊工作台"
        description="登录后可扫码签到、分诊并分配诊室。"
        onAuthed={setSession}
      />
    );
  }

  return (
    <div className="space-y-6">
      <section className="panel rounded-3xl p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="section-title text-2xl font-semibold">签到分诊台</h1>
            <p className="text-sm text-[var(--muted)]">
              扫码签到、补充病情，自动或手动分配诊室。
            </p>
            <p className="mt-2 text-xs text-neutral-500">
              当前操作员：{session.name}（{session.account}）
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="stat-card">
              <p className="text-xs text-neutral-500">待分诊</p>
              <p className="mt-1 text-lg font-semibold text-neutral-900">
                {pendingCount}
              </p>
            </div>
            <div className="stat-card">
              <p className="text-xs text-neutral-500">已分诊</p>
              <p className="mt-1 text-lg font-semibold text-neutral-900">
                {triagedCount}
              </p>
            </div>
            <div className="stat-card">
              <p className="text-xs text-neutral-500">扫码状态</p>
              <p className="mt-1 text-sm font-semibold text-neutral-900">
                {lookupStatus}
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
          className={`tab-chip ${activeTab === "work" ? "tab-chip-active" : ""}`}
          onClick={() => setActiveTab("work")}
        >
          <span className="inline-flex items-center gap-2">
            <Icon name="scan" className="h-4 w-4" />
            分诊办理
          </span>
        </button>
        <button
          className={`tab-chip ${activeTab === "list" ? "tab-chip-active" : ""}`}
          onClick={() => setActiveTab("list")}
        >
          <span className="inline-flex items-center gap-2">
            <Icon name="list" className="h-4 w-4" />
            已签到列表
          </span>
        </button>
      </div>

      {activeTab === "work" ? (
        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <aside className="space-y-4">
            <div className="sidebar-card">
              <p className="text-xs font-semibold text-neutral-500">流程指引</p>
              <ul className="mt-3 space-y-2 text-sm text-neutral-700">
                <li>1. 扫码签到或手动录入</li>
                <li>2. 补充分诊病情</li>
                <li>3. 点击诊室卡片分配</li>
                <li>4. 完成分诊</li>
              </ul>
            </div>
            <div className="panel rounded-3xl p-5">
              <div className="flex items-center justify-between">
                <h3 className="section-title text-base font-semibold">
                  扫码签到
                </h3>
                <button
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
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
              </div>
              <div className="mt-4 space-y-3">
                <label className="text-sm text-neutral-700">扫码内容</label>
                <textarea
                  value={qrInput}
                  onChange={(e) => setQrInput(e.target.value)}
                  className="h-24 w-full rounded-2xl border border-neutral-200 px-3 py-2 text-sm"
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
              <p className="text-xs font-semibold text-neutral-500">最近分诊记录</p>
              <div className="mt-3 space-y-2 text-sm text-neutral-700">
                {recent.length === 0 ? (
                  <p className="text-xs text-neutral-400">暂无分诊记录</p>
                ) : (
                  recent.map((item) => (
                    <div
                      key={item.code}
                      className="rounded-xl bg-white px-3 py-2"
                    >
                      <p className="font-semibold text-neutral-900">
                        {item.name || "未命名"}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {item.department || "未分配"} ·{" "}
                        {item.roomName || "待分配"}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </aside>

          <div className="space-y-6">
            <section className="panel rounded-3xl p-6">
              <h3 className="section-title text-lg font-semibold">分诊处理</h3>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm">
                  <p className="text-xs text-neutral-500">患者姓名</p>
                  <p className="mt-1 font-semibold text-neutral-900">
                    {current?.name || "—"}
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm">
                  <p className="text-xs text-neutral-500">性别 / 年龄</p>
                  <p className="mt-1 font-semibold text-neutral-900">
                    {(current?.sex || "—") + " / " + (current?.age || "—")}
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm">
                  <p className="text-xs text-neutral-500">联系电话</p>
                  <p className="mt-1 font-semibold text-neutral-900">
                    {current?.phone || "—"}
                  </p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm">
                  <p className="text-xs text-neutral-500">登记时间</p>
                  <p className="mt-1 font-semibold text-neutral-900">
                    {formatTime(current?.createdAt || "")}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                <label className="space-y-1 text-sm">
                  <span className="text-neutral-700">身体情况描述</span>
                  <textarea
                    value={triageDesc}
                    onChange={(e) => setTriageDesc(e.target.value)}
                    className="h-20 w-full rounded-2xl border border-neutral-200 px-3 py-2"
                    placeholder="补充患者体感、既往史等"
                  />
                </label>
                <label className="space-y-1 text-sm">
                  <span className="text-neutral-700">基本病情</span>
                  <textarea
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    className="h-20 w-full rounded-2xl border border-neutral-200 px-3 py-2"
                    placeholder="主诉、病程、疼痛部位"
                  />
                </label>
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm">
                  <div>
                    <p className="text-xs text-neutral-500">已选择诊室</p>
                    <p className="mt-1 font-semibold text-neutral-900">
                      {assignedRoomId
                        ? rooms.find((item) => item.id === assignedRoomId)?.name
                        : "未选择"}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {department || "—"}
                    </p>
                  </div>
                  <button
                    className="rounded-full border border-[var(--accent-3)]/40 px-4 py-2 text-sm font-semibold text-[var(--accent-3)]"
                    onClick={handleAutoAssign}
                  >
                    自动分配
                  </button>
                </div>
                <button
                  className="rounded-full bg-neutral-900 px-4 py-2 text-sm font-semibold text-white"
                  onClick={handleComplete}
                >
                  完成分诊
                </button>
              </div>
            </section>

            <section className="panel rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="section-title text-lg font-semibold">诊室负载</h3>
                <div className="flex flex-wrap gap-2 text-xs font-semibold">
                  <button
                    className={`tab-chip ${
                      deptFilter === "全部" ? "tab-chip-active" : ""
                    }`}
                    onClick={() => setDeptFilter("全部")}
                  >
                    全部
                  </button>
                  {departments.map((item) => (
                    <button
                      key={item}
                      className={`tab-chip ${
                        deptFilter === item ? "tab-chip-active" : ""
                      }`}
                      onClick={() => setDeptFilter(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {roomCards.map((room) => {
                  const queue = queueByRoom.get(room.id) || 0;
                  const active = assignedRoomId === room.id;
                  return (
                    <div
                      key={room.id}
                      className={`rounded-2xl border px-4 py-4 text-sm transition ${
                        active
                          ? "border-[var(--accent-3)] bg-[var(--accent-3)]/10"
                          : "border-neutral-200 bg-white"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-neutral-900">
                            {room.name}
                          </p>
                          <p className="text-xs text-neutral-500">
                            医生：{room.doctor}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            queue >= room.limit
                              ? "bg-rose-100 text-rose-600"
                              : "bg-emerald-100 text-emerald-600"
                          }`}
                        >
                          排队 {queue} 人
                        </span>
                      </div>
                      <button
                        className="mt-4 w-full rounded-full border border-[var(--accent-3)]/40 px-3 py-2 text-xs font-semibold text-[var(--accent-3)]"
                        onClick={() => handleSelectRoom(room)}
                      >
                        分配到该诊室
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      ) : (
        <section className="panel rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="section-title text-lg font-semibold">
              已签到分诊列表
            </h2>
            <div className="flex flex-wrap gap-2 text-xs">
              <div className="flex items-center gap-2 rounded-full border border-neutral-200 px-3 py-2">
                <Icon name="search" className="h-4 w-4 text-neutral-500" />
                <input
                  value={listFilter.keyword}
                  onChange={(e) =>
                    setListFilter((prev) => ({
                      ...prev,
                      keyword: e.target.value,
                    }))
                  }
                  className="w-32 bg-transparent text-xs outline-none"
                  placeholder="姓名/编号"
                />
              </div>
              <select
                value={listFilter.dept}
                onChange={(e) =>
                  setListFilter((prev) => ({ ...prev, dept: e.target.value }))
                }
                className="rounded-full border border-neutral-200 px-3 py-2 text-xs"
              >
                <option value="全部">全部科室</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              <select
                value={listFilter.room}
                onChange={(e) =>
                  setListFilter((prev) => ({ ...prev, room: e.target.value }))
                }
                className="rounded-full border border-neutral-200 px-3 py-2 text-xs"
              >
                <option value="全部">全部诊室</option>
                {rooms.map((room) => (
                  <option key={room.id} value={room.name}>
                    {room.name}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-2 rounded-full border border-neutral-200 px-3 py-2">
                <Icon name="calendar" className="h-4 w-4 text-neutral-500" />
                <input
                  type="date"
                  value={listFilter.startDate}
                  onChange={(e) =>
                    setListFilter((prev) => ({
                      ...prev,
                      startDate: e.target.value,
                    }))
                  }
                  className="bg-transparent text-xs"
                />
                <span className="text-neutral-400">至</span>
                <input
                  type="date"
                  value={listFilter.endDate}
                  onChange={(e) =>
                    setListFilter((prev) => ({
                      ...prev,
                      endDate: e.target.value,
                    }))
                  }
                  className="bg-transparent text-xs"
                />
              </div>
              <div className="flex items-center gap-2 rounded-full border border-neutral-200 px-3 py-2">
                <Icon name="clock" className="h-4 w-4 text-neutral-500" />
                <input
                  type="time"
                  value={listFilter.startTime}
                  onChange={(e) =>
                    setListFilter((prev) => ({
                      ...prev,
                      startTime: e.target.value,
                    }))
                  }
                  className="bg-transparent text-xs"
                />
                <span className="text-neutral-400">至</span>
                <input
                  type="time"
                  value={listFilter.endTime}
                  onChange={(e) =>
                    setListFilter((prev) => ({
                      ...prev,
                      endTime: e.target.value,
                    }))
                  }
                  className="bg-transparent text-xs"
                />
              </div>
              <select
                value={listFilter.sort}
                onChange={(e) =>
                  setListFilter((prev) => ({ ...prev, sort: e.target.value }))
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
                  <th>分诊时间</th>
                  <th>患者</th>
                  <th>科室</th>
                  <th>诊室</th>
                  <th>分诊病情</th>
                  <th>状态</th>
                </tr>
              </thead>
              <tbody>
                {listData.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center text-xs text-neutral-400">
                      暂无分诊记录
                    </td>
                  </tr>
                ) : (
                  listData.map((item) => (
                    <tr key={item.code}>
                      <td>{formatTime(item.triageAt || item.createdAt)}</td>
                      <td className="font-semibold text-neutral-900">
                        {item.name || "未命名"} · {item.code}
                      </td>
                      <td>{item.department || "—"}</td>
                      <td>{item.roomName || "—"}</td>
                      <td className="text-xs text-neutral-600">
                        {item.symptoms || item.triageDesc || "—"}
                      </td>
                      <td>
                        <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                          item.status === "triaged"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-neutral-100 text-neutral-500"
                        }`}>
                          {item.status === "triaged" ? "已分诊" : "待分诊"}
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
