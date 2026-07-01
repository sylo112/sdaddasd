import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Checkout · Zenn LeadFinder",
  description: "Elige tu plan y empieza a encontrar clientes",
};

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
