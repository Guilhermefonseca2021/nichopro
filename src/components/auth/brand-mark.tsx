import { Layers3 } from "lucide-react";
import Link from "next/link";

type BrandMarkProps = {
  light?: boolean;
};

export function BrandMark({ light = false }: BrandMarkProps) {
  return (
    <Link
      href="/"
      aria-label="NichoPro, início"
      className={`inline-flex w-fit items-center gap-3 ${light ? "text-white" : "text-[#21182d]"}`}
    >
      <span className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-[#ffb27a] to-[#ff7a1a] text-[#2a1400] shadow-lg shadow-[#ff7a1a]/25">
        <Layers3 size={24} strokeWidth={2.2} />
      </span>
      <span>
        <span className="block text-[21px] font-extrabold leading-5 tracking-tight">
          Nicho<span className="text-[#ff7a1a]">Pro</span>
        </span>
        <span className={`mt-1 block text-[10px] ${light ? "text-white/65" : "text-[#ffb27a]/80"}`}>
          Prompts · Serviços · Soluções
        </span>
      </span>
    </Link>
  );
}
