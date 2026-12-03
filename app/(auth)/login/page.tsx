"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail, UserCog } from "lucide-react";
import AuthLayout, { AuthTabs } from "@/components/AuthLayout";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { UserRole } from "@/interfaces/auth.interface";
import { useAppData } from "@/components/providers/AppDataProvider";
import { ApiError } from "@/lib/api";
import * as authService from "@/services/auth.service";
import { FieldErrors, hasErrors, validateEmail, validatePassword } from "@/utils/validators";

type Field = "email" | "password";

export default function LoginPage() {
  const router = useRouter();
  const { startSession } = useAppData();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("Docente");
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found: FieldErrors<Field> = { email: validateEmail(email), password: validatePassword(password) };
    setErrors(found);
    setSubmitError(null);
    if (hasErrors(found)) return;

    setLoading(true);
    try {
      const session = await authService.login({ email: email.trim(), password, role });
      startSession(session);
      router.push("/panel");
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : "No pudimos iniciar sesión. Revisa tus datos e inténtalo de nuevo.");
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h1 className="mt-2 text-[30px] font-extrabold leading-tight tracking-tight text-ink">Bienvenido de nuevo</h1>
      <p className="mt-2 text-sm text-slate-500">Ingresa tus credenciales institucionales para continuar.</p>

      <AuthTabs active="login" />

      <form className="mt-7 space-y-[18px]" onSubmit={handleSubmit} noValidate>
        <Input
          label="Correo académico"
          type="email"
          autoComplete="email"
          placeholder="profesor@instituto.edu.mx"
          icon={<Mail size={16} />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <Input
          label="Contraseña"
          type="password"
          autoComplete="current-password"
          placeholder="Mínimo 6 caracteres"
          icon={<Lock size={16} />}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <Select
          label="Rol / tipo de usuario"
          icon={<UserCog size={16} />}
          value={role}
          onChange={(e) => setRole(e.target.value as UserRole)}
          options={[{ value: "Docente", label: "Docente" }]}
        />

        {submitError && (
          <p role="alert" className="rounded-xl bg-brand-tint px-4 py-3 text-[13px] font-medium text-bad">
            {submitError}
          </p>
        )}

        <Button type="submit" size="lg" fullWidth loading={loading}>
          Iniciar sesión {!loading && <ArrowRight size={16} />}
        </Button>
      </form>
    </AuthLayout>
  );
}
