import { pageMetadata } from "@/lib/seo";

// page.tsx here is a client component, which cannot export metadata, so this server
// layout carries the page's title, description and canonical URL. It renders nothing.
export const metadata = pageMetadata(
  "/gx35",
  "FineVu GX35 — 2K Front + Full HD Rear Dash Cam",
  "FineVu GX35 dash cam: compact 2K QHD front with SONY STARVIS 2 HDR, Full HD rear, Wi-Fi app connection, parking mode and a 3-year Australian warranty.",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
