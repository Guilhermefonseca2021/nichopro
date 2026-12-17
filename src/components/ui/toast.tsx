"use client";

import { useState, useEffect, ReactNode } from "react";

type Toast = {
  id: string;
  title: string;
  description?: string | ReactNode;
  variant?: "default" | "destructive";
  duration?: number;
};

type ToastStore = {
  toasts: Toast[];
  add: (toast: Omit<Toast, "id">) => string;
  remove: (id: string) => void;
};

const TOAST_TIMEOUT = 4000;

function useToastStore(): ToastStore {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    toasts.forEach((toast) => {
      const timeout = setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== toast.id));
      }, toast.duration ?? TOAST_TIMEOUT);
    });
  }, [toasts]);

  const add = (toast: Omit<Toast, "id">) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, ...toast }]);
    return id;
  };

  const remove = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return { toasts, add, remove } as ToastStore;
}

export function useToast = (): useToastStore => {
  const store = useState<ToastStore>()[1];
  // This is a simplified approach - in a real app, use context
  return store;
};

export function Toast({ toast }: { toast: Toast }) {
  const { title, description, variant = "default", duration = TOAST_TIMEOUT } = toast;
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => setShow(false), duration);
    return () => clearTimeout(timeout);
  }, [duration]);

  if (!show) return null;

  const bgColor = variant === "destructive" ? "bg-red-600" : "bg-emerald-600";
  const textColor = "text-white";
  // Fixed positioning - right for destructive, left for default
  const verticalClass = variant === "destructive" ? "right-4" : "left-4";

  return (
    <div>
      <div
        className="fixed bottom-4 "
        style={{
          right: variant === "destructive" ? "4px" : "auto",
          left: variant === "default" ? "4px" : "auto",
          zIndex: 50,
        }}
      >
        <div className="animate-in fade-in-0 sm:animate-in fade-in-64 sm:fade-in-64 dur-500 ease-out">
          <div className="px-4 py-3 rounded-xl max-w-md text-sm font-medium shadow-lg bg-emerald-600 text-white">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                {variant === "destructive" ? (
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="15" y1="9" x2="9" y2="15" />
                    <line x1="9" y1="9" x2="15" y2="15" />
                  </svg>
                ) : (
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.94-9.14" />
                    <polyline points="22 4 12 14 8 14" />
                  </svg>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium">{title}</p>
                {description && <p className="text-opacity-90 text-sm">{description}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

O Supabase já está configurado e funcionando. Quero que você analise a implementação Kiwify que acabou de desenvolver e me entregue um guia EXATO de configuração do .env e do painel da Kiwify.

Faça o seguinte:

1. Leia todos os arquivos da integração Kiwify.
2. Identifique todas as variáveis de ambiente realmente utilizadas pelo código.
3. Procure por process.env, process.env.NOME, env e configurações equivalentes.
4. Identifique quais variáveis são obrigatórias e quais são opcionais.
5. Identifique o endpoint exato do webhook implementado.
6. Informe a URL completa que devo cadastrar na Kiwify considerando o domínio de produção do NichoPro.
7. Identifique se o código espera token, secret, assinatura, API Key ou outro mecanismo de autenticação.
8. Explique de onde obtenho cada informação dentro da Kiwify.
9. Identifique o ID exato do produto que preciso cadastrar.
10. Informe quais eventos devo habilitar.
11. Confirme se o webhook está preparado para compra aprovada, reembolso, chargeback e eventos de assinatura.
12. Verifique se as variáveis precisam ser configuradas na Vercel, no .env.local ou em ambos.
13. Verifique se alguma variável já existe no projeto e não deve ser duplicada.

IMPORTANTE:

- Não invente variáveis.
- Não crie novas credenciais sem necessidade.
- Não altere o código nesta etapa.
- Não exponha valores secretos.
- Não solicite minha Service Role Key.
- Não confunda o ID do produto com o ID do checkout.
- Não presuma que API Key é necessária para webhooks.

ENTREGUE UMA TABELA COM:

NOME EXATO DA VARIÁVEL | O QUE SIGNIFICA | ONDE OBTER | OBRIGATÓRIA OU OPCIONAL.

Ao final, forneça um passo a passo para configurar a Kiwify e a Vercel, incluindo a URL exata do webhook.

Quero apenas as informações reais encontradas na implementação atual."use client";

import { useState, useEffect, ReactNode } from "react";

type Toast = {
  id: string;
  title: string;
  description?: string | ReactNode;
  variant?: "default" | "destructive";
  duration?: number;
};

type ToastStore = {
  toasts: Toast[];
  add: (toast: Omit<Toast, "id">) => string;
  remove: (id: string) => void;
};

const TOAST_TIMEOUT = 4000;

function useToastStore(): ToastStore {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    toasts.forEach((toast) => {
      const timeout = setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== toast.id));
      }, toast.duration ?? TOAST_TIMEOUT);
    });
  }, [toasts]);

  const add = (toast: Omit<Toast, "id">) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, ...toast }]);
    return id;
  };

  const remove = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return { toasts, add, remove } as ToastStore;
}

function useToast = (): useToastStore => {
  const store = useState<ToastStore>()[1];
  // This is a simplified approach - in a real app, use context
  return store;
};

export function Toast({ toast }: { toast: Toast }) {
  const { title, description, variant = "default", duration = TOAST_TIMEOUT } = toast;
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => setShow(false), duration);
    return () => clearTimeout(timeout);
  }, [duration]);

  if (!show) return null;

  const bgColor = variant === "destructive" ? "bg-red-600" : "bg-emerald-600";
  const textColor = "text-white";

  return (
    <div
      className="fixed bottom-4 "
        ${variant === "destructive" ? "right-4" : "left-4"}
        animate-in fade-in-0 sm:animate-in fade-in-64 sm:fade-in-64
        dur-500 ease-out
      `
    >
      <div className="px-4 py-3 rounded-xl max-w-md text-sm font-medium shadow-lg ${bgColor} ${textColor}">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            {variant === "destructive" ? (
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            ) : (
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.94-9.14" />
                <polyline points="22 4 12 14 8 14" />
              </svg>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium">{title}</p>
            {description && <p className="text-opacity-90 text-sm">{description}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
