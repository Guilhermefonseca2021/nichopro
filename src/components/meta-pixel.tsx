"use client";

import Script from "next/script";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  META_PIXEL_ID,
  crossedScrollThresholds,
  scrollDepthPercent,
  shouldTrackPageView,
  trackMetaPageView,
  trackScrollDepth,
} from "@/lib/meta-pixel";

/**
 * Meta Pixel no layout raiz = cobertura total da plataforma:
 * landing, /entrar, /assinar, /termos, /privacidade, /obrigado, /dashboard.
 *
 * - PageView no primeiro carregamento (snippet) e a cada navegação SPA.
 * - ScrollDepth (20/50/75/100) uma vez por percentual e por página;
 *   o conjunto zera ao trocar de rota.
 * - Sem ID (NEXT_PUBLIC_META_PIXEL_ID=off), não renderiza nada.
 */
export function MetaPixel() {
  const pathname = usePathname();
  const lastTracked = useRef<string | null>(null);
  const sentThresholds = useRef<Set<number>>(new Set());

  useEffect(() => {
    if (!META_PIXEL_ID) return;
    if (shouldTrackPageView(lastTracked.current, pathname)) {
      trackMetaPageView();
    }
    lastTracked.current = pathname;
    // Nova página: os limiares de rolagem valem de novo.
    sentThresholds.current = new Set();
  }, [pathname]);

  useEffect(() => {
    if (!META_PIXEL_ID) return;
    let ticking = false;

    const check = () => {
      ticking = false;
      const percent = scrollDepthPercent({
        scrollY: window.scrollY,
        viewportHeight: window.innerHeight,
        documentHeight: document.documentElement.scrollHeight,
      });
      for (const threshold of crossedScrollThresholds(
        percent,
        sentThresholds.current,
      )) {
        sentThresholds.current.add(threshold);
        trackScrollDepth(threshold, pathname);
      }
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(check);
    };

    // Página curta ou já rolada ao montar: avalia sem esperar scroll.
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  if (!META_PIXEL_ID) return null;

  const snippet = `
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window,document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${META_PIXEL_ID}');
fbq('track', 'PageView');
`;

  return (
    <>
      <Script
        id="meta-pixel"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{ __html: snippet }}
      />
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          alt=""
          src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
        />
      </noscript>
    </>
  );
}
