import Link from "next/link";
import Icon from "@/components/Icon";

const navItems = [
  { href: "/registration", label: "身份登记台", icon: "id-card" },
  { href: "/triage", label: "签到分诊台", icon: "scan" },
  { href: "/doctor", label: "诊室（医生）", icon: "stethoscope" },
  { href: "/pharmacy", label: "药房", icon: "pill" },
  { href: "/admin", label: "管理后台", icon: "settings" },
];

export default function AppHeader() {
  return (
    <header className="app-header no-print">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-3">
          <div className="logo-mark">
            <img src="/logo.jpg" alt="扶阳义诊" />
          </div>
          <div>
            <p className="text-lg font-semibold tracking-tight text-neutral-900">
              扶阳义诊平台
            </p>
            <p className="text-xs text-neutral-500">
              身份登记 · 分诊接诊 · 发药闭环
            </p>
          </div>
        </Link>
        <nav className="hidden items-center gap-3 text-sm font-medium text-neutral-700 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2 rounded-full px-3 py-2 transition-colors hover:bg-[var(--surface)] hover:text-[var(--accent-3)]"
            >
              <Icon
                name={item.icon as any}
                className="h-4 w-4 text-[var(--accent-3)]"
              />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <span className="hidden rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-[var(--accent-3)] md:inline">
            义诊现场模式
          </span>
          <Link
            href="/registration"
            className="rounded-full bg-[var(--accent-3)] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
          >
            开始登记
          </Link>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-black/5 px-4 py-2 text-xs text-neutral-600 md:hidden">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="inline-flex items-center gap-2 rounded-full border border-neutral-200 px-3 py-1"
          >
            <Icon
              name={item.icon as any}
              className="h-4 w-4 text-[var(--accent-3)]"
            />
            {item.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
