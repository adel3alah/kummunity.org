import { Brand, Rights, btnCls } from "@/components/ui";
import { LegalLinks } from "@/components/LegalLinks";
import { ChatBubble } from "@/components/ChatBubble";
import "./legal.css";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="border-b border-neutral-200">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4">
          <Brand />
          <a href="/app" className={btnCls}>دخول</a>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:py-14">{children}</main>
      <footer className="bg-[#0a2d28] text-sm text-[#a9c4bc]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-6">
          <LegalLinks />
          <Rights />
        </div>
      </footer>
      <ChatBubble />
    </div>
  );
}
