import { pageMetadata } from "@/lib/seo";

// page.tsx here is a client component, which cannot export metadata, so this server
// layout carries the page's title, description and canonical URL. It renders nothing.
export const metadata = pageMetadata(
  "/gx4k",
  "FineVu GX4K — 4K Front + Full HD Rear Dash Cam",
  "FineVu GX4K dash cam: 4K UHD front and Full HD rear, SONY STARVIS sensor, built-in GPS and Wi-Fi, parking mode and a 3-year Australian warranty.",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
