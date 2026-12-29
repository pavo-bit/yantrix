"use client";

import { useEffect, useState } from "react";
import { EditorialHeader } from "@/components/ui/EditorialHeader";
import { SplitPaneLayout } from "@/components/layout/SplitPaneLayout";

export default function SelectedWorksCMS() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<any | null>(null);

  // Form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [published, setPublished] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    if (selectedProject) {
      setTitle(selectedProject.title);
      setDescription(selectedProject.description);
      setPublished(selectedProject.published);
    }
  }, [selectedProject]);

  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem("admin_token");
      const res = await fetch("http://localhost:4000/api/v1/projects", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setProjects(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!selectedProject) return;
    try {
      const token = localStorage.getItem("admin_token");
      const res = await fetch(`http://localhost:4000/api/v1/projects/${selectedProject.id}`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ title, description, published })
      });
      if (res.ok) {
        // Refresh list
        fetchProjects();
        alert("Saved successfully!");
      } else {
        alert("Failed to save.");
      }
    } catch (err) {
      console.error(err);
      alert("Network error.");
    }
  };

  const editor = (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl tracking-wide text-white">Project List</h2>
        <button className="font-mono text-[10px] uppercase tracking-widest bg-white text-black px-3 py-1.5 rounded-sm hover:bg-white/80 transition-colors">
          + New Project
        </button>
      </div>

      {loading ? (
        <div className="font-mono text-[10px] uppercase tracking-widest text-white/50">Loading projects...</div>
      ) : (
        <div className="space-y-2">
          {projects.map((project) => (
            <button
              key={project.id}
              onClick={() => setSelectedProject(project)}
              className={`w-full flex items-center justify-between p-4 border rounded-sm transition-all text-left ${
                selectedProject?.id === project.id 
                  ? "bg-white/10 border-white/20" 
                  : "bg-white/5 border-white/10 hover:bg-white/10"
              }`}
            >
              <div>
                <h3 className="font-serif text-lg tracking-wide text-white">{project.title}</h3>
                <p className="font-mono text-[10px] uppercase tracking-widest text-white/40 mt-1">
                  /{project.slug}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className={`font-mono text-[9px] uppercase tracking-widest px-2 py-0.5 rounded-sm border ${
                  project.published 
                    ? "text-[var(--color-electric-cyan)] border-[var(--color-electric-cyan)]/30 bg-[var(--color-electric-cyan)]/10" 
                    : "text-white/40 border-white/20 bg-white/5"
                }`}>
                  {project.published ? "Published" : "Draft"}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {selectedProject && (
        <div className="pt-8 border-t border-white/10 mt-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl tracking-wide text-white">Editing: {selectedProject.title}</h2>
            
            <button 
              onClick={() => setPublished(!published)}
              className={`font-mono text-[10px] uppercase tracking-widest px-3 py-1.5 rounded-sm border transition-colors ${
                published 
                  ? "text-[var(--color-electric-cyan)] border-[var(--color-electric-cyan)] hover:bg-[var(--color-electric-cyan)] hover:text-black" 
                  : "text-white/60 border-white/20 hover:text-white"
              }`}
            >
              {published ? "Unpublish" : "Publish"}
            </button>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-white/40 mb-2">Title</label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-black border border-white/10 rounded-sm px-3 py-2 text-white font-serif focus:outline-none focus:border-white/30"
              />
            </div>
            
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-white/40 mb-2">Description</label>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full bg-black border border-white/10 rounded-sm px-3 py-2 text-white/80 font-mono text-sm focus:outline-none focus:border-white/30 custom-scrollbar"
              />
            </div>
            
            <div className="flex justify-end gap-3 pt-4">
              <button className="font-mono text-[10px] uppercase tracking-widest text-white/60 hover:text-white px-4 py-2 transition-colors">
                Delete
              </button>
              <button 
                onClick={handleSave}
                className="font-mono text-[10px] uppercase tracking-widest bg-[var(--color-electric-cyan)] text-black px-6 py-2 rounded-sm hover:bg-opacity-90 transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const previewUrl = selectedProject ? `http://localhost:3000` : "http://localhost:3000";

  return (
    <div className="space-y-8">
      <EditorialHeader 
        title="Selected Works" 
        subtitle="Manage portfolio projects and media" 
      />
      <SplitPaneLayout 
        editor={editor}
        previewUrl={previewUrl}
      />
    </div>
  );
}
