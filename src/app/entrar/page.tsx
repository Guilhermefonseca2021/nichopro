import { Suspense } from "react";
import { AuthScreen } from "@/components/auth/auth-screen";

async function EntrarContent({
  searchParams,
}: {
  searchParams: Promise<{ modo?: string }>;
}) {
  const { modo } = await searchParams;
  return <AuthScreen initialMode={modo === "criar" ? "signup" : "login"} />;
}

export default function EntrarPage({
  searchParams,
}: {
  searchParams: Promise<{ modo?: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <EntrarContent searchParams={searchParams} />
    </Suspense>
  );
}
