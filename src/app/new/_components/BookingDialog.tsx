"use client";

import { BOOKING_TITLE, BOOKING_URL } from "@/common/BookingModal";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ClassNameType } from "@/utils/types";
import { useState } from "react";

interface BookingDialogProps {
  href: string;
  className?: ClassNameType;
  id?: string;
  children: React.ReactNode;
}

/** A styled anchor that opens the same booking dialog as `BookingModal` (shared URL + title). */
export const BookingDialog = ({ href, className, id, children }: BookingDialogProps) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <a
        id={id}
        className={className}
        href={href}
        onClick={(e) => {
          e.preventDefault();
          setOpen(true);
        }}
      >
        {children}
      </a>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-5xl p-0 overflow-hidden border-4 border-[#00aeef] rounded-xl">
          <DialogHeader className="flex justify-between items-center p-4 bg-white border-b">
            <DialogTitle className="text-lg font-medium">{BOOKING_TITLE}</DialogTitle>
          </DialogHeader>
          <div className="w-full h-[700px]">
            <iframe src={BOOKING_URL} title={BOOKING_TITLE} allowFullScreen className="w-full h-full" />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
