import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Meterline — LLM Cost Optimizer",
  description: "Estimate AI workload costs and compare safer, lower-cost model choices.",
  openGraph: { title: "Meterline — LLM Cost Optimizer", description: "Estimate and optimize your AI workload costs.", images: ["/og.svg"] }
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}