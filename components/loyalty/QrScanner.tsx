"use client";

import jsQR from "jsqr";
import { useEffect, useRef, useState } from "react";
import { Modal } from "@/components/loyalty/ui";

/** Lee el QR del socio con la cámara. */
export function QrScanner({ onRead, onClose }: { onRead: (text: string) => void; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let stream: MediaStream | undefined;
    let frame = 0;
    let done = false;
    const canvas = document.createElement("canvas");
    const tick = () => {
      const v = video.current;
      if (done || !v) return;
      if (v.videoWidth) {
        canvas.width = v.videoWidth;
        canvas.height = v.videoHeight;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (ctx) {
          ctx.drawImage(v, 0, 0);
          const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(img.data, img.width, img.height);
          if (code?.data) {
            done = true;
            onRead(code.data);
            return;
          }
        }
      }
      frame = requestAnimationFrame(tick);
    };
    (async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (done) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        if (video.current) {
          video.current.srcObject = s;
          await video.current.play();
          tick();
        }
      } catch {
        setError("No se pudo usar la cámara. Ingresá el identificador o el DNI a mano.");
      }
    })();
    return () => {
      done = true;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [onRead]);

  return (
    <Modal title="Escanear QR" onClose={onClose}>
      {error ? (
        <p role="alert">{error}</p>
      ) : (
        <video ref={video} muted playsInline className="aspect-square w-full rounded-2xl bg-choco-dark object-cover" />
      )}
    </Modal>
  );
}
