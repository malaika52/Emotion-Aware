import { useState } from "react";

interface AuthFormProps {
  mode: "login" | "signup";
  onSubmit: (payload: { name?: string; email: string; password: string }) => Promise<void>;
  busy: boolean;
}

export default function AuthForm({ mode, onSubmit, busy }: AuthFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form
      className="rounded-[2rem] bg-white/90 p-8 shadow-float backdrop-blur"
      onSubmit={async (event) => {
        event.preventDefault();
        await onSubmit({ name, email, password });
      }}
    >
      <div className="mb-6">
        <p className="font-display text-3xl text-ink">{mode === "login" ? "Welcome back" : "Create your space"}</p>
        <p className="mt-2 text-sm text-slate">Track emotional patterns with multimodal insight and gentle recommendations.</p>
      </div>

      {mode === "signup" && (
        <label className="mb-4 block text-sm text-ink">
          Name
          <input className="mt-2 w-full rounded-2xl border border-slate/20 px-4 py-3" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
      )}

      <label className="mb-4 block text-sm text-ink">
        Email
        <input className="mt-2 w-full rounded-2xl border border-slate/20 px-4 py-3" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>

      <label className="mb-6 block text-sm text-ink">
        Password
        <input type="password" className="mt-2 w-full rounded-2xl border border-slate/20 px-4 py-3" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>

      <button className="w-full rounded-2xl bg-ink px-4 py-3 text-white transition hover:bg-moss disabled:opacity-70" disabled={busy}>
        {busy ? "Please wait..." : mode === "login" ? "Login" : "Sign up"}
      </button>
    </form>
  );
}
