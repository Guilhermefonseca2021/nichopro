"use client";

import {
  Clapperboard,
  GraduationCap,
  Grid2X2,
  Heart,
  Home,
  Layers3,
  LayoutGrid,
  LogOut,
  Menu,
  Search,
  UploadCloud,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { AuthUser } from "@/store/auth-store";
import type { DashboardSection, UserRole } from "@/lib/dashboard/types";

type DashboardShellProps = {
  user: AuthUser;
  role: UserRole;
  section: DashboardSection;
  onSectionChange: (section: DashboardSection) => void;
  onSignOut: () => void;
  children: React.ReactNode;
};

const userNavigation = [
  { name: "Início", icon: Home, action: "home" as const },
  { name: "Nichos", icon: Grid2X2, action: "niches" as const },
  { name: "Feed", icon: LayoutGrid, action: "feed" as const },
  { name: "Vídeos", icon: Clapperboard, action: "videos" as const },
  { name: "Meus prompts", icon: Search, action: "library" as const },
  { name: "Favoritos", icon: Heart, action: "favorites" as const },
  { name: "Tutorial", icon: GraduationCap, action: "tutorial" as const },
  { name: "Minha conta", icon: UserRound, action: "account" as const },
];

const sectionLabels: Record<DashboardSection, string> = {
  home: "Início",
  niches: "Explorar nichos",
  feed: "Feed",
  videos: "Vídeos",
  library: "Biblioteca de prompts",
  favorites: "Favoritos",
  account: "Minha conta",
  tutorial: "Tutorial",
  "aulas-admin": "Subir aulas",
  users: "Administração",
};

type SidebarContentProps = {
  user: AuthUser;
  role: UserRole;
  section: DashboardSection;
  onNavigate: (section: DashboardSection) => void;
  onSignOut: () => void;
  onClose?: () => void;
  closeButtonRef?: React.RefObject<HTMLButtonElement | null>;
};

/**
 * Conteúdo único da sidebar: o desktop mostra fixo à esquerda e o mobile
 * mostra o mesmo conteúdo num drawer aberto pelo menu hambúrguer.
 * Mesmos itens, cores, estados ativos e regras por perfil nos dois.
 */
function SidebarContent({
  user,
  role,
  section,
  onNavigate,
  onSignOut,
  onClose,
  closeButtonRef,
}: SidebarContentProps) {
  const itemClass = (active: boolean) =>
    `flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm transition ${active ? "bg-[#ff7a1a] font-bold text-[#2a1400]" : "text-white/70 hover:bg-white/10 hover:text-white"}`;

  return (
    <>
      <div className="flex h-[78px] items-center gap-3 border-b border-white/10 px-6">
        <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-[#ff7a1a] to-[#e8660d]">
          <Layers3 size={22} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[22px] font-black leading-6 tracking-tight"><span className="text-[#fff7ea]">Nicho</span><span className="text-[#ff7a1a]">Pro</span></span>
          <span className="block text-[10px] text-white/55">Sua foto. Design nível agência.</span>
        </span>
        {onClose && (
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Fechar menu"
            onClick={onClose}
            className="rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 px-3 py-6" aria-label="Navegação do painel">
        {userNavigation.map(({ name, icon: Icon, action }) => (
          <button
            key={name}
            type="button"
            aria-current={section === action ? "page" : undefined}
            onClick={() => onNavigate(action)}
            className={itemClass(section === action)}
          >
            <Icon size={18} />
            {name}
          </button>
        ))}
        {role === "admin" && (
          <button
            type="button"
            aria-current={section === "aulas-admin" ? "page" : undefined}
            onClick={() => onNavigate("aulas-admin")}
            className={itemClass(section === "aulas-admin")}
          >
            <UploadCloud size={18} />
            Subir aulas
          </button>
        )}
        {role === "admin" && (
          <button
            type="button"
            aria-current={section === "users" ? "page" : undefined}
            onClick={() => onNavigate("users")}
            className={itemClass(section === "users")}
          >
            <Users size={18} />
            Administração
          </button>
        )}
      </nav>

      <div className="mx-3 mb-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
        <div className="flex items-center gap-2 text-sm font-bold">
          <span>✦</span> Acesso NichoPro
        </div>
        <p className="mt-2 text-xs leading-5 text-white/60">
          Prompts e ideias para destacar o seu negócio.
        </p>
      </div>

      <div className="flex items-center gap-3 border-t border-white/10 px-4 py-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#8d4ed1] text-sm font-bold">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{user.name}</span>
          <span className="block text-[11px] text-white/55">
            {role === "admin" ? "Administrador" : "Membro"}
          </span>
        </span>
        <button
          type="button"
          aria-label="Sair da conta"
          onClick={onSignOut}
          className="rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white"
        >
          <LogOut size={17} />
        </button>
      </div>
    </>
  );
}

export function DashboardShell({
  user,
  role,
  section,
  onSectionChange,
  onSignOut,
  children,
}: DashboardShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  function navigate(nextSection: DashboardSection) {
    onSectionChange(nextSection);
    setMenuOpen(false);
  }

  function closeMenu() {
    setMenuOpen(false);
    burgerRef.current?.focus();
  }

  // Drawer mobile: Esc fecha, scroll do fundo travado e foco no botão fechar.
  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeMenu();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <div className="min-h-screen bg-[#f7f5fa] lg:flex">
      {/* Sidebar fixa do desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden h-screen w-[248px] flex-col overflow-y-auto bg-[#1a1025] text-white lg:flex">
        <SidebarContent
          user={user}
          role={role}
          section={section}
          onNavigate={navigate}
          onSignOut={onSignOut}
        />
      </aside>

      {/* Drawer mobile: mesma sidebar, aberta pelo hambúrguer */}
      <div
        aria-hidden="true"
        onClick={closeMenu}
        className={`fixed inset-0 z-40 bg-black/55 transition-opacity duration-300 lg:hidden ${menuOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        id="dashboard-mobile-sidebar"
        role="dialog"
        aria-modal="true"
        aria-label="Menu de navegação"
        aria-hidden={!menuOpen}
        // @ts-expect-error inert ainda não está nos tipos do React deste projeto
        inert={!menuOpen ? "" : undefined}
        className={`fixed inset-y-0 left-0 z-50 flex h-full w-[248px] max-w-[85vw] flex-col overflow-y-auto bg-[#1a1025] text-white shadow-2xl transition-transform duration-300 ease-out lg:hidden ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <SidebarContent
          user={user}
          role={role}
          section={section}
          onNavigate={navigate}
          onSignOut={onSignOut}
          onClose={closeMenu}
          closeButtonRef={closeRef}
        />
      </aside>

      <div className="min-w-0 flex-1 lg:ml-[248px]">
        <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between border-b border-[#ebe6ef] bg-white/90 px-4 backdrop-blur-md sm:px-7 lg:px-9">
          <button
            ref={burgerRef}
            type="button"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuOpen}
            aria-controls="dashboard-mobile-sidebar"
            onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
            className="rounded-xl p-2 text-[#4c4057] hover:bg-[#f1edf5] lg:hidden"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="hidden text-sm font-semibold text-[#81788a] sm:block">
            {sectionLabels[section]}
          </div>
          <div className="ml-auto flex items-center gap-2 sm:gap-4">
            <span className="hidden max-w-[220px] truncate text-sm text-[#81788a] md:block">
              {user.email}
            </span>
            <span className="grid size-9 place-items-center rounded-full bg-[#eee2fb] font-bold text-[#7235b2]">
              {user.name.charAt(0).toUpperCase()}
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] px-4 py-6 pb-10 sm:px-7 sm:py-8 lg:px-9">
          {children}
        </main>
      </div>
    </div>
  );
}
