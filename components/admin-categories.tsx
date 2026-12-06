"use client";

import { FormEvent, useState } from "react";
import { ApiError, categoriesApi } from "@/lib/api";
import { useCategories } from "@/lib/use-categories";
import type { JobCategoryRecord } from "@/lib/types";

export function AdminCategories() {
  const { tree, loading, error, reload } = useCategories({ includeInactive: true });
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [newCat, setNewCat] = useState("");
  const [subDrafts, setSubDrafts] = useState<Record<string, string>>({});
  const [openId, setOpenId] = useState<string | null>(null);

  async function run(key: string, fn: () => Promise<unknown>) {
    setBusy(key);
    setErr("");
    setMsg("");
    try {
      await fn();
      await reload();
      setMsg("Saved.");
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Action failed.");
    } finally {
      setBusy("");
    }
  }

  function onAddCategory(e: FormEvent) {
    e.preventDefault();
    const name = newCat.trim();
    if (!name) return;
    void run("add-cat", async () => {
      await categoriesApi.create(name);
      setNewCat("");
    });
  }

  function onAddSub(cat: JobCategoryRecord) {
    const name = (subDrafts[cat.id] ?? "").trim();
    if (!name) return;
    void run(`add-sub-${cat.id}`, async () => {
      await categoriesApi.createSub(cat.id, name);
      setSubDrafts((prev) => ({ ...prev, [cat.id]: "" }));
      setOpenId(cat.id);
    });
  }

  return (
    <>
      {(error || err) ? <p className="admin-banner">{error || err}</p> : null}
      {msg ? <p className="sub" style={{ color: "var(--color-success)" }}>{msg}</p> : null}

      <section className="panel" style={{ padding: 20 }}>
        <div className="panel-head">
          <h3>Add category</h3>
        </div>
        <form onSubmit={onAddCategory} className="work-filters">
          <input
            className="input-field"
            value={newCat}
            onChange={(e) => setNewCat(e.target.value)}
            placeholder="e.g. Styling & makeup"
            maxLength={80}
            aria-label="New category name"
          />
          <button type="submit" className="btn btn-primary btn-small" disabled={!!busy || !newCat.trim()}>
            {busy === "add-cat" ? "Adding…" : "Add category"}
          </button>
        </form>
        <p className="sub" style={{ marginTop: 10 }}>
          Categories power the post-brief form and work filters. Add subcategories under each one.
        </p>
      </section>

      {loading ? (
        <div className="empty">Loading categories…</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {tree.map((cat) => {
            const open = openId === cat.id;
            return (
              <section className="panel" key={cat.id} style={{ padding: 18 }}>
                <div className="panel-head" style={{ marginBottom: 10 }}>
                  <div>
                    <h3 style={{ margin: 0 }}>
                      {cat.name}{" "}
                      {!cat.isActive ? <span className="tag gray">Hidden</span> : null}
                    </h3>
                    <p className="sub" style={{ marginTop: 4 }}>
                      {cat.subcategories.length === 1
                        ? "1 subcategory"
                        : `${cat.subcategories.length} subcategories`}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-small"
                      onClick={() => setOpenId(open ? null : cat.id)}
                    >
                      {open ? "Hide" : "Manage"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-soft btn-small"
                      disabled={!!busy}
                      onClick={() =>
                        run(`toggle-${cat.id}`, () =>
                          categoriesApi.update(cat.id, { isActive: !cat.isActive })
                        )
                      }
                    >
                      {cat.isActive ? "Hide" : "Show"}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-small"
                      disabled={!!busy}
                      onClick={() => {
                        if (!window.confirm(`Delete “${cat.name}” and its subcategories?`)) return;
                        void run(`del-${cat.id}`, () => categoriesApi.remove(cat.id));
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {open ? (
                  <>
                    <div className="work-list" style={{ boxShadow: "none", padding: "0 4px" }}>
                      {cat.subcategories.length === 0 ? (
                        <div className="empty" style={{ padding: "16px 0" }}>
                          No subcategories yet.
                        </div>
                      ) : (
                        cat.subcategories.map((sub) => (
                          <div className="job-row" key={sub.id}>
                            <div>
                              <h4 className="job-title">
                                {sub.name}{" "}
                                {!sub.isActive ? <span className="tag gray">Hidden</span> : null}
                              </h4>
                            </div>
                            <div style={{ display: "flex", gap: 8 }}>
                              <button
                                type="button"
                                className="btn btn-soft btn-small"
                                disabled={!!busy}
                                onClick={() =>
                                  run(`sub-toggle-${sub.id}`, () =>
                                    categoriesApi.updateSub(sub.id, { isActive: !sub.isActive })
                                  )
                                }
                              >
                                {sub.isActive ? "Hide" : "Show"}
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary btn-small"
                                disabled={!!busy}
                                onClick={() => {
                                  if (!window.confirm(`Delete “${sub.name}”?`)) return;
                                  void run(`sub-del-${sub.id}`, () => categoriesApi.removeSub(sub.id));
                                }}
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="work-filters" style={{ marginTop: 12 }}>
                      <input
                        className="input-field"
                        value={subDrafts[cat.id] ?? ""}
                        onChange={(e) =>
                          setSubDrafts((prev) => ({ ...prev, [cat.id]: e.target.value }))
                        }
                        placeholder="Add subcategory"
                        maxLength={80}
                        aria-label={`New subcategory for ${cat.name}`}
                      />
                      <button
                        type="button"
                        className="btn btn-primary btn-small"
                        disabled={!!busy || !(subDrafts[cat.id] ?? "").trim()}
                        onClick={() => onAddSub(cat)}
                      >
                        {busy === `add-sub-${cat.id}` ? "Adding…" : "Add subcategory"}
                      </button>
                    </div>
                  </>
                ) : null}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
