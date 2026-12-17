"use client";

import { useState } from "react";
import { X } from "lucide-react";

type ConfirmationModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  text: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
};

export function ConfirmationModal({ isOpen, onClose, title, text, confirmText = "Confirmar", cancelText = "Cancelar", onConfirm }: ConfirmationModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <section 
        role="dialog" 
        aria-labelledby="modal-title" 
        aria-describedby="modal-description"
        className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl transform transition-shadow sm:p-8"
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h2 id="modal-title" className="text-xl font-bold text-[#21182d]">{title}</h2>
            <p id="modal-description" className="text-muted-text text-sm mt-1">{text}</p>
          </div>
          <button
            type="button"
            aria-label="Fechar"
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-gray-100 transition-colors"
          >
            <X size={18} className="text-[currentColor]" />
          </button>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-lg text-sm font-medium border border-[#e2e8f0] hover:bg-[#f1f5f9] transition-colors"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 py-2.5 px-4 rounded-lg text-sm font-medium bg-[#7133bd] text-white hover:bg-[#6b29b5] transition-colors"
          >
            {confirmText}
          </button>
        </div>
      </section>
    </div>
  );
}