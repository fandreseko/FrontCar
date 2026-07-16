// app/bookings/new/page.tsx
"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { BookingForm } from "@/components/bookings/booking-form";
import Navbar from "@/components/layout/Navbar";

export default function NewBookingPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const carIdParam = searchParams.get("carId");
  const preselectedCarId = carIdParam ? parseInt(carIdParam, 10) : undefined;

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-slate-50 py-10 px-4">
        <BookingForm
          preselectedCarId={preselectedCarId}
          onSuccess={() => router.push("/bookings/me")}
          onCancel={() => router.back()}
        />
      </div>
    </>
  );
}
