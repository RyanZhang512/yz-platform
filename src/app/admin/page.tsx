"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import LoginPanel from "@/components/LoginPanel";
import { Session, clearSession, getSession } from "@/lib/auth";
import { seedMockData } from "@/lib/mockStore";

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    seedMockData();
    const existing = getSession();
    // 只允许"管理后台"角色登录
    setSession(existing?.role === "管理后台" ? existing : null);
  }, []);

  if (!session) {
    return (
      <LoginPanel
        role="管理后台"
        title="管理后台"
        description="管理员登录后可访问所有工作台，并管理系统配置。"
        onAuthed={setSession}
      />
    );
  }

  return (
    <div className="space-y-6">
      <section className="panel rounded-3xl p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="section-title text-2xl font-semibold">管理后台</h1>
            <p className="text-sm text-[var(--muted)]">
              系统管理、数据统计与配置。
            </p>
            <p className="mt-2 text-xs text-neutral-500">
              当前管理员：{session.name}（{session.account}）
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="stat-card">
              <p className="text-xs text-neutral-500">管理员权限</p>
              <p className="mt-1 text-sm font-semibold text-neutral-900">
                可访问所有工作台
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

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <section className="panel rounded-3xl p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-3)]/10">
              <Icon name="id-card" className="h-6 w-6 text-[var(--accent-3)]" />
            </div>
            <div>
              <h3 className="section-title text-base font-semibold">
                身份登记台
              </h3>
              <p className="text-xs text-neutral-500">患者登记与凭证生成</p>
            </div>
          </div>
          <a
            href="/registration"
            className="mt-4 block w-full rounded-full border border-[var(--accent-3)]/40 px-4 py-2 text-center text-sm font-semibold text-[var(--accent-3)] transition hover:bg-[var(--accent-3)]/5"
          >
            进入工作台
          </a>
        </section>

        <section className="panel rounded-3xl p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-3)]/10">
              <Icon name="scan" className="h-6 w-6 text-[var(--accent-3)]" />
            </div>
            <div>
              <h3 className="section-title text-base font-semibold">
                签到分诊台
              </h3>
              <p className="text-xs text-neutral-500">患者签到与诊室分配</p>
            </div>
          </div>
          <a
            href="/triage"
            className="mt-4 block w-full rounded-full border border-[var(--accent-3)]/40 px-4 py-2 text-center text-sm font-semibold text-[var(--accent-3)] transition hover:bg-[var(--accent-3)]/5"
          >
            进入工作台
          </a>
        </section>

        <section className="panel rounded-3xl p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-3)]/10">
              <Icon
                name="stethoscope"
                className="h-6 w-6 text-[var(--accent-3)]"
              />
            </div>
            <div>
              <h3 className="section-title text-base font-semibold">
                诊室（医生）
              </h3>
              <p className="text-xs text-neutral-500">接诊、开方与处方管理</p>
            </div>
          </div>
          <a
            href="/doctor"
            className="mt-4 block w-full rounded-full border border-[var(--accent-3)]/40 px-4 py-2 text-center text-sm font-semibold text-[var(--accent-3)] transition hover:bg-[var(--accent-3)]/5"
          >
            进入工作台
          </a>
        </section>

        <section className="panel rounded-3xl p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-3)]/10">
              <Icon name="pill" className="h-6 w-6 text-[var(--accent-3)]" />
            </div>
            <div>
              <h3 className="section-title text-base font-semibold">药房</h3>
              <p className="text-xs text-neutral-500">处方核对与发药管理</p>
            </div>
          </div>
          <a
            href="/pharmacy"
            className="mt-4 block w-full rounded-full border border-[var(--accent-3)]/40 px-4 py-2 text-center text-sm font-semibold text-[var(--accent-3)] transition hover:bg-[var(--accent-3)]/5"
          >
            进入工作台
          </a>
        </section>
      </div>

      <section className="panel rounded-3xl p-6">
        <h2 className="section-title text-lg font-semibold">管理员说明</h2>
        <div className="mt-4 space-y-3 text-sm text-neutral-700">
          <div className="rounded-2xl border border-[var(--accent-3)]/20 bg-[var(--accent-3)]/5 p-4">
            <p className="font-semibold text-[var(--accent-3)]">
              <Icon
                name="clipboard"
                className="mr-2 inline-block h-4 w-4"
              />
              管理员权限说明
            </p>
            <ul className="mt-2 space-y-1 text-xs">
              <li>✓ 可以使用管理员账号登录所有工作台</li>
              <li>✓ 可以查看所有患者、诊室、药房数据</li>
              <li>✓ 可以执行所有业务操作（登记、分诊、接诊、发药）</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
            <p className="font-semibold text-neutral-700">系统功能</p>
            <p className="mt-2 text-xs text-neutral-600">
              本系统为线下义诊场景设计，支持身份登记、签到分诊、医生接诊、药房发药的完整业务流程。
              当前版本使用浏览器本地存储（localStorage），数据仅保存在当前浏览器中。
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
