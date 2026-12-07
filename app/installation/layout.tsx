import { pageMetadata } from "@/lib/seo";

// page.tsx here is a client component, which cannot export metadata, so this server
// layout carries the page's title, description and canonical URL. It renders nothing.
export const metadata = pageMetadata(
  "/installation",
  "Dash Cam Installation — $275 inc GST",
  "Book a professional FineVu dash cam installation online for $275 inc GST. Check your postcode, choose a morning or afternoon visit and pay securely.",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
