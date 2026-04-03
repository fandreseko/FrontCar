// app/auth/register/page.tsx
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Eye, EyeOff, Car, Loader2, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";

const schema = z
  .object({
    fullName: z.string().min(2, "Nom requis"), // Changé de full_name à fullName
    email: z.string().email("Email invalide"),
    phone: z.string().optional(),
    password: z.string().min(6, "Minimum 6 caractères"),
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirm_password"],
  });

type RegisterForm = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const [showPwd, setShowPwd] = useState(false);
  const [showCpwd, setShowCpwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setLoading(true);
    try {
      // Envoyer avec fullName (camelCase) comme attendu par le backend
      await api.post("/auth/register", {
        fullName: data.fullName, // Changé de full_name à fullName
        email: data.email,
        phone: data.phone || null,
        password: data.password,
      });
      setSuccess(true);
      toast.success("Compte créé avec succès !");
      setTimeout(() => router.push("/auth/login"), 2000);
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.detail ||
          "Erreur lors de l'inscription",
      );
    } finally {
      setLoading(false);
    }
  };

  // Champ réutilisable
  const Field = ({
    label,
    name,
    type = "text",
    placeholder,
    error,
    suffix,
  }: {
    label: string;
    name: any;
    type?: string;
    placeholder?: string;
    error?: string;
    suffix?: React.ReactNode;
  }) => (
    <div>
      <label className="text-sm font-medium text-slate-700 block mb-1.5">
        {label}
      </label>
      <div className="relative">
        <input
          {...register(name)}
          type={type}
          placeholder={placeholder}
          className={`w-full px-4 py-2.5 ${suffix ? "pr-11" : ""} rounded-xl border text-sm outline-none transition
            ${
              error
                ? "border-red-400 focus:ring-2 focus:ring-red-200"
                : "border-slate-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
            }`}
        />
        {suffix && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {suffix}
          </div>
        )}
      </div>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-white text-2xl font-bold"
          >
            <Car className="h-8 w-8 text-amber-400" />
            DriveEasy
          </Link>
          <p className="text-slate-400 mt-2 text-sm">
            Créer votre compte client
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Succès */}
          {success ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8"
            >
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-slate-900 mb-2">
                Compte créé !
              </h2>
              <p className="text-slate-500 text-sm">
                Redirection vers la connexion...
              </p>
            </motion.div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-slate-900 mb-6">
                Créer un compte
              </h1>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <Field
                  label="Nom complet *"
                  name="fullName"
                  placeholder="Jean Dupont"
                  error={errors.fullName?.message}
                />

                <Field
                  label="Email *"
                  name="email"
                  type="email"
                  placeholder="vous@email.com"
                  error={errors.email?.message}
                />

                <Field
                  label="Téléphone"
                  name="phone"
                  placeholder="+261 34 00 000 00"
                  error={errors.phone?.message}
                />

                {/* Password avec toggle */}
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1.5">
                    Mot de passe *
                  </label>
                  <div className="relative">
                    <input
                      {...register("password")}
                      type={showPwd ? "text" : "password"}
                      placeholder="••••••••"
                      className={`w-full px-4 py-2.5 pr-11 rounded-xl border text-sm outline-none transition
                        ${
                          errors.password
                            ? "border-red-400 focus:ring-2 focus:ring-red-200"
                            : "border-slate-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                        }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd(!showPwd)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPwd ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1.5">
                    Confirmer le mot de passe *
                  </label>
                  <div className="relative">
                    <input
                      {...register("confirm_password")}
                      type={showCpwd ? "text" : "password"}
                      placeholder="••••••••"
                      className={`w-full px-4 py-2.5 pr-11 rounded-xl border text-sm outline-none transition
                        ${
                          errors.confirm_password
                            ? "border-red-400 focus:ring-2 focus:ring-red-200"
                            : "border-slate-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                        }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowCpwd(!showCpwd)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showCpwd ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {errors.confirm_password && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.confirm_password.message}
                    </p>
                  )}
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-60
                    text-slate-900 font-bold py-3 rounded-xl transition flex items-center justify-center gap-2 mt-2"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {loading ? "Création..." : "Créer mon compte"}
                </button>
              </form>

              <p className="text-center text-sm text-slate-500 mt-6">
                Déjà un compte ?{" "}
                <Link
                  href="/auth/login"
                  className="text-amber-600 font-medium hover:text-amber-500"
                >
                  Se connecter
                </Link>
              </p>
            </>
          )}
        </div>

        <p className="text-center text-slate-500 text-xs mt-6">
          © 2025 DriveEasy. Tous droits réservés.
        </p>
      </motion.div>
    </div>
  );
}
