import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Audit Assistant — Company Compliance Audit Platform",
  description:
    "Enter a company CIN, fetch data from MCA, NSE and BSE, run a comprehensive compliance checklist, upload audit documents and detect non-compliance — collaboratively, with your whole team.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans">{children}</body>
    </html>
  );
}
