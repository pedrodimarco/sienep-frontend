"use client";

import { useSearchParams } from "next/navigation";

const NOTICE_MESSAGES: Record<
  string,
  { text: string; tone: "success" | "info" }
> = {
  "password-updated": {
    text: "Contraseña actualizada. Iniciá sesión nuevamente.",
    tone: "success",
  },
  "session-expired": {
    text: "Tu sesión expiró o fue invalidada. Iniciá sesión nuevamente.",
    tone: "info",
  },
};

export function LoginNotice() {
  const searchParams = useSearchParams();
  const noticeKey = searchParams.get("notice");

  if (!noticeKey || !(noticeKey in NOTICE_MESSAGES)) {
    return null;
  }

  const notice = NOTICE_MESSAGES[noticeKey];

  const toneClasses =
    notice.tone === "success"
      ? "border-utec-cyan/40 bg-utec-cyan-soft text-black"
      : "border-amber-200 bg-amber-50 text-amber-900";

  return (
    <div
      role="status"
      className={`mb-5 rounded-xl border px-4 py-3 text-sm ${toneClasses}`}
    >
      {notice.text}
    </div>
  );
}
