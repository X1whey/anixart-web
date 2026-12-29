import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import MediaFix from "@/components/media-fix";

export const metadata: Metadata = {
  title: "Anixart Web",
  description: "Web-версия Anixart",
  viewport: "width=device-width, initial-scale=1, viewport-fit=cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <head>
        <script src="/anixart-web/imgfix.js" />
      </head>
      <body>
        <StoreProvider>{children}<MediaFix /></StoreProvider>
      </body>
    </html>
  );
}
