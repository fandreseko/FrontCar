// app/about/page.tsx
"use client";

import { motion } from "framer-motion";
import { Shield, Clock, Star, MapPin } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/Navbar";

export default function AboutPage() {
  const values = [
    {
      icon: Shield,
      title: "Safety First",
      desc: "Every vehicle is thoroughly inspected and maintained to the highest standards. All rentals include comprehensive insurance.",
    },
    {
      icon: Star,
      title: "Premium Quality",
      desc: "Our fleet features only the best vehicles, from economy to luxury, ensuring a comfortable and stylish ride every time.",
    },
    {
      icon: Clock,
      title: "24/7 Availability",
      desc: "We're always here for you — whether it's booking online, getting roadside assistance, or answering questions.",
    },
    {
      icon: MapPin,
      title: "Multiple Locations",
      desc: "Conveniently located throughout the city with easy pickup and drop-off options to fit your schedule.",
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
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-amber-100 text-amber-700 text-sm font-medium mb-4">
            About Us
          </span>
          <h1 className="text-5xl font-bold mb-4">We Are DriveEasy</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Your trusted partner for premium car rentals since 2014. We combine
            a diverse fleet, transparent pricing, and outstanding service to
            make every journey exceptional.
          </p>
        </motion.div>

        {/* Image */}
        <div className="rounded-3xl overflow-hidden h-72 mb-16">
          <img
            src="https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=1200&q=80"
            alt="Car fleet"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Values */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {values.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex gap-5 p-6 bg-card border border-border rounded-2xl"
            >
              <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
                <item.icon className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <h3 className="font-bold text-lg mb-1">{item.title}</h3>
                <p className="text-muted-foreground">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center bg-slate-900 text-white rounded-3xl p-12">
          <h2 className="text-3xl font-bold mb-4">Ready to Hit the Road?</h2>
          <p className="text-slate-300 mb-6">
            Browse our fleet and book your perfect car today.
          </p>
          <Link href="/cars">
            <Button className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold px-8 py-6 text-lg rounded-xl">
              View Our Fleet
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
