// app/auth/login/page.tsx
"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Eye, EyeOff, Car, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

const schema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "Minimum 6 caractères"),
});

type LoginForm = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const { login, user, isLoading: authLoading } = useAuth();
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    try {
      await login(data.email, data.password);
      // La redirection se fera dans le useEffect après que user soit chargé
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Identifiants incorrects");
      setLoading(false);
    }
  };

  // Redirection après connexion réussie
  useEffect(() => {
    if (user && !authLoading) {
      const role = user.role;

      // CLIENT → page client (dashboard avec liste des voitures)
      if (role === "CLIENT") {
        router.push("/");
        toast.success("Bienvenue sur votre espace client !");
      }
      // MANAGER ou SUPER_ADMIN → page admin
      else if (role === "MANAGER" || role === "SUPER_ADMIN") {
        router.push("/admin");
        toast.success("Bienvenue dans l'administration !");
      }
      // Fallback
      else {
        router.push("/");
      }
    }
  }, [user, authLoading, router]);

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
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
            Connexion à votre compte
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-6">
            Se connecter
          </h1>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Email */}
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1.5">
                Email
              </label>
              <input
                {...register("email")}
                type="email"
                placeholder="vous@email.com"
                className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition
                  ${
                    errors.email
                      ? "border-red-400 focus:ring-2 focus:ring-red-200"
                      : "border-slate-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                  }`}
              />
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-slate-700">
                  Mot de passe
                </label>
                <Link
                  href="/auth/forgot-password"
                  className="text-xs text-amber-600 hover:text-amber-500 transition"
                >
                  Mot de passe oublié ?
                </Link>
              </div>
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

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-60
                text-slate-900 font-bold py-3 rounded-xl transition flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Connexion..." : "Se connecter"}
            </button>
          </form>

          {/* Footer */}
          <p className="text-center text-sm text-slate-500 mt-6">
            Pas encore de compte ?{" "}
            <Link
              href="/auth/register"
              className="text-amber-600 font-medium hover:text-amber-500"
            >
              S'inscrire
            </Link>
          </p>
        </div>

        <p className="text-center text-slate-500 text-xs mt-6">
          © 2025 DriveEasy. Tous droits réservés.
        </p>
      </motion.div>
    </div>
  );
}
