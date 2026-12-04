import Link from "next/link"
import { db } from "@/db"
import { competitions } from "@/db/schema"
import { desc } from "drizzle-orm"
import { Plus, Pencil } from "lucide-react"
import { DeleteButton } from "./delete-button"

export const revalidate = 0

export default async function CompetitionsList() {
  const allCompetitions = await db.select().from(competitions).orderBy(desc(competitions.id))
  const totalCount = allCompetitions.length

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="admin-title">Competitions</h1>
          <p className="admin-muted mt-2 text-xs">{totalCount} total</p>
        </div>
        <Link
          href="/admin/competitions/new"
          className="admin-primary"
        >
          <Plus className="size-4" />
          New Competition
        </Link>
      </div>

      {allCompetitions.length === 0 ? (
        <div className="admin-card p-12 text-center">
          <p className="text-muted-foreground text-sm">No competitions yet.</p>
          <Link href="/admin/competitions/new" className="text-brand text-sm mt-2 inline-block">Create one</Link>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left">
                <th className="p-3 font-medium">ID</th>
                <th className="p-3 font-medium">Title</th>
                <th className="p-3 font-medium">Season</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium">Prize</th>
                <th className="p-3 font-medium">Slug</th>
                <th className="p-3 font-medium w-24">Actions</th>
              </tr>
            </thead>
            <tbody>
              {allCompetitions.map((c) => (
                <tr key={c.id} className="transition-colors">
                  <td className="p-3 text-muted-foreground font-mono text-xs">{c.id}</td>
                  <td className="p-3 font-medium">{c.title}</td>
                  <td className="p-3 text-muted-foreground">S{c.season}</td>
                  <td className="p-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${c.status === "open" ? "bg-[#e5f2eb] text-[#28624f]" : c.status === "upcoming" ? "bg-[#eeecff] text-[#6c63b4]" : "bg-surface-alt text-muted-foreground"}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="p-3 text-foreground">₹{c.prizeINR?.toLocaleString()}</td>
                  <td className="p-3 text-zinc-500 font-mono text-xs">{c.slug}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <Link href={`/admin/competitions/${c.id}`} className="p-1.5 rounded-md hover:bg-zinc-700 text-zinc-400 hover:text-foreground transition-colors">
                        <Pencil className="size-3.5" />
                      </Link>
                      <DeleteButton id={c.id} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
