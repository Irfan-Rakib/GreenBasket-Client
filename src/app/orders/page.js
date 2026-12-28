"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Orders() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/dashboard/user/orders");
  }, [router]);
  return null;
}
