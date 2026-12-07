import type { Metadata } from "next";
import HomePage from "./_home/HomePage";

// The homepage itself is a client component (app/_home/HomePage.tsx), which cannot export
// metadata. This server wrapper carries its title, description and canonical URL.
// `_home` is a private folder: the leading underscore keeps it out of routing.
export const metadata: Metadata = {
  // `absolute` skips the " | FineVu Australia" template, which would repeat the brand.
  title: { absolute: "FineVu Australia | 4K & 2K Dash Cams with 3-Year Warranty" },
  description:
    "FineVu GX4K and GX35 dash cams: 4K or 2K front, Full HD rear, parking mode and a 3-year Australian warranty. Professional installation available.",
  alternates: { canonical: "/" },
};

export default function Page() {
  return <HomePage />;
}
