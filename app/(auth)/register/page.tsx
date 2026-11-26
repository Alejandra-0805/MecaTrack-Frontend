"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Lock, Mail, User } from "lucide-react";
import AuthLayout, { AuthTabs } from "@/components/AuthLayout";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useAppData } from "@/components/providers/AppDataProvider";
import * as authService from "@/services/auth.service";
import {
  FieldErrors,
  hasErrors,
  validateEmail,
  validatePassword,
  validateRequired,
} from "@/utils/validators";

type Field = "nombre" | "email" | "departamento" | "password";

export default function RegisterPage() {
  const router = useRouter();
  const { updateTeacher } = useAppData();
  const [values, setValues] = useState({ nombre: "", email: "", departamento: "", password: "" });
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const set = (field: Field) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues((v) => ({ ...v, [field]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found: FieldErrors<Field> = {
      nombre: validateRequired(values.nombre, "El nombre"),
      email: validateEmail(values.email),
      departamento: validateRequired(values.departamento, "El departamento o la asignatura"),
      password: validatePassword(values.password),
    };
    setErrors(found);
    setSubmitError(null);
    if (hasErrors(found)) return;

    setLoading(true);
    try {
      const session = await authService.register({
        nombre: values.nombre.trim(),
        email: values.email.trim(),
        departamento: values.departamento.trim(),
        password: values.password,
      });
      await updateTeacher({ nombre: session.nombre, correo: session.email, departamento: values.departamento.trim() });
      router.push("/panel");
    } catch {
      setSubmitError("No pudimos crear tu cuenta. Inténtalo de nuevo.");
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h1 className="mt-2 text-[30px] font-extrabold leading-tight tracking-tight text-ink">Crea tu cuenta académica</h1>
      <p className="mt-2 text-sm text-slate-500">Registra tus datos para configurar tu espacio docente.</p>

      <AuthTabs active="register" />

      <form className="mt-7 space-y-[18px]" onSubmit={handleSubmit} noValidate>
        <Input
          label="Nombre completo"
          autoComplete="name"
          placeholder="Nombre y apellidos"
          icon={<User size={16} />}
          value={values.nombre}
          onChange={set("nombre")}
          error={errors.nombre}
        />
        <Input
          label="Correo académico"
          type="email"
          autoComplete="email"
          placeholder="profesor@instituto.edu.mx"
          icon={<Mail size={16} />}
          value={values.email}
          onChange={set("email")}
          error={errors.email}
        />
        <Input
          label="Departamento / asignatura"
          placeholder="Ej. Sistemas Embebidos"
          icon={<BookOpen size={16} />}
          value={values.departamento}
          onChange={set("departamento")}
          error={errors.departamento}
        />
        <Input
          label="Crea una contraseña"
          type="password"
          autoComplete="new-password"
          placeholder="Mínimo 6 caracteres"
          icon={<Lock size={16} />}
          value={values.password}
          onChange={set("password")}
          error={errors.password}
        />

        {submitError && (
          <p role="alert" className="rounded-xl bg-brand-tint px-4 py-3 text-[13px] font-medium text-bad">
            {submitError}
          </p>
        )}

        <Button type="submit" size="lg" fullWidth loading={loading}>
          Crear cuenta
        </Button>
      </form>
    </AuthLayout>
  );
}
