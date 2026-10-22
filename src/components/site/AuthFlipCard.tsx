import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Check,
  GraduationCap,
  Loader2,
  Mail,
  Eye,
  EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import "./auth-flip.css";

export type AuthMode = "signin" | "signup";
type AccountType = "Student" | "Graduate" | "Working Professional";

type AuthFlipCardProps = {
  initialMode?: AuthMode;
  onModeChange?: (mode: AuthMode) => void;
  onClose?: () => void;
  onBusyChange?: (busy: boolean) => void;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthFlipCard({
  initialMode = "signin",
  onModeChange,
  onClose,
  onBusyChange,
}: AuthFlipCardProps) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accountType, setAccountType] = useState<AccountType>("Student");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const flipCard = useRef<HTMLDivElement>(null);
  const activeHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  function changeMode(nextMode: AuthMode) {
    setErrorMessage("");
    setSuccessMessage("");
    setMode(nextMode);
    onModeChange?.(nextMode);
  }

  function finishBusy(nextBusy: boolean) {
    setBusy(nextBusy);
    onBusyChange?.(nextBusy);
  }

  function showActiveHeadingAfterFlip(
    event: React.TransitionEvent<HTMLDivElement>,
  ) {
    if (event.propertyName === "transform") {
      const scrollContainer = flipCard.current?.closest<HTMLElement>(
        ".career-auth-dialog-scroll",
      );
      if (scrollContainer) scrollContainer.scrollTop = 0;
      activeHeading.current?.focus({ preventScroll: true });
    }
  }

  async function handleGoogleSignIn() {
    if (busy) return;
    setErrorMessage("");
    finishBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
          queryParams: { prompt: "select_account" },
        },
      });
      if (error) {
        setErrorMessage(
          "Google sign-in could not start. Check that Google is enabled in Supabase Auth and this local address is allowed for redirects.",
        );
      }
    } catch {
      setErrorMessage(
        "Google sign-in could not start. Check that Google is enabled in Supabase Auth and this local address is allowed for redirects.",
      );
    } finally {
      finishBusy(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setErrorMessage("");
    setSuccessMessage("");

    const normalizedEmail = email.trim();
    if (!emailPattern.test(normalizedEmail)) {
      setErrorMessage("Enter a valid email address.");
      return;
    }

    if (mode === "signup") {
      if (!fullName.trim()) {
        setErrorMessage("Enter your full name.");
        return;
      }
      if (password.length < 8) {
        setErrorMessage("Use a password with at least 8 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage("Your passwords do not match.");
        return;
      }
      if (!acceptedTerms) {
        setErrorMessage(
          "Please accept the Terms and Conditions and Privacy Policy to continue.",
        );
        return;
      }
    } else if (!password) {
      setErrorMessage("Enter your password.");
      return;
    }

    finishBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
            data: {
              full_name: fullName.trim(),
              role: "student",
              account_type: accountType,
            },
          },
        });
        if (error) {
          setErrorMessage(
            "We couldn't create your account with those details. Please try again or sign in.",
          );
          return;
        }
        if (!data.session) {
          setSuccessMessage(
            "If this address can be registered, a verification link will arrive in your inbox.",
          );
          return;
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (error) {
          setErrorMessage(
            "Email or password is incorrect. Check your details and try again.",
          );
          return;
        }
      }

      onClose?.();
      await navigate({ to: "/dashboard" });
    } catch {
      setErrorMessage("We couldn't complete that request. Please try again.");
    } finally {
      finishBusy(false);
    }
  }

  const isSignup = mode === "signup";

  return (
    <div className="career-auth-flip">
      <div className="career-auth-stage">
        <div
          ref={flipCard}
          className={`career-auth-card${isSignup ? " is-flipped" : ""}`}
          onTransitionEnd={showActiveHeadingAfterFlip}
        >
          <section
            className="career-auth-face"
            aria-hidden={isSignup}
            inert={isSignup}
            ref={(node) => {
              if (!isSignup)
                activeHeading.current = node?.querySelector("h1") ?? null;
            }}
          >
            <AuthBrand onClick={onClose} />
            <h1
              className="mt-4 text-center font-display text-2xl font-semibold tracking-tight text-foreground"
              tabIndex={-1}
            >
              Welcome Back
            </h1>
            <p className="mt-1 text-center text-sm text-muted-foreground">
              Continue your journey toward your future.
            </p>

            <AuthMessages error={errorMessage} success={successMessage} />

            <Button
              type="button"
              variant="outline"
              className="mt-6 h-11 w-full border-border/80 bg-background"
              onClick={handleGoogleSignIn}
              disabled={busy}
            >
              {busy ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <GoogleIcon />
              )}
              Continue with Google
            </Button>

            <AuthDivider />

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="career-signin-email">Email</Label>
                <Input
                  id="career-signin-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  disabled={busy}
                />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor="career-signin-password">Password</Label>
                  <Link
                    to="/forgot-password"
                    onClick={onClose}
                    className="text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    Forgot Password?
                  </Link>
                </div>
                <PasswordField
                  id="career-signin-password"
                  value={password}
                  onChange={setPassword}
                  visible={showPassword}
                  onToggle={() => setShowPassword((visible) => !visible)}
                  autoComplete="current-password"
                  disabled={busy}
                />
              </div>
              <Button
                type="submit"
                className="h-11 w-full shadow-glow"
                disabled={busy}
              >
                {busy && <Loader2 className="size-4 animate-spin" />}
                Sign In
              </Button>
            </form>

            <p className="mt-5 text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => changeMode("signup")}
                className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Create Account
              </button>
            </p>
          </section>

          <section
            className="career-auth-face career-auth-face-back"
            aria-hidden={!isSignup}
            inert={!isSignup}
            ref={(node) => {
              if (isSignup)
                activeHeading.current = node?.querySelector("h1") ?? null;
            }}
          >
            <AuthBrand onClick={onClose} />
            <h1
              className="mt-4 text-center font-display text-2xl font-semibold tracking-tight text-foreground"
              tabIndex={-1}
            >
              Create Your Account
            </h1>
            <p className="mt-1 text-center text-sm text-muted-foreground">
              Start building your future today.
            </p>

            <AuthMessages error={errorMessage} success={successMessage} />

            {successMessage ? (
              <div className="mt-6 rounded-2xl border border-primary/20 bg-primary/5 p-5 text-center">
                <Mail
                  className="mx-auto size-8 text-primary"
                  aria-hidden="true"
                />
                <p className="mt-3 text-sm text-foreground">
                  Check your inbox for next steps.
                </p>
                <button
                  type="button"
                  onClick={() => changeMode("signin")}
                  className="mt-4 text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Go to Sign In
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="mt-6 space-y-3.5"
                noValidate
              >
                <div className="space-y-1.5">
                  <Label htmlFor="career-signup-name">Full Name</Label>
                  <Input
                    id="career-signup-name"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    autoComplete="name"
                    placeholder="Your full name"
                    required
                    disabled={busy}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="career-signup-email">Email</Label>
                  <Input
                    id="career-signup-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    placeholder="you@example.com"
                    required
                    disabled={busy}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="career-signup-password">Password</Label>
                  <PasswordField
                    id="career-signup-password"
                    value={password}
                    onChange={setPassword}
                    visible={showPassword}
                    onToggle={() => setShowPassword((visible) => !visible)}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    minLength={8}
                    disabled={busy}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="career-signup-confirm">
                    Confirm Password
                  </Label>
                  <PasswordField
                    id="career-signup-confirm"
                    value={confirmPassword}
                    onChange={setConfirmPassword}
                    visible={showConfirmPassword}
                    onToggle={() =>
                      setShowConfirmPassword((visible) => !visible)
                    }
                    autoComplete="new-password"
                    disabled={busy}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="career-signup-account-type">
                    Account Type
                  </Label>
                  <select
                    id="career-signup-account-type"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={accountType}
                    onChange={(event) =>
                      setAccountType(event.target.value as AccountType)
                    }
                    disabled={busy}
                  >
                    <option>Student</option>
                    <option>Graduate</option>
                    <option>Working Professional</option>
                  </select>
                </div>
                <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-muted-foreground">
                  <input
                    type="checkbox"
                    className="mt-1 size-4 shrink-0 accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    checked={acceptedTerms}
                    onChange={(event) => setAcceptedTerms(event.target.checked)}
                    disabled={busy}
                  />
                  <span>
                    I agree to the{" "}
                    <span className="font-medium text-foreground">
                      Terms and Conditions
                    </span>{" "}
                    and{" "}
                    <span className="font-medium text-foreground">
                      Privacy Policy
                    </span>
                    .
                  </span>
                </label>
                <Button
                  type="submit"
                  className="h-11 w-full shadow-glow"
                  disabled={busy}
                >
                  {busy && <Loader2 className="size-4 animate-spin" />}
                  Create Account
                </Button>
              </form>
            )}

            <p className="mt-5 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => changeMode("signin")}
                className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Sign In
              </button>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

function AuthBrand({ onClick }: { onClick?: () => void }) {
  return (
    <div className="flex justify-center">
      <Link
        to="/"
        onClick={onClick}
        aria-label="CareerPath India home"
        className="flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <span className="grid size-10 place-items-center rounded-2xl gradient-hero text-white shadow-glow">
          <GraduationCap className="size-5" aria-hidden="true" />
        </span>
        <span className="font-display text-lg font-semibold tracking-tight text-foreground">
          CareerPath India
        </span>
      </Link>
    </div>
  );
}

function AuthDivider() {
  return (
    <div
      className="my-5 flex items-center gap-3 text-xs text-muted-foreground"
      aria-hidden="true"
    >
      <span className="h-px flex-1 bg-border" />
      or
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

function AuthMessages({ error, success }: { error: string; success: string }) {
  if (error) {
    return (
      <div
        className="mt-4 flex gap-2 rounded-xl border border-destructive/25 bg-destructive/5 px-3 py-2.5 text-sm text-destructive"
        role="alert"
      >
        <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>{error}</span>
      </div>
    );
  }
  if (success) {
    return (
      <div
        className="mt-4 flex gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2.5 text-sm text-foreground"
        role="status"
      >
        <Check
          className="mt-0.5 size-4 shrink-0 text-primary"
          aria-hidden="true"
        />
        <span>{success}</span>
      </div>
    );
  }
  return null;
}

function PasswordField({
  id,
  value,
  onChange,
  visible,
  onToggle,
  autoComplete,
  placeholder,
  minLength,
  disabled,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggle: () => void;
  autoComplete: string;
  placeholder?: string;
  minLength?: number;
  disabled: boolean;
}) {
  return (
    <div className="relative">
      <Input
        id={id}
        type={visible ? "text" : "password"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        minLength={minLength}
        required
        disabled={disabled}
        className="pr-11"
      />
      <button
        type="button"
        className="absolute inset-y-0 right-0 grid w-10 place-items-center rounded-r-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-50"
        onClick={onToggle}
        disabled={disabled}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.4-1.7 4-5.5 4-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.6 14.6 2.7 12 2.7 6.9 2.7 2.7 6.9 2.7 12s4.2 9.3 9.3 9.3c5.4 0 8.9-3.8 8.9-9.1 0-.6-.1-1.1-.2-1.6H12z"
      />
      <path
        fill="#4285F4"
        d="M21.8 12.2c0-.7-.1-1.3-.2-2H12v3.9h5.5a4.8 4.8 0 0 1-2.1 3.1l3.3 2.6c1.9-1.8 3.1-4.5 3.1-7.6Z"
      />
      <path
        fill="#34A853"
        d="M12 21.3c2.6 0 4.8-.9 6.4-2.5l-3.3-2.6c-.9.6-1.9 1-3.1 1-2.4 0-4.4-1.6-5.2-3.8l-3.4 2.6a9.7 9.7 0 0 0 8.6 5.3Z"
      />
      <path
        fill="#FBBC05"
        d="M6.8 13.4a5.8 5.8 0 0 1 0-3.7L3.4 7.1a9.5 9.5 0 0 0 0 8.9l3.4-2.6Z"
      />
    </svg>
  );
}
