import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import { login, setAuthToken, signup } from "../lib/api";
import { saveSession } from "../lib/storage";

export default function AuthPage({ mode }: { mode: "login" | "signup" }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
      <div className="grid max-w-5xl gap-10 lg:grid-cols-[1.1fr,0.9fr]">
        <div className="rounded-[2.5rem] bg-ink p-10 text-white shadow-float">
          <p className="text-sm uppercase tracking-[0.35em] text-sand">Emotion-aware system</p>
          <h1 className="mt-6 font-display text-5xl leading-tight">Multimodal emotion tracking with memory, prediction, and care-forward guidance.</h1>
          <p className="mt-6 text-lg text-white/80">
            Upload visual and voice signals, analyze recent emotional history, and surface trends that help users notice change early.
          </p>
        </div>

        <div>
          <AuthForm
            mode={mode}
            busy={busy}
            onSubmit={async ({ name, email, password }) => {
              setBusy(true);
              setError(null);
              try {
                const result =
                  mode === "login"
                    ? await login(email, password)
                    : await signup(name ?? "", email, password);
                saveSession(result.access_token, result.user);
                setAuthToken(result.access_token);
                navigate("/");
              } catch (err: any) {
                setError(err?.response?.data?.detail ?? "Unable to complete authentication.");
              } finally {
                setBusy(false);
              }
            }}
          />
          {error && <p className="mt-4 text-center text-sm text-red-600">{error}</p>}
          <p className="mt-6 text-center text-sm text-slate">
            {mode === "login" ? "Need an account?" : "Already have an account?"}{" "}
            <Link className="font-semibold text-ink" to={mode === "login" ? "/signup" : "/login"}>
              {mode === "login" ? "Sign up" : "Login"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
