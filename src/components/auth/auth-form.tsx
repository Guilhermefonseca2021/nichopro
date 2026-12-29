"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { AuthInput } from "@/components/auth/auth-input";
import { toAuthUser } from "@/lib/auth-user";
import { trackMeta } from "@/lib/meta-pixel";
import type { AuthUser } from "@/store/auth-store";

type AuthMode = "login" | "signup";

type AuthFormProps = {
  supabase: SupabaseClient | null;
  onAuthenticated: (user: AuthUser) => void;
  /** "signup" quando vem da página /acesso (comprador criando a conta). */
  initialMode?: AuthMode;
};

export function AuthForm({
  supabase,
  onAuthenticated,
  initialMode = "login",
}: AuthFormProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const isSignup = mode === "signup";

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setMessage("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setMessage("A autenticação ainda não foi configurada neste projeto.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    try {
      if (isSignup) {
        if (password !== confirmPassword) {
          setMessage("As senhas não coincidem. Confira e tente novamente.");
          return;
        }
        if (password.length < 8) {
          setMessage("A senha deve ter pelo menos 8 caracteres.");
          return;
        }

        // Conta criada pelo servidor, já confirmada, sem disparo de e-mail.
        const response = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), password, name: name.trim() }),
        });
        const result = (await response.json().catch(() => ({}))) as { error?: string };
        if (!response.ok) {
          setMessage(
            result.error === "exists"
              ? "Este e-mail já tem conta. Entre com sua senha."
              : result.error === "not_configured"
                ? "Servidor sem a chave SUPABASE_SECRET_KEY no .env.local. Configure e reinicie o npm run dev."
                : `Não foi possível criar a conta: ${result.error ?? response.status}`,
          );
          return;
        }
        trackMeta("CompleteRegistration", { content_name: "NichoPro" });
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError || !signInData.user) {
          changeMode("login");
          setMessage("Conta criada! Entre com seu e-mail e senha.");
        } else {
          onAuthenticated(toAuthUser(signInData.user));
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          const code = (error as { code?: string }).code ?? "";
          if (code === "email_not_confirmed" || /confirm/i.test(error.message)) {
            setMessage(
              "Sua conta foi criada e está aguardando aprovação, pode levar alguns minutos. Tente entrar novamente em instantes.",
            );
          } else {
            setMessage("E-mail ou senha inválidos. Confira seus dados e tente novamente.");
          }
        } else if (data.user) {
          onAuthenticated(toAuthUser(data.user));
        }
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? `Não foi possível conectar. ${error.message}`
          : "Não foi possível conectar ao serviço de autenticação.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="w-full max-w-[430px]">
      <div className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#ffb27a]">
          {isSignup ? "Comece agora" : "Bem-vindo de volta"}
        </p>
        <h1 className="mt-2 text-[32px] font-extrabold tracking-[-0.04em] text-[#fff7ea] sm:text-[36px]">
          {isSignup ? "Crie sua conta" : "Entre na sua conta"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-white/65">
          {isSignup
            ? "Crie sua conta e copie o comando do seu nicho."
            : "Acesse a biblioteca e copie o comando do seu nicho."}
        </p>
      </div>

      <div className="mb-6 grid grid-cols-2 rounded-xl border border-white/12 bg-white/[0.06] p-1 text-sm font-semibold">
        <button
          type="button"
          onClick={() => changeMode("login")}
          className={`rounded-lg px-4 py-2.5 transition ${!isSignup ? "bg-[#ff7a1a] text-[#2a1400] shadow-lg shadow-[#ff7a1a]/25" : "text-white/60 hover:text-white"}`}
        >
          Entrar
        </button>
        <button
          type="button"
          onClick={() => changeMode("signup")}
          className={`rounded-lg px-4 py-2.5 transition ${isSignup ? "bg-[#ff7a1a] text-[#2a1400] shadow-lg shadow-[#ff7a1a]/25" : "text-white/60 hover:text-white"}`}
        >
          Criar conta
        </button>
      </div>

      {!supabase && (
        <div
          role="status"
          className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900"
        >
          Configure <code>NEXT_PUBLIC_SUPABASE_URL</code> e{" "}
          <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> para ativar o login.
          Veja as instruções no README.
        </div>
      )}

      <form className="space-y-4" onSubmit={handleSubmit}>
        {isSignup && (
          <AuthInput
            label="Nome completo"
            icon={UserRound}
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Como podemos te chamar?"
          />
        )}
        

        <AuthInput
          label="E-mail"
          icon={Mail}
          autoComplete="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="voce@exemplo.com"
        />

        <AuthInput
          label="Senha"
          icon={LockKeyhole}
          autoComplete={isSignup ? "new-password" : "current-password"}
          type={passwordVisible ? "text" : "password"}
          minLength={isSignup ? 8 : undefined}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="••••••••"
          hint={isSignup ? "Mínimo de 8 caracteres" : undefined}
          rightSlot={
            <button
              type="button"
              aria-label={passwordVisible ? "Ocultar senha" : "Mostrar senha"}
              onClick={() => setPasswordVisible(!passwordVisible)}
              className="rounded-md p-1 text-white/45 hover:text-[#ffb27a]"
            >
              {passwordVisible ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          }
        />
        {isSignup && (
          <AuthInput
            label="Confirmar senha"
            icon={LockKeyhole}
            autoComplete="new-password"
            type={passwordVisible ? "text" : "password"}
            minLength={8}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="••••••••"
            hint="Repita a senha para confirmar"
            rightSlot={
              <button
                type="button"
                aria-label={passwordVisible ? "Ocultar senha" : "Mostrar senha"}
                onClick={() => setPasswordVisible(!passwordVisible)}
                className="rounded-md p-1 text-white/45 hover:text-[#ffb27a]"
              >
                {passwordVisible ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            }
          />
        )}

        {message && (
          <p
            role="status"
            className="rounded-xl border border-[#ff7a1a]/35 bg-[#ff7a1a]/10 px-4 py-3 text-xs leading-5 text-[#ffb27a]"
          >
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={!supabase || isSubmitting}
          className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#ff7a1a] px-5 text-sm font-extrabold text-[#2a1400] shadow-lg shadow-[#ff7a1a]/25 transition hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
        >
          {isSubmitting
            ? "Aguarde..."
            : isSignup
              ? "Criar minha conta"
              : "Entrar na biblioteca"}
          {!isSubmitting && (
            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          )}
        </button>
      </form>

    </section>
  );
}
