"use client";

import { EyeIcon, EyeOffIcon, LoaderCircleIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { BorderLabel } from "@/components/border-label";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import type { FieldErrors } from "@/lib/form-schema";
import { loginSchema } from "@/lib/login-schema";

function errorMessage(status: number) {
  if (status === 401) return "Wrong email or password.";
  if (status === 429) return "Too many attempts. Wait a minute and try again.";
  return "Could not log in. Please try again.";
}

export function LoginForm({ defaults }: { defaults?: { email?: string; password?: string } }) {
  const router = useRouter();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [pending, startTransition] = useTransition();

  const clearError = (name: string) => {
    if (errors[name]) setErrors({ ...errors, [name]: undefined });
  };

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    const parsed = loginSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!parsed.success) {
      const { fieldErrors } = z.flattenError(parsed.error);
      setErrors(fieldErrors);
      const firstField = fieldErrors.email ? "email" : "password";
      form.querySelector<HTMLInputElement>(`[name=${firstField}]`)?.focus();
      return;
    }
    setErrors({});

    startTransition(async () => {
      const { error } = await authClient.signIn.email(parsed.data);
      if (error) {
        toast.error(errorMessage(error.status));
        return;
      }
      toast.success("Logged in");
      router.replace("/trucks");
      router.refresh();
    });
  }

  const passwordError = errors.password?.[0];

  return (
    // POST keeps the password out of the address if the script has not loaded.
    <form method="post" noValidate onSubmit={onSubmit}>
      <FieldGroup>
        <TextField
          name="email"
          label="Email"
          type="email"
          autoComplete="username"
          defaultValue={defaults?.email}
          errors={errors}
          onChange={() => clearError("email")}
        />
        <Field data-invalid={!!passwordError}>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              autoComplete="current-password"
              defaultValue={defaults?.password}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              aria-invalid={!!passwordError}
              className="peer pr-10"
              onChange={() => clearError("password")}
            />
            <BorderLabel htmlFor="password">Password</BorderLabel>
            <Button
              variant="ghost"
              size="icon-sm"
              type="button"
              className="absolute inset-y-0 right-0.5 my-auto text-muted-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
              title={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </Button>
          </div>
          {passwordError && <FieldError>{passwordError}</FieldError>}
        </Field>
        <Button type="submit" size="lg" disabled={pending}>
          {pending && <LoaderCircleIcon className="animate-spin" />}
          {pending ? "Logging in…" : "Log in"}
        </Button>
      </FieldGroup>
    </form>
  );
}
