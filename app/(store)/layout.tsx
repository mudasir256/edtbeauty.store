import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { Pixels } from "@/components/Pixels";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { siteLd } from "@/lib/seo";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={siteLd()} />
      <Pixels />
      <Header />
      {children}
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
