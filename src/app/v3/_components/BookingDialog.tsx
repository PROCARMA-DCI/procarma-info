"use client";

import { BOOKING_POPUP_URL } from "@/common/BookingModal";
import { ClassNameType } from "@/utils/types";

interface BookingDialogProps {
  href: string;
  className?: ClassNameType;
  id?: string;
  children: React.ReactNode;
}

/**
 * "Schedule demo" link: opens the booking page in a centred pop-up window (v3). If the browser blocks pop-ups the click
 * falls through to the plain link, which opens a new tab. `href` is only the in-page fallback anchor and is ignored.
 */
export const BookingDialog = ({ className, id, children }: BookingDialogProps) => (
  <a
    id={id}
    className={className}
    href={BOOKING_POPUP_URL}
    target="_blank"
    rel="noopener"
    data-book
    onClick={(e) => {
      const w = Math.min(1040, screen.availWidth - 40);
      const h = Math.min(860, screen.availHeight - 60);
      const s = screen as Screen & { availLeft?: number; availTop?: number };
      const left = Math.round((s.availLeft || 0) + (screen.availWidth - w) / 2);
      const top = Math.round((s.availTop || 0) + (screen.availHeight - h) / 2);
      const win = window.open(
        BOOKING_POPUP_URL,
        "procarmaBooking",
        `popup=yes,width=${w},height=${h},left=${left},top=${top}`,
      );
      if (win) {
        try {
          win.opener = null;
        } catch {}
        win.focus();
        e.preventDefault();
      }
    }}
  >
    {children}
  </a>
);
