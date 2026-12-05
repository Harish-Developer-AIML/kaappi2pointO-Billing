"use client";

import { zodResolver } from "@/lib/zod-resolver";
import type { RegisterDto } from "@nodedr-restaurant/types";
import { AlertCircle } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, type FieldErrors } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { useRegister } from "@/hooks/use-auth";
import { ApiError } from "@/lib/api";

// Same rules as the server's registerSchema, with messages people can act on
// (the bare schema says "Too small: expected string to have >=1 characters").
const signupSchema = z.object({
  restaurantName: z.string().trim().min(1, "Enter your restaurant's name"),
  branchName: z.string().trim().min(1, "Enter a branch name (e.g. Main Branch)"),
  ownerName: z.string().trim().min(1, "Enter your name"),
  email: z.string().trim().min(1, "Enter your email").email("Enter a valid email, e.g. you@restaurant.com"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const FIELD_LABEL: Record<keyof RegisterDto, string> = {
  restaurantName: "Restaurant name",
  branchName: "Branch name",
  ownerName: "Your name",
  email: "Email",
  password: "Password",
};

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="flex items-center gap-1.5 text-sm font-medium text-destructive">
      <AlertCircle className="h-4 w-4 shrink-0" />
      {message}
    </p>
  );
}

export default function SignupPage() {
  const router = useRouter();
  const register = useRegister();
  const prefersReducedMotion = useReducedMotion();
  const {
    register: field,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterDto>({
    resolver: zodResolver(signupSchema),
    defaultValues: { branchName: "Main Branch" },
  });

  // Something missing: say what, as well as marking the field (the form
  // scrolls to and focuses the first one).
  const onInvalid = (errs: FieldErrors<RegisterDto>) => {
    const missing = (Object.keys(FIELD_LABEL) as (keyof RegisterDto)[]).filter((k) => errs[k]);
    if (missing.length === 0) return;
    toast.error(
      missing.length === 1
        ? errs[missing[0]]?.message ?? `Check ${FIELD_LABEL[missing[0]]}`
        : `Please fill in: ${missing.map((k) => FIELD_LABEL[k]).join(", ")}`,
    );
  };

  const onSubmit = (dto: RegisterDto) => {
    register.mutate(dto, {
      onSuccess: () => router.push("/dashboard"),
      onError: (err) => {
        toast.error(err instanceof ApiError ? err.message : "Something went wrong");
      },
    });
  };

  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-background px-4 py-10">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(50%_50%_at_50%_0%,color-mix(in_oklch,var(--primary),transparent_90%),transparent)]"
      />
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm"
      >
        <div className="mb-10 flex flex-col items-center gap-2 text-center">
          <Link href="/">
            <Logo size={44} />
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Kaappi Biller
          </h1>
          <p className="text-sm text-muted-foreground">Set up your restaurant</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="flex flex-col gap-5" noValidate>
          <div className="flex flex-col gap-2">
            <Label htmlFor="restaurantName">Restaurant name</Label>
            <Input
              id="restaurantName"
              autoComplete="organization"
              placeholder="e.g. Spice Route"
              aria-invalid={!!errors.restaurantName}
              {...field("restaurantName")}
            />
            <FieldError message={errors.restaurantName?.message} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="branchName">First branch name</Label>
            <Input
              id="branchName"
              placeholder="Main Branch"
              aria-invalid={!!errors.branchName}
              {...field("branchName")}
            />
            <FieldError message={errors.branchName?.message} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="ownerName">Your name</Label>
            <Input
              id="ownerName"
              autoComplete="name"
              placeholder="e.g. Priya Sharma"
              aria-invalid={!!errors.ownerName}
              {...field("ownerName")}
            />
            <FieldError message={errors.ownerName?.message} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@restaurant.com"
              aria-invalid={!!errors.email}
              {...field("email")}
            />
            <FieldError message={errors.email?.message} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="password">Password</Label>
            <PasswordInput
              id="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              aria-invalid={!!errors.password}
              {...field("password")}
            />
            <FieldError message={errors.password?.message} />
          </div>

          <Button type="submit" className="mt-2 h-11" disabled={register.isPending}>
            {register.isPending ? "Creating your account…" : "Create account"}
          </Button>
        </form>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-foreground hover:underline">
            Sign in
          </Link>
        </p>
      </motion.div>
    </main>
  );
}
