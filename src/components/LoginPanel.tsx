"use client";

import { useEffect, useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { Session, loginWithCredentials } from "@/lib/auth";
import { Staff, getStaff, seedMockData } from "@/lib/mockStore";

export default function LoginPanel({
  role,
  title,
  description,
  onAuthed,
}: {
  role: Staff["role"];
  title: string;
  description: string;
  onAuthed: (session: Session) => void;
}) {
  const [account, setAccount] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [staff, setStaff] = useState<Staff[]>([]);

  useEffect(() => {
    seedMockData();
    setStaff(getStaff());
  }, []);

  const hints = useMemo(
    () => staff.filter((item) => item.role === role),
    [staff, role]
  );

  const handleLogin = () => {
    const result = loginWithCredentials(account, password, role);
    if (!result.ok || !result.session) {
      setError(result.message || "登录失败，请重试。");
      return;
    }
    setError("");
    onAuthed(result.session);
  };

  return (
    <div className="grid min-h-[60vh] place-items-center">
      <section className="panel w-full max-w-xl rounded-3xl p-8">
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-3)]/10 px-3 py-1 text-xs font-semibold text-[var(--accent-3)]">
              <Icon name="user-check" className="h-4 w-4" />
              {role} 登录
            </p>
            <h1 className="mt-4 text-2xl font-semibold">{title}</h1>
            <p className="mt-2 text-sm text-[var(--muted)]">{description}</p>
          </div>
          <div className="hidden rounded-2xl border border-[var(--accent-3)]/20 bg-[var(--accent-3)]/5 p-4 text-xs text-[var(--muted)] md:block">
            <p className="font-semibold text-[var(--accent-3)]">演示账号</p>
            <div className="mt-2 space-y-1">
              {hints.length === 0 ? (
                <p>请先在管理后台添加人员账号。</p>
              ) : (
                hints.slice(0, 3).map((item) => (
                  <div key={item.id}>
                    {item.account || item.phone} / {item.password || "123456"}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="text-neutral-700">账号</span>
            <input
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              className="w-full rounded-2xl border border-neutral-200 px-3 py-2"
              placeholder="请输入账号"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-neutral-700">密码</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-2xl border border-neutral-200 px-3 py-2"
              placeholder="默认 123456"
            />
          </label>
        </div>
        {error ? (
          <p className="mt-3 text-xs font-semibold text-rose-600">{error}</p>
        ) : null}
        <button
          className="mt-5 w-full rounded-full bg-[var(--accent-3)] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          onClick={handleLogin}
        >
          登录进入工作台
        </button>
      </section>
    </div>
  );
}
