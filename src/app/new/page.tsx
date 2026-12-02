import type { Metadata } from "next";
import { NewSite } from "./_components/NewSite";

export const metadata: Metadata = {
  title: "The retention loop – PROCARMA",
  description:
    "From the first deal to the next trade-in: dealer-branded apps, kiosks and dashboards that keep customers coming back, drawn as one continuous retention loop.",
  alternates: { canonical: "https://procarma.info/new" },
  openGraph: {
    type: "website",
    title: "The retention loop – PROCARMA",
    url: "https://procarma.info/new",
    siteName: "PROCARMA",
  },
};

export default function Page() {
  return <NewSite />;
}
