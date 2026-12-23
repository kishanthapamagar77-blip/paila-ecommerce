"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { loginAction, registerAction, type AuthActionState } from "@/actions/auth";

const initialState: AuthActionState = {};

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loginState, loginFormAction, loginPending] = useActionState(
    loginAction,
    initialState
  );
  const [registerState, registerFormAction, registerPending] = useActionState(
    registerAction,
    initialState
  );

  const activeState = mode === "login" ? loginState : registerState;
  const isPending = mode === "login" ? loginPending : registerPending;

  const fillDemoAdmin = () => {
    setMode("login");
    setEmail("admin@paila.com.np");
    setPassword("AdminPassword123!");
  };

  return (
    <div className="w-full max-w-md space-y-5">
      <div className="rounded-3xl border border-border bg-surface p-7 sm:p-9 shadow-sm">
        <div className="flex items-center rounded-full bg-surface-muted p-1 mb-7">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`flex-1 rounded-full py-2 text-sm font-medium transition-colors ${
              mode === "login"
                ? "bg-surface text-foreground shadow-xs"
                : "text-ink-muted hover:text-foreground"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`flex-1 rounded-full py-2 text-sm font-medium transition-colors ${
              mode === "register"
                ? "bg-surface text-foreground shadow-xs"
                : "text-ink-muted hover:text-foreground"
            }`}
          >
            Create account
          </button>
        </div>

        <h1 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-foreground">
          {mode === "login" ? "Welcome back" : "Join Paila"}
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          {mode === "login"
            ? "Sign in to access the admin dashboard or your orders."
            : "Create a customer account for faster eSewa checkouts."}
        </p>

        {activeState.error && (
          <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {activeState.error}
          </div>
        )}

        <form
          action={mode === "login" ? loginFormAction : registerFormAction}
          className="mt-6 space-y-4"
        >
          {mode === "login" && nextPath && (
            <input type="hidden" name="next" value={nextPath} />
          )}

          {mode === "register" && (
            <div>
              <label htmlFor="name" className="block text-sm font-medium mb-1.5">
                Full name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                placeholder="Aarav Shrestha"
                className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
              {registerState.fieldErrors?.name && (
                <p className="mt-1 text-xs text-rose-600">
                  {registerState.fieldErrors.name[0]}
                </p>
              )}
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-1.5">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@paila.com.np"
              className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
            />
            {activeState.fieldErrors?.email && (
              <p className="mt-1 text-xs text-rose-600">
                {activeState.fieldErrors.email[0]}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="h-11 w-full rounded-xl border border-border bg-background pl-3.5 pr-11 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-foreground"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {activeState.fieldErrors?.password && (
              <p className="mt-1 text-xs text-rose-600">
                {activeState.fieldErrors.password[0]}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-60 transition-colors"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {mode === "login" ? "Signing in..." : "Creating account..."}
              </>
            ) : mode === "login" ? (
              "Sign in"
            ) : (
              "Create account"
            )}
          </button>
        </form>
      </div>

      {/* Subtle seeded admin credentials card for quick local testing */}
      <div className="rounded-2xl border border-border bg-surface-muted/70 px-5 py-4 text-xs text-ink-muted">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <ShieldCheck className="h-4 w-4 text-accent" />
            Seeded Admin Access
          </div>
          <button
            type="button"
            onClick={fillDemoAdmin}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-surface px-3 py-1 font-medium text-foreground hover:border-foreground/30 transition-colors"
          >
            <KeyRound className="h-3 w-3" />
            Autofill
          </button>
        </div>
        <p className="mt-2 font-mono text-[11px] leading-relaxed">
          Email: admin@paila.com.np
          <br />
          Password: AdminPassword123!
        </p>
      </div>
    </div>
  );
}
