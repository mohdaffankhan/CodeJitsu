import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { Bot, Eye, EyeOff, Mail, User } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { loginSchema, registerSchema, type LoginData, type RegisterData } from "../validations/user.validation";
import { Logo, Spinner } from "../components/ui";

function AuthLayout({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Link to="/"><Logo /></Link>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm text-ink-400">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-6 text-center text-sm text-ink-400">{footer}</p>
        </div>
      </div>
      <aside className="relative hidden overflow-hidden border-l border-ink-700/60 bg-ink-950 lg:block">
        <div className="absolute inset-0 bg-grid" />
        <div className="glow-ember absolute inset-0" />
        <div className="relative flex h-full flex-col justify-center gap-6 p-14">
          <p className="eyebrow">Today's kata</p>
          <div className="card max-w-md p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-semibold">Longest Substring Without Repeating Characters</span>
            </div>
            <p className="text-sm text-ink-300">Find the length of the longest stretch of a string in which no character appears twice.</p>
          </div>
          <div className="card ml-10 max-w-md p-5">
            <div className="mb-2 flex items-center gap-2 text-xs text-ink-400"><Bot className="h-3.5 w-3.5 text-ember-500" /> AI Sensei</div>
            <p className="text-sm leading-relaxed text-ink-200">
              When you hit a repeated character, do you really need to restart from the next index, or can the left edge of your window jump?
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}

function Field({ label, error, icon, children }: { label: string; error?: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <span className="relative block">
        {children}
        {icon && <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-ink-500">{icon}</span>}
      </span>
      {error && <span className="mt-1.5 block text-xs text-hard">{error}</span>}
    </label>
  );
}

function PasswordInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative block">
      <input {...props} type={show ? "text" : "password"} className="input h-10 pr-10" />
      <button type="button" onClick={() => setShow((s) => !s)} className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-ink-500 hover:text-ink-200" aria-label={show ? "Hide password" : "Show password"}>
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </span>
  );
}

export function LoginPage() {
  const { login, isLoggingIn } = useAuthStore();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm<LoginData>({ resolver: zodResolver(loginSchema) });

  return (
    <AuthLayout title="Welcome back" subtitle="Pick up where you left off." footer={<>New here? <Link to="/register" className="text-ember-400 hover:underline">Create an account</Link></>}>
      <form className="space-y-4" onSubmit={handleSubmit(async (d) => { if (await login(d)) navigate("/"); })}>
        <Field label="Email" error={errors.email?.message} icon={<Mail className="h-4 w-4" />}>
          <input {...register("email")} type="email" autoComplete="email" placeholder="you@example.com" className="input h-10 pr-10" />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <PasswordInput {...register("password")} autoComplete="current-password" placeholder="••••••••" />
        </Field>
        <button className="btn btn-primary btn-lg w-full" disabled={isLoggingIn}>
          {isLoggingIn && <Spinner />} Sign in
        </button>
      </form>
    </AuthLayout>
  );
}

export function RegisterPage() {
  const { registerUser, isRegistering } = useAuthStore();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm<RegisterData>({ resolver: zodResolver(registerSchema) });

  return (
    <AuthLayout title="Join the dojo" subtitle="Free forever. Your white belt is waiting." footer={<>Already training? <Link to="/login" className="text-ember-400 hover:underline">Sign in</Link></>}>
      <form className="space-y-4" onSubmit={handleSubmit(async (d) => { if (await registerUser(d)) navigate("/"); })}>
        <Field label="Name" error={errors.name?.message} icon={<User className="h-4 w-4" />}>
          <input {...register("name")} autoComplete="name" placeholder="Ada Lovelace" className="input h-10 pr-10" />
        </Field>
        <Field label="Email" error={errors.email?.message} icon={<Mail className="h-4 w-4" />}>
          <input {...register("email")} type="email" autoComplete="email" placeholder="you@example.com" className="input h-10 pr-10" />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <PasswordInput {...register("password")} autoComplete="new-password" placeholder="At least 6 characters" />
        </Field>
        <button className="btn btn-primary btn-lg w-full" disabled={isRegistering}>
          {isRegistering && <Spinner />} Create account
        </button>
      </form>
    </AuthLayout>
  );
}
