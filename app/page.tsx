import { BackToTop } from "@/components/BackToTop";
import { CartDrawer } from "@/components/CartDrawer";
import { FloatingCart } from "@/components/FloatingCart";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { OrderModal } from "@/components/OrderModal";
import { SplashScreen } from "@/components/SplashScreen";
import { Toaster } from "@/components/Toaster";
import { AboutSection } from "@/sections/AboutSection";
import { FormatsSection } from "@/sections/FormatsSection";
import { ContactSection } from "@/sections/ContactSection";
import { LinkHub } from "@/sections/LinkHub";
import { MenuSection } from "@/sections/MenuSection";
import { PromotionsSection } from "@/sections/PromotionsSection";
import { SpecialOptionsSection } from "@/sections/SpecialOptionsSection";

export default function HomePage() {
  return (
    <>
      <SplashScreen />
      <Header />
      <main>
        <LinkHub />
        <MenuSection />
        <FormatsSection />
        <PromotionsSection />
        <SpecialOptionsSection />
        <AboutSection />
        <ContactSection />
      </main>
      <Footer />
      <FloatingCart />
      <BackToTop />
      <OrderModal />
      <CartDrawer />
      <Toaster />
    </>
  );
}
