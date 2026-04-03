// components/layout/Footer.tsx
import Link from "next/link";
import { Car, Phone, Mail, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400">
      <div className="max-w-7xl mx-auto px-6 py-14 grid md:grid-cols-4 gap-10">
        {/* Brand */}
        <div className="md:col-span-1">
          <div className="flex items-center gap-2 text-white font-bold text-xl mb-3">
            <Car className="h-5 w-5 text-amber-400" />
            DriveEasy
          </div>
          <p className="text-sm leading-relaxed">
            Votre partenaire de confiance pour la location de voitures premium
            depuis 2014.
          </p>
        </div>

        {/* Navigation */}
        <div>
          <h4 className="text-white font-medium mb-4 text-sm">Navigation</h4>
          <ul className="space-y-2 text-sm">
            {[
              { href: "/cars", label: "Notre flotte" },
              { href: "/about", label: "À propos" },
              { href: "/contact", label: "Contact" },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-white transition">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Compte */}
        <div>
          <h4 className="text-white font-medium mb-4 text-sm">Mon compte</h4>
          <ul className="space-y-2 text-sm">
            {[
              { href: "/auth/login", label: "Se connecter" },
              { href: "/auth/register", label: "S'inscrire" },
              { href: "/dashboard", label: "Mes réservations" },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-white transition">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="text-white font-medium mb-4 text-sm">Contact</h4>
          <ul className="space-y-3 text-sm">
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-amber-400 shrink-0" />
              +261 34 00 000 00
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-amber-400 shrink-0" />
              info@driveeasy.com
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-amber-400 shrink-0" />
              Antananarivo, Madagascar
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-6 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-sm">
          <span>© 2025 DriveEasy. Tous droits réservés.</span>
          <div className="flex gap-6">
            <Link href="#" className="hover:text-white transition">
              Politique de confidentialité
            </Link>
            <Link href="#" className="hover:text-white transition">
              CGU
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
