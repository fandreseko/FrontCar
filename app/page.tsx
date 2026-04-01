import Link from "next/link";
import Image from "next/image";
import { ChevronRight, Shield, Clock, Star, Phone, Mail } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import api from "@/lib/api";
import { Car } from "@/types";

// Fetch 3 voitures disponibles côté serveur (SSR)
async function getFeaturedCars(): Promise<Car[]> {
  try {
    const res = await api.get("/cars?limit=3");
    return res.data;
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const featuredCars = await getFeaturedCars();

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* ── HERO ──────────────────────────────────────────── */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-slate-900">
        <div
          className="absolute inset-0 opacity-20 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1920&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-slate-900/60" />

        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
          <span
            className="inline-block px-4 py-1.5 rounded-full bg-amber-500/20 text-amber-400
            text-sm font-medium mb-6 border border-amber-500/30"
          >
            Premium Car Rental Service
          </span>

          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Drive your <span className="text-amber-400">dream</span>
            <br />
            car today
          </h1>

          <p className="text-lg md:text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
            Explorez notre flotte premium. Réservation facile, prix compétitifs
            et service exceptionnel.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/cars"
              className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400
                text-slate-900 font-bold px-8 py-4 text-lg rounded-xl transition"
            >
              Voir les voitures <ChevronRight className="h-5 w-5" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center border border-white/30
                text-white hover:bg-white/10 px-8 py-4 text-lg rounded-xl transition"
            >
              Nous contacter
            </Link>
          </div>
        </div>
      </section>

      {/* ── STATS ─────────────────────────────────────────── */}
      <section className="bg-amber-500 py-10">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: "500+", label: "Clients satisfaits" },
            { value: "50+", label: "Voitures premium" },
            { value: "10+", label: "Années d'expérience" },
            { value: "24/7", label: "Support disponible" },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-3xl font-bold text-slate-900">{s.value}</div>
              <div className="text-slate-800 font-medium text-sm mt-1">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── POURQUOI NOUS ─────────────────────────────────── */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <span className="text-amber-600 text-sm font-medium uppercase tracking-wide">
            Nos avantages
          </span>
          <h2 className="text-4xl font-bold text-slate-900 mt-2 mb-4">
            Pourquoi choisir DriveEasy ?
          </h2>
          <p className="text-slate-500 text-lg max-w-xl mx-auto">
            Plus qu'une voiture — une expérience premium de A à Z.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: Shield,
              title: "Assurance complète",
              desc: "Chaque location inclut une assurance tous risques pour votre tranquillité d'esprit.",
              color: "bg-blue-50 text-blue-600",
            },
            {
              icon: Clock,
              title: "Disponible 24h/24",
              desc: "Récupérez et rendez votre voiture à votre convenance. Réservations ouvertes 24/7.",
              color: "bg-amber-50 text-amber-600",
            },
            {
              icon: Star,
              title: "Noté 4.9/5",
              desc: "Nos clients nous font confiance pour la qualité, le service et la fiabilité.",
              color: "bg-green-50 text-green-600",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="p-8 rounded-2xl border border-slate-100 bg-white hover:shadow-lg transition-shadow"
            >
              <div
                className={`w-14 h-14 rounded-xl flex items-center justify-center mb-5 ${f.color}`}
              >
                <f.icon className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                {f.title}
              </h3>
              <p className="text-slate-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── VOITURES EN VEDETTE (SSR) ─────────────────────── */}
      <section className="py-16 bg-slate-50 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="text-amber-600 text-sm font-medium uppercase tracking-wide">
                Notre flotte
              </span>
              <h2 className="text-4xl font-bold text-slate-900 mt-2">
                Voitures populaires
              </h2>
            </div>
            <Link
              href="/cars"
              className="hidden md:flex items-center gap-1 text-sm font-medium text-slate-600
                hover:text-slate-900 transition"
            >
              Voir tout <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {featuredCars.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-6">
              {featuredCars.map((car) => (
                <Link key={car.id} href={`/cars/${car.id}`}>
                  <div
                    className="bg-white rounded-2xl border border-slate-100
                    hover:shadow-xl transition-shadow group overflow-hidden"
                  >
                    <div className="h-48 bg-slate-100 overflow-hidden">
                      {car.image_url ? (
                        <Image
                          src={car.image_url}
                          alt={`${car.brand} ${car.model}`}
                          width={400}
                          height={200}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-6xl">
                          🚗
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-bold text-slate-900">
                            {car.brand} {car.model}
                          </h3>
                          <p className="text-slate-400 text-sm">
                            {car.year} · {car.type}
                          </p>
                        </div>
                        <span className="bg-amber-100 text-amber-800 text-xs font-medium px-2.5 py-1 rounded-lg">
                          {car.type}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-4">
                        <div>
                          <span className="text-2xl font-bold text-amber-600">
                            ${car.price_per_day}
                          </span>
                          <span className="text-slate-400 text-sm">/jour</span>
                        </div>
                        <span
                          className="bg-slate-900 text-white text-sm px-4 py-2 rounded-xl
                          group-hover:bg-amber-500 group-hover:text-slate-900 transition-colors"
                        >
                          Réserver
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-slate-400">
              <p>Aucune voiture disponible pour le moment.</p>
            </div>
          )}

          <div className="text-center mt-10 md:hidden">
            <Link
              href="/cars"
              className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800
                text-white px-8 py-4 rounded-xl text-lg font-medium transition"
            >
              Voir toute la flotte <ChevronRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── COMMENT ÇA MARCHE ─────────────────────────────── */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <span className="text-amber-600 text-sm font-medium uppercase tracking-wide">
            Simple & rapide
          </span>
          <h2 className="text-4xl font-bold text-slate-900 mt-2 mb-4">
            Comment ça marche ?
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Ligne connecteur desktop */}
          <div className="hidden md:block absolute top-8 left-1/4 right-1/4 h-0.5 bg-amber-200" />

          {[
            {
              step: "01",
              title: "Choisissez",
              desc: "Parcourez notre flotte et sélectionnez la voiture idéale pour votre voyage.",
            },
            {
              step: "02",
              title: "Réservez",
              desc: "Remplissez vos dates et informations. Confirmation instantanée.",
            },
            {
              step: "03",
              title: "Profitez",
              desc: "Récupérez votre voiture et prenez la route en toute sérénité.",
            },
          ].map((s) => (
            <div key={s.step} className="text-center relative">
              <div
                className="w-16 h-16 rounded-2xl bg-amber-500 text-slate-900 font-bold text-xl
                flex items-center justify-center mx-auto mb-5 relative z-10"
              >
                {s.step}
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                {s.title}
              </h3>
              <p className="text-slate-500 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA CONTACT ───────────────────────────────────── */}
      <section className="py-16 px-6 max-w-6xl mx-auto">
        <div
          className="bg-slate-900 rounded-3xl p-10 text-white
          flex flex-col md:flex-row items-center justify-between gap-6"
        >
          <div>
            <h3 className="text-2xl font-bold mb-2">
              Besoin d'aide ? On est là.
            </h3>
            <p className="text-slate-300">
              Notre équipe est disponible 24/7 pour vous accompagner.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href="tel:+261340000000"
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20
                px-5 py-3 rounded-xl transition text-sm border border-white/10"
            >
              <Phone className="h-4 w-4" /> +261 34 00 000 00
            </a>
            <a
              href="mailto:info@driveeasy.com"
              className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400
                text-slate-900 font-semibold px-5 py-3 rounded-xl transition text-sm"
            >
              <Mail className="h-4 w-4" /> Nous écrire
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
