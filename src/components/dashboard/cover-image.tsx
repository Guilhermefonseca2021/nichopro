"use client";

/**
 * Capa que sempre se posiciona exatamente dentro da área do card:
 * a imagem inteira aparece (object-contain, sem distorcer nem cortar o
 * assunto) sobre um fundo desfocado dela mesma que preenche o restante.
 * Evita o zoom exagerado do background-size: cover em faixas largas e
 * baixas com imagens verticais/grandes.
 */
export function CoverImage({
  src,
  alt,
  className = "",
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  if (!src) {
    return <span aria-hidden="true" className={`absolute inset-0 bg-[#24152f] ${className}`} />;
  }

  return (
    <span aria-hidden="true" className={`absolute inset-0 overflow-hidden ${className}`}>
      {/* Fundo: mesma imagem ampliada e desfocada, só para preencher. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        className="absolute inset-0 h-full w-full scale-110 object-cover object-center blur-xl brightness-[.72] saturate-[1.15]"
      />
      {/* Frente: imagem inteira, enquadrada exatamente no card. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="absolute inset-0 h-full w-full object-contain object-center"
      />
    </span>
  );
}
