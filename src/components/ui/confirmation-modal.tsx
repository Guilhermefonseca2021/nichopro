"use client";

import { Trash2, X } from "lucide-react";

type ConfirmationModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  text: string;
  confirmText?: string;
  cancelText?: string;
  isConfirming?: boolean;
  onConfirm: () => void;
};

export function ConfirmationModal({ isOpen, onClose, title, text, confirmText = "Excluir", cancelText = "Cancelar", isConfirming = false, onConfirm }: ConfirmationModalProps) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#170b24]/80 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="modal-title" aria-describedby="modal-description" onClick={isConfirming ? undefined : onClose}>
      <section className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8" onClick={(event) => event.stopPropagation()}>
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#ff7a1a]/15 text-[#d95f06]"><Trash2 size={20} /></span>
            <div>
              <h2 id="modal-title" className="text-xl font-extrabold text-[#21182d]">{title}</h2>
              <p id="modal-description" className="mt-1 text-sm leading-6 text-[#81788a]">{text}</p>
            </div>
          </div>
          <button type="button" aria-label="Fechar" onClick={onClose} disabled={isConfirming} className="rounded-lg p-2 text-[#81788a] transition hover:bg-[#fff3e8] hover:text-[#d95f06] disabled:opacity-50"><X size={18} /></button>
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={onClose} disabled={isConfirming} className="flex-1 rounded-xl border border-[#e7e2eb] px-4 py-3 text-sm font-bold text-[#4c4356] transition hover:bg-[#fff7ea] disabled:opacity-50">{cancelText}</button>
          <button type="button" onClick={onConfirm} disabled={isConfirming} className="flex-1 rounded-xl bg-[#ff7a1a] px-4 py-3 text-sm font-extrabold text-[#2a1400] shadow-lg shadow-[#ff7a1a]/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60">{isConfirming ? "Excluindo..." : confirmText}</button>
        </div>
      </section>
    </div>
  );
}
