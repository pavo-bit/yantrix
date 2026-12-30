import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Yantrix",
  description: "How Yantrix handles enquiry details submitted through our website.",
};

export default function PrivacyPage() {
  return (
    <main id="main-content" className="min-h-screen py-28 px-4 md:px-8">
      <div className="mx-auto max-w-3xl space-y-8">
        <Link href="/" className="btn-secondary">
          Back to home
        </Link>

        <h1 className="display-heading">Privacy Policy</h1>

        <div className="yantrix-card-surface p-6 md:p-8 space-y-5 text-[16px] text-[#A3ACBB] leading-relaxed">
          <p>
            When you submit an enquiry on Yantrix, we collect your name, phone number, and any optional details you choose to share (such as email, company name, budget range, and project notes).
          </p>
          <p>
            We use this information solely to respond to your consultation request and prepare a project scope. We do not sell, rent, or share your contact details with third-party marketers.
          </p>
          <p>
            If you would like your enquiry record updated or deleted at any time, please reach out through our contact section.
          </p>
        </div>
      </div>
    </main>
  );
}
