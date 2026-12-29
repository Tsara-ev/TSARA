"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PRICE_EUR } from "@/lib/product";

// Sur téléphone, la barre d'achat suit dès qu'on quitte l'affiche (sauf sur la section t-shirt elle-même, sur le billet de la prochaine soirée et sur la vidéo, qu'elle cacherait).
export function BarreAchatMobile() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const achat = document.getElementById("t-shirt");
    const video = document.getElementById("video-tsara");
    const billet = document.getElementById("prochaine-soiree");
    let achatVisible = false;
    let videoVisible = false;
    let billetVisible = false;
    const io = new IntersectionObserver((entrees) => {
      const e = entrees[entrees.length - 1]; // le plus récent, si plusieurs arrivent groupés
      achatVisible = e.isIntersecting;
      maj();
    });
    const ioVideo = new IntersectionObserver(
      (entrees) => {
        const e = entrees[entrees.length - 1]; // le plus récent, si plusieurs arrivent groupés
        videoVisible = e.isIntersecting;
        maj();
      },
      { threshold: 0.4 },
    );
    const ioBillet = new IntersectionObserver((entrees) => {
      billetVisible = entrees[entrees.length - 1].isIntersecting;
      maj();
    });
    const maj = () => setVisible(!!achat && window.scrollY > window.innerHeight * 0.5 && !achatVisible && !videoVisible && !billetVisible);
    if (achat) io.observe(achat);
    if (video) ioVideo.observe(video);
    if (billet) ioBillet.observe(billet);
    window.addEventListener("scroll", maj, { passive: true });
    return () => {
      io.disconnect();
      ioVideo.disconnect();
      ioBillet.disconnect();
      window.removeEventListener("scroll", maj);
    };
  }, []);
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 md:hidden"
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 34 }}
        >
          <a href="#t-shirt" className="flex min-h-14 items-center justify-between rounded-2xl bg-rouge px-5 text-white shadow-[0_14px_30px_-10px_rgb(0_0_0/0.7)] active:scale-[0.98]">
            <span className="text-sm font-semibold leading-tight">T-shirt TSARA X CLA<br /><span className="opacity-80">40 pièces · pour CLA Book</span></span>
            <span className="font-affiche text-xl uppercase">Choisir · {PRICE_EUR} €</span>
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
