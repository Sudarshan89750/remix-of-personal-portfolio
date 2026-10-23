"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** OTP verify removed — email/password signs you in directly. */
export default function VerifyPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/login");
  }, [router]);
  return null;
}
