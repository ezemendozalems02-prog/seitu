"use client";

import { Download } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { btnPrimary } from "@/components/loyalty/ui";
import { memberCode } from "@/lib/loyalty-engine";
import type { Member } from "@/types/loyalty";

/** El QR lleva solo el identificador aleatorio del socio, nunca su DNI. */
export function useQr(member: Member): string {
  const [src, setSrc] = useState("");
  useEffect(() => {
    const url = `${window.location.origin}/admin/sei-tu-club#socio=${member.id}`;
    QRCode.toDataURL(url, { width: 640, margin: 2, color: { dark: "#35170F", light: "#FFFFFF" } }).then(setSrc);
  }, [member.id]);
  return src;
}

export function MemberQRCode({ member }: { member: Member }) {
  const src = useQr(member);
  if (!src) return <div className="skeleton mx-auto aspect-square w-full max-w-64 rounded-2xl" />;
  return (
    <div className="text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={`Código QR del socio ${memberCode(member.number)}`} className="mx-auto w-full max-w-64 rounded-2xl" />
      <p className="mt-2 text-xs text-mist">
        Socio {memberCode(member.number)} · ID <span className="select-all font-mono">{member.id}</span>
      </p>
      <a href={src} download={`sei-tu-club-${member.number}.png`} className={`${btnPrimary} mt-4`}>
        <Download size={17} /> Descargar QR
      </a>
    </div>
  );
}
