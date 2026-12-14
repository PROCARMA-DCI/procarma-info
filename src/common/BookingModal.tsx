// components/BookingModal.tsx
"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { ClassNameType } from "@/utils/types";

export const BOOKING_URL =
  "https://outlook.office365.com/owa/calendar/Procarma2@procarma.com/bookings/";
export const BOOKING_TITLE = "Book a Walk-through";

export function BookingModal({ className }: { className?: ClassNameType }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          className={cn(
            "text-primary-foreground font-bold text-xs md:text-sm",
            className,
          )}
        >
          Schedule Demo
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-5xl p-0 overflow-hidden border-4 border-[#00aeef] rounded-xl">
        <DialogHeader className="flex justify-between items-center p-4 bg-white border-b">
          <DialogTitle className="text-lg font-medium">
            {BOOKING_TITLE}
          </DialogTitle>
          {/* <DialogTrigger asChild>
            <button className="text-gray-500 hover:text-gray-800 transition">
              <X className="w-5 h-5" />
            </button>
          </DialogTrigger> */}
        </DialogHeader>
        <div className="w-full h-[700px]">
          <iframe
            src={BOOKING_URL}
            title={BOOKING_TITLE}
            allowFullScreen
            className="w-full h-full"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Booking page opened by the v3 "Schedule demo" pop-up window. */
export const BOOKING_POPUP_URL =
  "https://bookings.cloud.microsoft/book/Procarma2@procarma.com/?ismsaljsauthenabled=true";
