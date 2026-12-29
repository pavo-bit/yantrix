"use client";

import { useCallback, useEffect, useState } from "react";
import { EditorialHeader } from "@/components/ui/EditorialHeader";
import { SplitPaneLayout } from "@/components/layout/SplitPaneLayout";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { apiFetch } from "@/lib/api";

interface MediaItem {
  id?: string;
  url: string;
  type: "IMAGE" | "VIDEO";
  order: number;
}

interface NamedItem {
  id: string;
  name: string;
}

interface ProjectRecord {
  id: string;
  title: string;
  slug: string;
  description: string;
  year: number;
  client: string | null;
  liveUrl: string | null;
  published: boolean;
  featured: boolean;
  order: number;
  media: MediaItem[];
  categories: NamedItem[];
  technologies: NamedItem[];
}

interface Feedback {
  type: "success" | "error";
  message: string;
}

export default function SelectedWorksCMS() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [client, setClient] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [published, setPublished] = useState(false);
  const [featured, setFeatured] = useState(false);
  const [order, setOrder] = useState<number>(0);
  const [categoriesText, setCategoriesText] = useState("");
  const [technologiesText, setTechnologiesText] = useState("");
  const [media, setMedia] = useState<MediaItem[]>([]);

  const populateForm = useCallback((project: ProjectRecord) => {
    setIsCreating(false);
    setSelectedId(project.id);
    setTitle(project.title);
    setSlug(project.slug);
    setDescription(project.description);
    setYear(project.year);
    setClient(project.client || "");
    setLiveUrl(project.liveUrl || "");
    setPublished(project.published);
    setFeatured(project.featured);
    setOrder(project.order);
    setCategoriesText(project.categories.map((c) => c.name).join(", "));
    setTechnologiesText(project.technologies.map((t) => t.name).join(", "));
    setMedia(
      project.media.map((m, i) => ({
        url: m.url,
        type: m.type === "VIDEO" ? "VIDEO" : "IMAGE",
        order: m.order ?? i + 1,
      }))
    );
  }, []);

  const resetForCreate = () => {
    setIsCreating(true);
    setSelectedId(null);
    setTitle("");
    setSlug("");
    setDescription("");
    setYear(new Date().getFullYear());
    setClient("");
    setLiveUrl("");
    setPublished(false);
    setFeatured(false);
    setOrder(projects.length + 1);
    setCategoriesText("");
    setTechnologiesText("");
    setMedia([]);
    setFeedback(null);
  };

  const fetchProjects = useCallback(
    async (selectTargetId?: string) => {
      try {
        const res = await apiFetch("/api/v1/projects");
        if (!res.ok) {
          throw new Error(`Failed to fetch projects (${res.status})`);
        }
        const data: ProjectRecord[] = await res.json();
        setProjects(data);

        const targetId = selectTargetId ?? selectedId;
        if (targetId) {
          const match = data.find((p) => p.id === targetId);
          if (match) populateForm(match);
        }
      } catch (err) {
        setFeedback({
          type: "error",
          message: err instanceof Error ? err.message : "Failed to load projects",
        });
      } finally {
        setLoading(false);
      }
    },
    [populateForm, selectedId]
  );

  useEffect(() => {
    let active = true;
    apiFetch("/api/v1/projects")
      .then(async (res) => {
        if (!res.ok) throw new Error(`Failed to fetch projects (${res.status})`);
        return res.json() as Promise<ProjectRecord[]>;
      })
      .then((data) => {
        if (active) setProjects(data);
      })
      .catch((err) => {
        if (active) {
          setFeedback({
            type: "error",
            message: err instanceof Error ? err.message : "Failed to load projects",
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const payload = {
      title,
      slug,
      description,
      year: Number(year),
      client: client.trim() || null,
      liveUrl: liveUrl.trim() || null,
      published,
      featured,
      order: Number(order),
      categories: categoriesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      technologies: technologiesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      media: media
        .filter((m) => m.url.trim())
        .map((m, idx) => ({
          url: m.url.trim(),
          type: m.type,
          order: idx + 1,
        })),
    };

    try {
      const endpoint = isCreating
        ? "/api/v1/projects"
        : `/api/v1/projects/${selectedId}`;
      const method = isCreating ? "POST" : "PUT";

      const res = await apiFetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const body = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          message: body.error || "Failed to save project",
        });
        return;
      }

      setFeedback({
        type: "success",
        message: isCreating ? "Project created." : "Project updated.",
      });
      await fetchProjects(body.id);
    } catch {
      setFeedback({ type: "error", message: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedId) return;
    setDeleting(true);
    setFeedback(null);
    try {
      const res = await apiFetch(`/api/v1/projects/${selectedId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setFeedback({
          type: "error",
          message: body.error || "Failed to delete project",
        });
        return;
      }

      setConfirmDeleteOpen(false);
      setSelectedId(null);
      setIsCreating(false);
      setFeedback({ type: "success", message: "Project deleted." });
      await fetchProjects();
    } catch {
      setFeedback({ type: "error", message: "Network error while deleting." });
    } finally {
      setDeleting(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= projects.length) return;
    const next = [...projects];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    setProjects(next);

    const res = await apiFetch("/api/v1/projects/reorder", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: next.map((p) => p.id) }),
    });
    if (!res.ok) {
      setFeedback({ type: "error", message: "Failed to save new order." });
      await fetchProjects();
    } else {
      setFeedback({ type: "success", message: "Order updated." });
    }
  };

  const ListView = (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <span className="font-mono text-xs uppercase tracking-widest text-white/50">
          Projects ({projects.length})
        </span>
        <button
          type="button"
          onClick={resetForCreate}
          className="px-3 py-1.5 bg-white text-black font-mono text-[11px] uppercase tracking-widest hover:bg-white/90 cursor-pointer"
        >
          + New Project
        </button>
      </div>

      {loading ? (
        <div className="text-white/40 font-mono text-xs">Loading projects...</div>
      ) : projects.length === 0 ? (
        <div className="text-white/40 font-mono text-xs">No projects yet.</div>
      ) : (
        <div className="space-y-2">
          {projects.map((proj, idx) => (
            <div
              key={proj.id}
              className={`border transition-all ${
                selectedId === proj.id && !isCreating
                  ? "bg-white/10 border-white/30"
                  : "bg-white/5 border-white/10 hover:bg-white/10"
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  populateForm(proj);
                }}
                className="w-full text-left p-4 cursor-pointer"
              >
                <div className="flex justify-between items-center gap-2">
                  <span className="font-serif text-lg text-white">
                    {proj.title}
                  </span>
                  <div className="flex items-center gap-2">
                    {proj.featured && (
                      <span className="font-mono text-[10px] uppercase tracking-widest px-1.5 py-0.5 border border-white/30 text-white/80">
                        Featured
                      </span>
                    )}
                    <span
                      className={`w-2 h-2 rounded-full ${
                        proj.published ? "bg-emerald-400" : "bg-white/25"
                      }`}
                      title={proj.published ? "Published" : "Draft"}
                    />
                  </div>
                </div>
                <p className="font-mono text-[10px] text-white/40 mt-1">
                  /{proj.slug} · {proj.year}
                </p>
              </button>

              <div className="flex items-center justify-end gap-2 px-4 pb-2 border-t border-white/5 pt-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, -1)}
                  className="font-mono text-[10px] text-white/50 hover:text-white disabled:opacity-25 cursor-pointer"
                >
                  Up
                </button>
                <button
                  type="button"
                  disabled={idx === projects.length - 1}
                  onClick={() => handleMove(idx, 1)}
                  className="font-mono text-[10px] text-white/50 hover:text-white disabled:opacity-25 cursor-pointer"
                >
                  Down
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const InspectorView =
    !isCreating && !selectedId ? (
      <div className="h-full flex items-center justify-center text-white/40 font-mono text-xs uppercase tracking-widest">
        Select a project or click &ldquo;+ New Project&rdquo;
      </div>
    ) : (
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-4 border-b border-white/10 pb-4">
          <h3 className="font-serif text-2xl text-white">
            {isCreating ? "New Project" : `Edit: ${title}`}
          </h3>

          <div className="flex items-center gap-3">
            {!isCreating && selectedId && (
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(true)}
                className="px-4 py-2 border border-red-500/40 text-red-400 font-mono text-xs uppercase tracking-widest hover:bg-red-500/10 cursor-pointer"
              >
                Delete
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 bg-white text-black font-mono text-xs uppercase tracking-widest hover:bg-white/90 disabled:opacity-50 cursor-pointer"
            >
              {saving ? "Saving..." : isCreating ? "Create Project" : "Save Changes"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-white/50 mb-2">
              Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white/5 border border-white/10 px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-white/40"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-white/50 mb-2">
              Slug
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="auto-generated-from-title"
              className="w-full bg-white/5 border border-white/10 px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-white/40"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-white/50 mb-2">
              Year *
            </label>
            <input
              type="number"
              required
              min={2000}
              max={2100}
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="w-full bg-white/5 border border-white/10 px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-white/40"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-white/50 mb-2">
              Client
            </label>
            <input
              type="text"
              value={client}
              onChange={(e) => setClient(e.target.value)}
              className="w-full bg-white/5 border border-white/10 px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-white/40"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-white/50 mb-2">
              Live URL
            </label>
            <input
              type="text"
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
              placeholder="https://..."
              className="w-full bg-white/5 border border-white/10 px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-white/40"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-white/50 mb-2">
              Display Order
            </label>
            <input
              type="number"
              min={0}
              value={order}
              onChange={(e) => setOrder(Number(e.target.value))}
              className="w-full bg-white/5 border border-white/10 px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-white/40"
            />
          </div>
        </div>

        <div>
          <label className="block font-mono text-[10px] uppercase tracking-widest text-white/50 mb-2">
            Description *
          </label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-white/5 border border-white/10 p-3 text-white font-mono text-sm focus:outline-none focus:border-white/40"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-white/50 mb-2">
              Categories (comma-separated)
            </label>
            <input
              type="text"
              value={categoriesText}
              onChange={(e) => setCategoriesText(e.target.value)}
              placeholder="ERP, Web Platform"
              className="w-full bg-white/5 border border-white/10 px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-white/40"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-white/50 mb-2">
              Technologies (comma-separated)
            </label>
            <input
              type="text"
              value={technologiesText}
              onChange={(e) => setTechnologiesText(e.target.value)}
              placeholder="Next.js, PostgreSQL, Prisma"
              className="w-full bg-white/5 border border-white/10 px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-white/40"
            />
          </div>
        </div>

        {/* Media management */}
        <div className="space-y-3 border-t border-white/10 pt-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-widest text-white/50">
              Media Items ({media.length})
            </span>
            <button
              type="button"
              onClick={() =>
                setMedia((prev) => [
                  ...prev,
                  { url: "", type: "IMAGE", order: prev.length + 1 },
                ])
              }
              className="px-3 py-1 border border-white/20 font-mono text-[10px] uppercase tracking-widest text-white hover:border-white/50 cursor-pointer"
            >
              + Add Media
            </button>
          </div>

          {media.map((item, idx) => (
            <div key={idx} className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={item.url}
                onChange={(e) => {
                  const val = e.target.value;
                  setMedia((prev) =>
                    prev.map((m, i) => (i === idx ? { ...m, url: val } : m))
                  );
                }}
                placeholder="https://images.unsplash.com/..."
                className="flex-1 min-w-[200px] bg-white/5 border border-white/10 px-3 py-2 text-white font-mono text-xs"
              />
              <select
                value={item.type}
                onChange={(e) => {
                  const type = e.target.value === "VIDEO" ? "VIDEO" : "IMAGE";
                  setMedia((prev) =>
                    prev.map((m, i) => (i === idx ? { ...m, type } : m))
                  );
                }}
                className="bg-[#0a0a0a] border border-white/10 px-2 py-2 text-white font-mono text-xs"
              >
                <option value="IMAGE">IMAGE</option>
                <option value="VIDEO">VIDEO</option>
              </select>
              <button
                type="button"
                onClick={() =>
                  setMedia((prev) => prev.filter((_, i) => i !== idx))
                }
                className="px-2 py-2 border border-red-500/30 text-red-400 font-mono text-xs cursor-pointer"
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-white/10">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="w-4 h-4 accent-white"
            />
            <span className="font-mono text-xs text-white/80">
              Published on public site
            </span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="w-4 h-4 accent-white"
            />
            <span className="font-mono text-xs text-white/80">Featured</span>
          </label>
        </div>
      </form>
    );

  return (
    <div className="space-y-6">
      <EditorialHeader
        title="Selected Works CMS"
        subtitle="Create, edit, reorder, publish and manage portfolio case studies"
      />

      {feedback && (
        <div
          role="alert"
          className={`p-3 border font-mono text-xs ${
            feedback.type === "error"
              ? "border-red-500/40 bg-red-500/10 text-red-300"
              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
          }`}
        >
          {feedback.message}
        </div>
      )}

      <SplitPaneLayout listSlot={ListView} inspectorSlot={InspectorView} />

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete project?"
        description={`This will permanently delete "${title}" and its media records.`}
        busy={deleting}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
