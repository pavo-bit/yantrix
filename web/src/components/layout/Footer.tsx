import Link from "next/link";
import { siteConfig } from "@/content/site";

export function Footer() {
  return (
    <footer className="border-t border-[#C5CBD3]/15 bg-[#07070A]">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 py-16 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <p className="text-sm font-medium tracking-[0.35em] text-[#EEF0F4]">
              {siteConfig.wordmark}
            </p>
            <p className="text-sm text-[#A9AFB9] leading-relaxed max-w-sm">
              {siteConfig.tagline}
            </p>
          </div>

          <div className="md:col-span-4 space-y-3">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#C5CBD3]">
              Pages
            </p>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-4">
              {siteConfig.footerLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center min-h-[44px] text-sm text-[#A9AFB9] hover:text-[#EEF0F4] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#C5CBD3]">
              Direct Contact
            </p>
            <div className="space-y-2 text-sm text-[#A9AFB9]">
              <p>
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="inline-flex items-center min-h-[44px] hover:text-[#EEF0F4] transition-colors"
                >
                  {siteConfig.email}
                </a>
              </p>
              <p>
                <a
                  href={`tel:${siteConfig.phone.replace(/\s+/g, "")}`}
                  className="inline-flex items-center min-h-[44px] hover:text-[#EEF0F4] transition-colors"
                >
                  {siteConfig.phone}
                </a>
              </p>
              <p className="text-xs text-[#A9AFB9]">
                Replies: {siteConfig.replyTime}
              </p>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-[#C5CBD3]/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A9AFB9]">
          <p>© {new Date().getFullYear()} {siteConfig.brandName}. Built in {siteConfig.location}.</p>
          <p>ERP Systems · Business Websites · Custom Software</p>
        </div>
      </div>
    </footer>
  );
}
