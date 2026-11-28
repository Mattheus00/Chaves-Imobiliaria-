"use client";

import { useState, type FormEvent } from "react";
import { apiClient, ApiClientError } from "@web/lib/api-client";

type Props = {
  csrfToken: string;
  nextPath?: string;
};

export default function LoginForm({ csrfToken, nextPath = "/admin" }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await apiClient.postJson("/api/admin/login", {
        email,
        password,
        csrfToken,
      });
      window.location.href = nextPath.startsWith("/admin") ? nextPath : "/admin";
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Erro de conexão");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto w-full max-w-md space-y-5">
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-texto" htmlFor="email">
          E-mail
        </label>
        <input
          id="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-[5px] border border-linha bg-white px-3 py-3 text-primary outline-none"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-texto" htmlFor="password">
          Senha
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-[5px] border border-linha bg-white px-3 py-3 text-primary outline-none"
        />
      </div>
      {error && (
        <p className="rounded-[5px] border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn btn-gold w-full" disabled={loading}>
        {loading ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
