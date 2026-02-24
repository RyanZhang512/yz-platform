import Link from "next/link";

const modules = [
  {
    title: "身份登记台",
    desc: "刷卡/手录患者信息，生成义诊凭证并打印。",
    href: "/registration",
    badge: "PC Web",
  },
  {
    title: "签到分诊台",
    desc: "扫码签到、补充病情、自动分配诊室。",
    href: "/triage",
    badge: "PC Web",
  },
  {
    title: "诊室（医生）",
    desc: "扫码接诊、病案记录、处方与药房分配。",
    href: "/doctor",
    badge: "PC / H5",
  },
  {
    title: "药房",
    desc: "扫码核方、发药核销、库存同步。",
    href: "/pharmacy",
    badge: "PC / H5",
  },
  {
    title: "管理后台",
    desc: "人员配置、诊室排班、药品与统计管理。",
    href: "/admin",
    badge: "PC Web",
  },
];

const highlights = [
  "身份登记 → 分诊 → 接诊 → 发药全流程闭环",
  "二维码凭证贯穿现场业务流转",
  "诊室负载自动均衡，避免拥堵",
  "药房库存与医生端实时同步",
];

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="panel rounded-3xl px-6 py-8 md:px-10 md:py-12">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-4">
            <p className="badge inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold">
              义诊现场一体化工作台
            </p>
            <h1 className="section-title text-3xl font-semibold leading-tight md:text-4xl">
              义诊平台 · 身份登记到药房发药的全链路
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[var(--muted)] md:text-base">
              面向高峰期线下义诊场景，支持刷卡登记、扫码分诊、医生接诊、药房发药。
              通过 6 位义诊编号 + 二维码凭证串联，弱网下依然可用。
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/registration"
              className="rounded-full bg-neutral-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
            >
              开始登记
            </Link>
            <Link
              href="/triage"
              className="rounded-full border border-neutral-300 px-6 py-3 text-sm font-semibold text-neutral-800 transition hover:border-neutral-900"
            >
              进入分诊
            </Link>
          </div>
        </div>
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          {highlights.map((item) => (
            <div
              key={item}
              className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-700"
            >
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
              {item}
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        {modules.map((module) => (
          <div key={module.title} className="panel rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="section-title text-xl font-semibold">
                {module.title}
              </h2>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                {module.badge}
              </span>
            </div>
            <p className="mt-3 text-sm text-[var(--muted)]">{module.desc}</p>
            <Link
              href={module.href}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent)]"
            >
              进入模块
              <span aria-hidden>→</span>
            </Link>
          </div>
        ))}
      </section>
    </div>
  );
}


