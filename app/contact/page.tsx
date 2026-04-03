// app/contact/page.tsx
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Phone, Mail, MapPin, Clock, CheckCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import Navbar from "@/components/layout/Navbar";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [sent, setSent] = useState(false);

  const handleSubmit = () => {
    if (!form.name || !form.email || !form.message) {
      toast.error("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    setSent(true);
    toast.success("Message envoyé ! Nous vous répondrons rapidement.");
  };

  const contactInfo = [
    {
      icon: Phone,
      title: "Téléphone",
      detail: "+261 34 00 000 00",
      sub: "Lun–Dim, 24/7",
    },
    {
      icon: Mail,
      title: "Email",
      detail: "info@driveeasy.mg",
      sub: "Réponse sous 2 heures",
    },
    {
      icon: MapPin,
      title: "Adresse",
      detail: "Lot IVM 123 Analakely, Antananarivo",
      sub: "Venez nous rendre visite",
    },
    {
      icon: Clock,
      title: "Horaires",
      detail: "Ouvert 24/7",
      sub: "Réservations & support",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 py-16">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-amber-100 text-amber-700 text-sm font-medium mb-4">
            Contactez-nous
          </span>
          <h1 className="text-5xl font-bold mb-4">Contactez DriveEasy</h1>
          <p className="text-muted-foreground text-lg">
            Des questions ? Nous sommes là pour vous aider 24h/24 et 7j/7.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-10">
          {/* Contact Info Section */}
          <div className="space-y-6">
            {contactInfo.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex gap-4 p-5 bg-card border border-border rounded-2xl"
              >
                <div className="w-11 h-11 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
                  <item.icon className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <div className="font-bold">{item.title}</div>
                  <div className="text-foreground">{item.detail}</div>
                  <div className="text-sm text-muted-foreground">
                    {item.sub}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-card border border-border rounded-2xl p-6"
          >
            {sent ? (
              <div className="text-center py-10">
                <CheckCircle className="h-14 w-14 text-green-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">Message Envoyé !</h3>
                <p className="text-muted-foreground">
                  Nous vous répondrons dans les plus brefs délais.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <h3 className="text-xl font-bold mb-2">
                  Envoyez-nous un message
                </h3>

                <div>
                  <label className="text-sm font-medium mb-1 block">
                    Nom complet *
                  </label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Votre nom"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-1 block">
                    Email *
                  </label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="votre@email.com"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-1 block">
                    Téléphone
                  </label>
                  <Input
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="+261 34 00 000 00"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-1 block">
                    Message *
                  </label>
                  <textarea
                    value={form.message}
                    onChange={(e) =>
                      setForm({ ...form, message: e.target.value })
                    }
                    placeholder="Comment pouvons-nous vous aider ?"
                    className="w-full min-h-25 rounded-lg border border-input bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

                <Button
                  onClick={handleSubmit}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold py-5 rounded-xl"
                >
                  Envoyer le message
                </Button>
              </div>
            )}
          </motion.div>
        </div>

        {/* Google Maps - Antananarivo, Madagascar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-16"
        >
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1919.7773088436638!2d47.52079697395068!3d-18.87949056291173!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x21f07e2e0f7d8e0d%3A0x8e5d6c7e3f4b8a2c!2sAntananarivo%2C%20Madagascar!5e0!3m2!1sfr!2smg!4v1700000000000!5m2!1sfr!2smg"
              width="100%"
              height="400"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="DriveEasy Antananarivo Location"
              className="w-full"
            />
          </div>

          {/* Localisation details */}
          <div className="mt-4 p-4 bg-amber-50 rounded-lg">
            <div className="flex items-center gap-2 text-amber-800">
              <MapPin className="h-5 w-5" />
              <span className="font-medium">Notre agence principale :</span>
            </div>
            <p className="text-sm text-amber-700 mt-1">
              Lot IVM 123, Analakely, Antananarivo 101, Madagascar
            </p>
            <p className="text-xs text-amber-600 mt-2">
              Service de navette disponible depuis l'aéroport international
              Ivato
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
