import { Logo } from "@/shared/ui/logo";
import { useState, type SubmitEvent } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { toFieldMessage } from "@/shared/api/errors";
import { useSession } from "@/shared/api/session";
import { useQueryClient } from "@tanstack/react-query";
import { meKey } from "@/shared/api/me";
import type { User } from "@/shared/api/types";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useLogin, useSignUp } from "./api";

const homePath = "/projects";

function toTarget(next: string | null): string {
  if (next === null || !next.startsWith("/") || next.startsWith("//")) return homePath;
  return next;
}

function SignInForm({ target }: { target: string }) {
  const navigate = useNavigate();
  const login = useLogin();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = form.get("email");
    const password = form.get("password");
    if (typeof email !== "string" || typeof password !== "string") return;
    login.mutate(
      { email, password },
      {
        onSuccess: () => {
          void navigate(target, { replace: true });
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-[min(380px,100%)] flex-col gap-3.5">
      <Field className="gap-1.5">
        <FieldLabel htmlFor="email">Email</FieldLabel>
        <Input id="email" name="email" type="email" autoComplete="username" required />
      </Field>
      <Field className="gap-1.5">
        <FieldLabel htmlFor="password">Password</FieldLabel>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </Field>
      {login.error === null ? null : (
        <p role="alert" className="text-bad">
          {toFieldMessage(login.error)}
        </p>
      )}
      <Button type="submit" variant="default" disabled={login.isPending} className="justify-center">
        Sign in
      </Button>
    </form>
  );
}

function SignUpForm({ target }: { target: string }) {
  const navigate = useNavigate();
  const signUp = useSignUp();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = form.get("name");
    const email = form.get("email");
    const password = form.get("password");
    if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string")
      return;
    signUp.mutate(
      { name, email, password },
      {
        onSuccess: () => {
          void navigate(target, { replace: true });
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-[min(380px,100%)] flex-col gap-3.5">
      <Field className="gap-1.5">
        <FieldLabel htmlFor="name">Name</FieldLabel>
        <Input id="name" name="name" autoComplete="name" required maxLength={255} />
      </Field>
      <Field className="gap-1.5">
        <FieldLabel htmlFor="email">Email</FieldLabel>
        <Input id="email" name="email" type="email" autoComplete="username" required />
      </Field>
      <Field className="gap-1.5">
        <FieldLabel htmlFor="password">Password</FieldLabel>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </Field>
      {signUp.error === null ? null : (
        <p role="alert" className="text-bad">
          {toFieldMessage(signUp.error)}
        </p>
      )}
      <Button
        type="submit"
        variant="default"
        disabled={signUp.isPending}
        className="justify-center"
      >
        Create account
      </Button>
    </form>
  );
}

/** The sign in page: sign in or create an account, then back to where the user was going. The
 * read-only guest may come here at any time to sign in. */
export function SignInPage() {
  const tokens = useSession();
  const [params] = useSearchParams();
  const target = toTarget(params.get("next"));
  const [mode, setMode] = useState<"in" | "up">(params.get("mode") === "up" ? "up" : "in");

  const cached = useQueryClient().getQueryData<User>(meKey);
  const isGuest = tokens?.guest === true || String(cached?.role) === "guest";
  if (tokens !== null && !isGuest) return <Navigate to={target} replace />;

  return (
    <main className="grid flex-1 place-items-center bg-gradient-to-b from-sunken to-surface p-6">
      <div className="flex w-[min(380px,100%)] flex-col gap-3.5">
        <div className="flex items-center gap-2 text-xl font-semibold">
          <Logo />
          Geomind
        </div>
        <h1 className="text-lg font-semibold">
          {mode === "in" ? "Sign in" : "Create your account"}
        </h1>
        <p className="text-muted">
          {mode === "in"
            ? "Design geothermal heating and cooling plants with agents."
            : "To chat with the agents you bring your own model: right after this you choose a provider and a model and add your API key."}
        </p>
        {mode === "in" ? <SignInForm target={target} /> : <SignUpForm target={target} />}
        <p className="text-muted">
          {mode === "in" ? "No account yet? " : "Have an account? "}
          <button
            type="button"
            className="font-medium text-accent underline-offset-4 hover:underline"
            onClick={() => {
              setMode(mode === "in" ? "up" : "in");
            }}
          >
            {mode === "in" ? "Create one" : "Sign in"}
          </button>
        </p>
        <p className="text-muted">
          <Link to="/projects" className="underline-offset-4 hover:underline">
            Browse the example projects without an account
          </Link>
        </p>
      </div>
    </main>
  );
}
