import ContactFaqSection from "@/features/contact/components/ContactFaqSection";
import ContactFormCard from "@/features/contact/components/ContactFormCard";
import ContactHeader from "@/features/contact/components/ContactHeader";
import ContactInfoCards from "@/features/contact/components/ContactInfoCards";
import ContactSidebarInfo from "@/features/contact/components/ContactSidebarInfo";

function Contact() {
  return (
    <main className="mx-auto w-full max-w-5xl space-y-8 px-4 py-8 sm:px-6 lg:px-10">
      <ContactHeader />
      <ContactInfoCards />

      <div className="grid gap-6 lg:grid-cols-[1fr_0.45fr]">
        <ContactFormCard />
        <div className="space-y-4">
          <ContactSidebarInfo />
        </div>
      </div>

      <ContactFaqSection />
    </main>
  );
}

export default Contact;
