"use client";

import { Clock3, CreditCard, ShieldAlert, UserRound } from "lucide-react";
import type { AccessStatus, PaymentStatus } from "@/lib/dashboard/types";

type AccessGateProps = {
  name: string;
  accessStatus: AccessStatus;
  paymentStatus: PaymentStatus;
  onManageAccount: () => void;
};

export function AccessGate({
  name,
  accessStatus,
  paymentStatus,
  onManageAccount,
}: AccessGateProps) {
  const isExpired = paymentStatus === "expired";
  const isRejected = accessStatus === "rejected";
  const isPendingAccess = accessStatus === "pending";

  const Icon = isRejected
    ? ShieldAlert
    : isExpired || isPendingAccess
      ? Clock3
      : CreditCard;

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-[#eee7f5] bg-white p-7 text-center shadow-sm sm:p-10">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#f3eaff] text-[#7936c5]">
        <Icon size={26} />
      </span>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-[#8a55d4]">
        Acesso à biblioteca
      </p>
      <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#21182d] sm:text-3xl">
        {isRejected
          ? "Acesso não liberado"
          : isExpired
            ? "Seu acesso expirou"
            : `Estamos preparando seu acesso, ${name}`}
      </h1>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#81788a]">
        {isRejected
          ? "Seu acesso não foi aprovado. Entre em contato com o suporte."
          : isExpired
            ? "Seu acesso expirou. Entre em contato com o suporte."
            : isPendingAccess
              ? "Sua conta está em processamento. Assim que for aprovada, você poderá acessar a plataforma."
              : "Sua conta está aguardando a confirmação do pagamento."}
      </p>
      <div className="mt-7 inline-flex flex-wrap justify-center gap-2">
        <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${accessStatus === "approved" ? "bg-emerald-50 text-emerald-700" : isRejected ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"}`}>
          Aprovação: {accessStatus === "approved" ? "Liberada" : isRejected ? "Recusada" : "Pendente"}
        </span>
        <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${paymentStatus === "paid" ? "bg-emerald-50 text-emerald-700" : paymentStatus === "expired" ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"}`}>
          Pagamento: {paymentStatus === "paid" ? "Confirmado" : paymentStatus === "expired" ? "Expirado" : "Pendente"}
        </span>
      </div>
      <div>
        <button
          type="button"
          onClick={onManageAccount}
          className="mt-7 inline-flex h-10 items-center gap-2 rounded-xl border border-[#e7d5f8] px-4 text-xs font-bold text-[#7133bd] transition hover:bg-[#f8f2ff]"
        >
          <UserRound size={15} /> Minha conta
        </button>
      </div>
    </div>
  );
}
