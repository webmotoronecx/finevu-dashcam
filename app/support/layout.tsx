import { pageMetadata } from "@/lib/seo";

// page.tsx here is a client component, which cannot export metadata, so this server
// layout carries the page's title, description and canonical URL. It renders nothing.
export const metadata = pageMetadata(
  "/support",
  "Support — Help for FineVu Dash Cams",
  "Help for FineVu GX4K and GX35 dash cams in Australia: ways to contact us, troubleshooting, firmware updates and warranty support.",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
