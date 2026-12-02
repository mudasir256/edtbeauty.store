import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Pixels } from "@/components/Pixels";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Pixels />
      <Header />
      {children}
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
