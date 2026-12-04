import Link from "next/link";
import { db } from "@/db";
import { competitions, winners, registrations } from "@/db/schema";
import { desc, count } from "drizzle-orm";
import { Plus, Award, Trophy, Users, ArrowUpRight, Camera, CircleCheck } from "lucide-react";

export const revalidate = 0;

function MetricCard({ label, value, note, icon: Icon, tone = "mint" }: { label: string; value: number; note: string; icon: typeof Award; tone?: "mint" | "lilac" | "sand" | "blue" }) {
  const tones = {
    mint: "bg-[#e5f2eb] text-[#28624f]",
    lilac: "bg-[#eeecff] text-[#6c63b4]",
    sand: "bg-[#f7f0df] text-[#8b6c32]",
    blue: "bg-[#e8eff8] text-[#52739b]",
  };
  return (
    <article className="admin-card admin-stat">
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div>
          <p className="admin-stat-label mt-0">{label}</p>
          <p className="admin-stat-value mt-3 tabular-nums">{value.toLocaleString("en-IN")}</p>
          <p className="admin-stat-label">{note}</p>
        </div>
        <span className={tones[tone] + " grid size-10 shrink-0 place-items-center rounded-2xl"}><Icon className="size-[18px]" /></span>
      </div>
    </article>
  );
}

export default async function AdminDashboard() {
  const [compCount, winnerCount, regCount, latestCompetitions, allCompetitions, recentRegistrations] = await Promise.all([
    db.select({ count: count() }).from(competitions),
    db.select({ count: count() }).from(winners),
    db.select({ count: count() }).from(registrations),
    db.select().from(competitions).orderBy(desc(competitions.id)).limit(5),
    db.select({ status: competitions.status }).from(competitions),
    db.select({ createdAt: registrations.createdAt }).from(registrations).orderBy(desc(registrations.createdAt)).limit(500),
  ]);

  const totalCompetitions = allCompetitions.length;
  const openCount = allCompetitions.filter((item) => item.status === "open").length;
  const upcomingCount = allCompetitions.filter((item) => item.status === "upcoming").length;
  const closedCount = totalCompetitions - openCount - upcomingCount;
  const statusRows = [
    { label: "Open", value: openCount, color: "#367e69" },
    { label: "Upcoming", value: upcomingCount, color: "#aaa1ef" },
    { label: "Closed / other", value: closedCount, color: "#d7b66f" },
  ];
  const today = new Date();
  const daily = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setHours(0, 0, 0, 0);
    date.setDate(today.getDate() - (6 - index));
    const next = new Date(date);
    next.setDate(date.getDate() + 1);
    const value = recentRegistrations.filter((item) => {
      if (!item.createdAt) return false;
      const created = new Date(item.createdAt);
      return created >= date && created < next;
    }).length;
    return { label: date.toLocaleDateString("en-IN", { weekday: "short" }), value };
  });
  const maxDaily = Math.max(1, ...daily.map((item) => item.value));
  const totalRegistrations = regCount[0]?.count ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="admin-kicker">PhotoGigs · Studio overview</p>
          <h1 className="admin-title mt-2">Good morning, Admin.</h1>
          <p className="admin-muted mt-2 text-sm">A clear view of your creative community and competition activity.</p>
        </div>
        <Link href="/admin/competitions/new" className="admin-primary w-fit"><Plus className="size-4" /> Create competition</Link>
      </div>

      <section className="admin-stats-grid grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Platform metrics">
        <MetricCard label="Competitions" value={compCount[0]?.count ?? 0} note="Total created" icon={Award} />
        <MetricCard label="Registrations" value={totalRegistrations} note="All-time entries" icon={Users} tone="lilac" />
        <MetricCard label="Winners" value={winnerCount[0]?.count ?? 0} note="Published results" icon={Trophy} tone="sand" />
        <MetricCard label="Live competitions" value={openCount} note="Currently open" icon={CircleCheck} tone="blue" />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.35fr_.85fr]">
        <article className="admin-card overflow-hidden bg-[#174f45] p-6 text-white sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#b9d9cb]">Your community, in focus</p>
              <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-[-.04em] sm:text-4xl">Create space for the next great frame.</h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-white/70">Keep competitions fresh, celebrate standout photographers and make it easy for creators to take part.</p>
            </div>
            <span className="hidden size-16 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 sm:flex"><Camera className="size-7 text-[#c8e5d8]" /></span>
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/admin/competitions/new" className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-[#173e35] transition hover:-translate-y-0.5"><Plus className="size-4" /> New competition</Link>
            <Link href="/admin/registrations" className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10">View registrations <ArrowUpRight className="size-3.5" /></Link>
          </div>
          <div className="mt-8 flex items-center gap-2 text-[10px] text-white/60"><span className="size-1.5 rounded-full bg-[#9bd7b4]" /> Live data from your PhotoGigs database</div>
        </article>

        <article className="admin-card p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div><p className="text-sm font-bold">Competition status</p><p className="admin-muted mt-1 text-[11px]">Current catalogue breakdown</p></div>
            <span className="rounded-full bg-surface-alt px-2.5 py-1 text-[10px] font-semibold">{totalCompetitions} total</span>
          </div>
          <div className="mt-6 flex h-3 overflow-hidden rounded-full bg-surface-alt">
            {statusRows.map((item) => <span key={item.label} style={{ width: totalCompetitions ? (item.value / totalCompetitions * 100) + "%" : "0%", background: item.color }} />)}
          </div>
          <div className="mt-6 space-y-4">
            {statusRows.map((item) => <div key={item.label} className="flex items-center justify-between gap-4"><div className="flex items-center gap-2.5"><span className="size-2.5 rounded-full" style={{ background: item.color }} /><span className="text-xs text-muted-foreground">{item.label}</span></div><span className="text-sm font-bold tabular-nums">{item.value}</span></div>)}
          </div>
          <Link href="/admin/competitions" className="mt-6 inline-flex items-center gap-1 text-xs font-bold text-brand">Manage competitions <ArrowUpRight className="size-3.5" /></Link>
        </article>
      </section>

      <section className="admin-chart-grid grid gap-4 lg:grid-cols-2">
        <article className="admin-card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3"><div><h2 className="text-sm font-bold">Registration activity</h2><p className="admin-muted mt-1 text-[11px]">New registrations · last 7 days</p></div><span className="rounded-full bg-[#e5f2eb] px-2.5 py-1 text-[10px] font-semibold text-[#28624f]">Recent</span></div>
          <div className="mt-6 flex h-36 items-end gap-3">
            {daily.map((item, index) => <div key={item.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"><span className="text-[10px] font-semibold tabular-nums text-muted-foreground">{item.value || ""}</span><div className={"admin-bar w-full max-w-9 " + (index === daily.length - 1 ? "is-active" : "")} style={{ height: Math.max(5, item.value / maxDaily * 100) + "%" }} /><span className="text-[10px] text-muted-foreground">{item.label}</span></div>)}
          </div>
        </article>

        <article className="admin-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3"><div><h2 className="text-sm font-bold">Latest competitions</h2><p className="admin-muted mt-1 text-[11px]">Recently created briefs</p></div><Link href="/admin/competitions" className="text-xs font-bold text-brand">View all <ArrowUpRight className="inline size-3.5" /></Link></div>
          <div className="mt-4 divide-y divide-border">
            {latestCompetitions.length ? latestCompetitions.map((competition) => (
              <Link key={competition.id} href={"/admin/competitions/" + competition.id} className="flex items-center justify-between gap-3 py-3 transition hover:opacity-75">
                <div className="min-w-0"><p className="truncate text-xs font-semibold">{competition.title}</p><p className="admin-muted mt-1 text-[10px]">Season {competition.season} · {competition.deadline?.toString() || "No deadline"}</p></div>
                <span className={"shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold " + (competition.status === "open" ? "bg-[#e5f2eb] text-[#28624f]" : competition.status === "upcoming" ? "bg-[#eeecff] text-[#6c63b4]" : "bg-surface-alt text-muted-foreground")}>{competition.status}</span>
              </Link>
            )) : <p className="admin-muted py-8 text-center text-xs">No competitions yet. Create your first competition.</p>}
          </div>
        </article>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Link href="/admin/competitions" className="admin-card flex items-center gap-3 p-4 transition hover:-translate-y-0.5"><span className="grid size-10 place-items-center rounded-2xl bg-[#e5f2eb] text-[#28624f]"><Award className="size-4" /></span><span className="min-w-0"><b className="block text-xs">Manage competitions</b><small className="admin-muted mt-1 block text-[10px]">Create, edit and publish</small></span><ArrowUpRight className="ml-auto size-4 text-muted-foreground" /></Link>
        <Link href="/admin/registrations" className="admin-card flex items-center gap-3 p-4 transition hover:-translate-y-0.5"><span className="grid size-10 place-items-center rounded-2xl bg-[#eeecff] text-[#6c63b4]"><Users className="size-4" /></span><span className="min-w-0"><b className="block text-xs">Review registrations</b><small className="admin-muted mt-1 block text-[10px]">View entrants and payments</small></span><ArrowUpRight className="ml-auto size-4 text-muted-foreground" /></Link>
        <Link href="/admin/winners" className="admin-card flex items-center gap-3 p-4 transition hover:-translate-y-0.5"><span className="grid size-10 place-items-center rounded-2xl bg-[#f7f0df] text-[#8b6c32]"><Trophy className="size-4" /></span><span className="min-w-0"><b className="block text-xs">Manage winners</b><small className="admin-muted mt-1 block text-[10px]">Celebrate the finalists</small></span><ArrowUpRight className="ml-auto size-4 text-muted-foreground" /></Link>
      </section>
    </div>
  );
}
