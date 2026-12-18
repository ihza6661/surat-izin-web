import { ShieldCheck } from 'lucide-react';

export function PrivacyBanner() {
  return (
    <div className="border-b border-[#111111] bg-[#111111] text-[#F7F6F2]">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2 text-xs tracking-wide sm:px-6">
        <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
        <p className="leading-snug">
          100% diproses di browser, data, tanda tangan, dan foto lampiran tidak
          pernah dikirim ke server
        </p>
      </div>
    </div>
  );
}
