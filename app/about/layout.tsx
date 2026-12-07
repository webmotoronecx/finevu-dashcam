import { pageMetadata } from "@/lib/seo";

// page.tsx here is a client component, which cannot export metadata, so this server
// layout carries the page's title, description and canonical URL. It renders nothing.
export const metadata = pageMetadata(
  "/about",
  "About Us",
  "FineVu dash cams in Australia, distributed by AutoXtreme and backed by a 3-year Australian warranty and local support.",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
