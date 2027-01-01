"use client";

import { apiFetch } from "@/lib/api";
import { useEffect, useState } from "react";

type Inquiry = {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  company?: string | null;
  budget: string;
  services: string;
  timeline: string;
  message?: string | null;
  status: string;
  createdAt: string;
};

export default function InquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchInquiries = async () => {
      try {
        const res = await apiFetch("/api/v1/inquiries");
        if (!res.ok) {
          throw new Error("Unauthorized or server error");
        }
        const data = await res.json();
        setInquiries(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Request failed");
      } finally {
        setLoading(false);
      }
    };

    fetchInquiries();
  }, []);

  if (loading) return <div className="text-white/50 font-mono">Loading inquiries...</div>;
  if (error) return <div className="text-red-400 font-mono">Error: {error}</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-light text-white">Client Inquiries</h1>
        <p className="font-mono text-sm text-white/40 mt-2">
          Incoming leads with phone, company, service, budget, and project notes
        </p>
      </div>

      <div className="bg-[#0a0a0a] border border-white/10 rounded-xl overflow-x-auto">
        <table className="w-full text-left min-w-[900px]">
          <thead className="border-b border-white/10 font-mono text-xs uppercase tracking-widest text-white/40 bg-white/5">
            <tr>
              <th className="p-4 font-normal">Date</th>
              <th className="p-4 font-normal">Client</th>
              <th className="p-4 font-normal">Phone & Email</th>
              <th className="p-4 font-normal">Company</th>
              <th className="p-4 font-normal">Service</th>
              <th className="p-4 font-normal">Budget</th>
              <th className="p-4 font-normal">Message</th>
              <th className="p-4 font-normal">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 font-mono text-sm">
            {inquiries.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-8 text-center text-white/40">
                  No inquiries found.
                </td>
              </tr>
            ) : (
              inquiries.map((inq) => (
                <tr key={inq.id} className="hover:bg-white/5 transition-colors align-top">
                  <td className="p-4 text-white/60 whitespace-nowrap">
                    {new Date(inq.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-white font-medium">{inq.name}</td>
                  <td className="p-4 text-white/80">
                    <div>{inq.phone || "—"}</div>
                    {inq.email && <div className="text-xs text-white/50 mt-1">{inq.email}</div>}
                  </td>
                  <td className="p-4 text-white/70">{inq.company || "—"}</td>
                  <td className="p-4 text-white/80">{inq.services}</td>
                  <td className="p-4 text-white/80 whitespace-nowrap">{inq.budget}</td>
                  <td className="p-4 text-white/70 max-w-xs break-words">{inq.message || "—"}</td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-1 rounded text-xs tracking-widest ${
                        inq.status === "PENDING"
                          ? "bg-white/10 text-white border border-white/20"
                          : inq.status === "ACCEPTED"
                          ? "bg-green-500/10 text-green-400 border border-green-500/20"
                          : "bg-red-500/10 text-red-400 border border-red-500/20"
                      }`}
                    >
                      {inq.status}
                    </span>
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
