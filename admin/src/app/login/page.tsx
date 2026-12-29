"use client";

import { API_URL } from "@/lib/api";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_URL}/api/v1/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (res.ok) {
        // Store JWT token securely (for this MVP, localStorage is used. HTTP-Only cookies are better for prod).
        localStorage.setItem("admin_token", data.token);
        
        // Next.js client-side redirect to dashboard
        router.push("/");
      } else {
        setError(data.error || "Login failed");
      }
    } catch (err) {
      console.error(err);
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4">
      <div className="w-full max-w-md p-8 bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-2xl">
        <div className="mb-8 text-center">
          <h1 className="font-serif text-4xl text-white font-light tracking-wide">YANTRIX</h1>
          <p className="font-mono text-xs uppercase tracking-widest text-white/40 mt-2">Admin Portal</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <input 
              type="email"
              aria-label="Email Address"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full bg-transparent border-b border-white/20 pb-3 font-mono text-white focus:outline-none focus:border-white/60 transition-colors"
              required
            />
          </div>
          <div>
            <input 
              type="password"
              aria-label="Password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full bg-transparent border-b border-white/20 pb-3 font-mono text-white focus:outline-none focus:border-white/60 transition-colors"
              required
            />
          </div>
          
          {error && <p className="font-mono text-xs text-red-500 text-center">{error}</p>}
          
          <button 
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-white text-black font-mono text-sm uppercase tracking-widest hover:bg-white/90 transition-colors"
          >
            {loading ? "Authenticating..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}
