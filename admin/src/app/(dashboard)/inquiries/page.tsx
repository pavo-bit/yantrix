"use client";

import { useEffect, useState } from "react";

type Inquiry = {
  id: string;
  name: string;
  email: string;
  budget: string;
  services: string;
  timeline: string;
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
        const token = localStorage.getItem("admin_token");
        const res = await fetch("http://localhost:4000/api/v1/inquiries", {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (!res.ok) {
          throw new Error("Unauthorized or server error");
        }
        
        const data = await res.json();
        setInquiries(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchInquiries();
  }, []);

  if (loading) return <div className="text-white/50 font-mono">Loading telemetry...</div>;
  if (error) return <div className="text-red-500 font-mono">Error: {error}</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-light text-white">Client Inquiries</h1>
        <p className="font-mono text-sm text-white/40 mt-2">Manage incoming leads from the Discovery Portal</p>
      </div>

      <div className="bg-[#0a0a0a] border border-white/10 rounded-xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="border-b border-white/10 font-mono text-xs uppercase tracking-widest text-white/40 bg-white/5">
            <tr>
              <th className="p-4 font-normal">Date</th>
              <th className="p-4 font-normal">Client Name</th>
              <th className="p-4 font-normal">Email</th>
              <th className="p-4 font-normal">Services</th>
              <th className="p-4 font-normal">Budget</th>
              <th className="p-4 font-normal">Timeline</th>
              <th className="p-4 font-normal">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 font-mono text-sm">
            {inquiries.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-white/40">No inquiries found.</td>
              </tr>
            ) : (
              inquiries.map((inq) => (
                <tr key={inq.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 text-white/60">{new Date(inq.createdAt).toLocaleDateString()}</td>
                  <td className="p-4 text-white">{inq.name}</td>
                  <td className="p-4 text-white/60">{inq.email}</td>
                  <td className="p-4 text-white/80">{inq.services}</td>
                  <td className="p-4 text-white/80">{inq.budget}</td>
                  <td className="p-4 text-white/80">{inq.timeline}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs tracking-widest ${
                      inq.status === 'PENDING' ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' : 
                      inq.status === 'ACCEPTED' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 
                      'bg-red-500/10 text-red-500 border border-red-500/20'
                    }`}>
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
