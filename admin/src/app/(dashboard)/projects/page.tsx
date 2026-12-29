"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

type Project = {
  id: string;
  title: string;
  slug: string;
  description: string;
  year: number;
  published: boolean;
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await apiFetch("/api/v1/projects");
        const data = await res.json();
        setProjects(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  if (loading) return <div className="text-white/50 font-mono">Loading telemetry...</div>;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="font-serif text-3xl font-light text-white">Project Portfolio</h1>
          <p className="font-mono text-sm text-white/40 mt-2">Manage published work</p>
        </div>
        <Link
          href="/cms/works"
          className="px-4 py-2 bg-white text-black font-mono text-xs uppercase tracking-widest hover:bg-white/90 transition-colors"
        >
          Manage in CMS
        </Link>
      </div>

      <div className="bg-[#0a0a0a] border border-white/10 rounded-xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="border-b border-white/10 font-mono text-xs uppercase tracking-widest text-white/40 bg-white/5">
            <tr>
              <th className="p-4 font-normal">Title</th>
              <th className="p-4 font-normal">Slug</th>
              <th className="p-4 font-normal">Year</th>
              <th className="p-4 font-normal">Status</th>
              <th className="p-4 font-normal text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 font-mono text-sm">
            {projects.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-white/40">No projects found.</td>
              </tr>
            ) : (
              projects.map((proj) => (
                <tr key={proj.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 text-white">{proj.title}</td>
                  <td className="p-4 text-white/60">{proj.slug}</td>
                  <td className="p-4 text-white/80">{proj.year}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs tracking-widest ${
                      proj.published ? 'bg-[var(--color-electric-cyan)]/10 text-[var(--color-electric-cyan)] border border-[var(--color-electric-cyan)]/20' : 
                      'bg-white/10 text-white/50 border border-white/20'
                    }`}>
                      {proj.published ? "PUBLISHED" : "DRAFT"}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button className="text-white/40 hover:text-white transition-colors uppercase text-xs tracking-widest">Edit</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
