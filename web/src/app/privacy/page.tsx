import type { Metadata } from "next";
import { Card } from "@/components/ui/Card";
import { siteConfig } from "@/content/site";

export const metadata: Metadata = {
  title: "Privacy Notice",
  description:
    "How Yantrix collects, uses, stores and deletes personal information submitted through our website.",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 sm:px-8 py-20 lg:py-28 space-y-12">
      <section className="space-y-4">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#C5CBD3]">
          Privacy Notice
        </p>
        <h1 className="font-[family-name:var(--font-heading)] text-5xl font-normal text-[#EEF0F4]">
          Your data, handled plainly.
        </h1>
        <p className="text-base text-[#A9AFB9]">
          This notice explains what information Yantrix collects when you submit
          an enquiry and how you can ask us to update or delete it.
        </p>
      </section>

      <div className="space-y-6">
        <Card className="space-y-3">
          <h2 className="font-[family-name:var(--font-heading)] text-2xl text-[#EEF0F4]">
            1. What we collect
          </h2>
          <p className="text-sm sm:text-base text-[#A9AFB9] leading-relaxed">
            When you submit our consultation form, we collect your name, email
            address, optional phone number and company name, along with the
            service, budget range, timeline and project notes you choose to
            share.
          </p>
        </Card>

        <Card className="space-y-3">
          <h2 className="font-[family-name:var(--font-heading)] text-2xl text-[#EEF0F4]">
            2. Why we collect it
          </h2>
          <p className="text-sm sm:text-base text-[#A9AFB9] leading-relaxed">
            We use this information solely to respond to your enquiry, prepare
            a scope estimate and communicate about your project. We do not sell,
            rent or share your details with third-party marketers.
          </p>
        </Card>

        <Card className="space-y-3">
          <h2 className="font-[family-name:var(--font-heading)] text-2xl text-[#EEF0F4]">
            3. Retention & deletion requests
          </h2>
          <p className="text-sm sm:text-base text-[#A9AFB9] leading-relaxed">
            Enquiry records are kept only as long as needed to handle your
            request and any resulting engagement. Under India&apos;s Digital
            Personal Data Protection Act, you may request access to,
            correction of, or deletion of your personal data at any time by
            emailing{" "}
            <a
              href={`mailto:${siteConfig.email}`}
              className="text-[#EEF0F4] underline underline-offset-4"
            >
              {siteConfig.email}
            </a>
            .
          </p>
        </Card>
      </div>
    </div>
  );
}
