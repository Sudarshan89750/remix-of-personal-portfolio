import Link from "next/link"
import { db } from "@/db"
import { winners, competitions } from "@/db/schema"
import { desc } from "drizzle-orm"
import { Plus, Pencil, ExternalLink, Gift, Banknote } from "lucide-react"
import { DeleteButton } from "./delete-button"
import type { PrizeItem } from "@/data/competitions"

export const revalidate = 0

export default async function WinnersList() {
  const allWinners = await db.select().from(winners).orderBy(desc(winners.createdAt))
  const totalCount = allWinners.length

  const compMap = new Map<number, string>()
  try {
    const comps = await db.select({ id: competitions.id, title: competitions.title }).from(competitions)
    comps.forEach((c) => compMap.set(c.id, c.title))
  } catch {}

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="admin-title">Winners</h1>
          <p className="admin-muted mt-2 text-xs">{totalCount} total</p>
        </div>
        <Link
          href="/admin/winners/new"
          className="admin-primary"
        >
          <Plus className="size-4" />
          Add Winner
        </Link>
      </div>

      {allWinners.length === 0 ? (
        <div className="admin-card p-12 text-center">
          <p className="text-muted-foreground text-sm">No winners yet.</p>
          <Link href="/admin/winners/new" className="text-brand text-sm mt-2 inline-block">
            Add your first winner
          </Link>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left">
                <th className="p-3 font-medium">Rank</th>
                <th className="p-3 font-medium">Name</th>
                <th className="p-3 font-medium">Instagram</th>
                <th className="p-3 font-medium">Competition</th>
                <th className="p-3 font-medium">Prizes</th>
                <th className="p-3 font-medium">Photo</th>
                <th className="p-3 font-medium w-24">Actions</th>
              </tr>
            </thead>
            <tbody>
              {allWinners.map((w) => {
                const prizeList = (w.prizes as PrizeItem[] | null)
                return (
                <tr key={w.id} className="transition-colors">
                  <td className="p-3">
                    <span className="font-mono text-xs bg-zinc-800 px-2 py-0.5 rounded">#{w.position}</span>
                  </td>
                  <td className="p-3 font-medium">{w.name}</td>
                  <td className="p-3">
                    <a href={`https://instagram.com/${w.instagramHandle.replace("@", "")}`} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-brand flex items-center gap-1">
                      {w.instagramHandle} <ExternalLink className="size-3" />
                    </a>
                  </td>
                  <td className="p-3 text-zinc-400 text-xs">{compMap.get(w.competitionId) || `ID: ${w.competitionId}`}</td>
                  <td className="p-3">
                    {prizeList?.length ? (
                      <div className="flex flex-wrap gap-1">
                        {prizeList.map((p, i) => (
                          <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-zinc-800 text-foreground border border-zinc-700">
                            {p.type === "cash" ? <Banknote className="size-3" /> : <Gift className="size-3" />}
                            {p.label}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="p-3">
                    {w.photoUrl ? (
                      <a href={w.photoUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-zinc-500 hover:text-red-400">View</a>
                    ) : (
                      <span className="text-xs text-zinc-600">—</span>
                    )}
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <Link href={`/admin/winners/${w.id}`} className="p-1.5 rounded-md hover:bg-zinc-700 text-zinc-400 hover:text-foreground transition-colors">
                        <Pencil className="size-3.5" />
                      </Link>
                      <DeleteButton id={w.id} />
                    </div>
                  </td>
                </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
