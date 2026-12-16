"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { track } from "@vercel/analytics";

type Etat = { t: "repos" } | { t: "envoi" } | { t: "ok"; apercu: boolean } | { t: "erreur"; msg: string };

export function Inscription() {
  const [etat, setEtat] = useState<Etat>({ t: "repos" });
  return (
    <AnimatePresence mode="wait" initial={false}>
      {etat.t === "ok" ? (
        <motion.p
          key="ok"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 rounded-xl bg-etoile p-4 font-semibold text-nuit"
          role="status"
        >
          C&apos;est noté, tu seras prévenu en premier.{etat.apercu && " (Aperçu : inscription pas encore enregistrée.)"}
        </motion.p>
      ) : (
        <motion.form
          key="form"
          exit={{ opacity: 0, y: -8 }}
          className="mt-6"
          onSubmit={async (e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            setEtat({ t: "envoi" });
            try {
              const r = await fetch("/api/inscription", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ email: fd.get("email"), consentement: fd.get("consentement") === "on" }),
              });
              const d = await r.json().catch(() => ({}));
              if (!r.ok) throw new Error(d.error ?? "L'inscription n'a pas marché. Réessaie.");
              track("inscription_newsletter"); // sans e-mail ni donnée perso
              setEtat({ t: "ok", apercu: Boolean(d.apercu) });
            } catch (err) {
              setEtat({ t: "erreur", msg: err instanceof Error ? err.message : "Erreur inattendue." });
            }
          }}
        >
          <label htmlFor="email" className="sr-only">Ton e-mail</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="ton@email.fr"
              className="min-h-12 flex-1 rounded-xl border-2 border-papier/25 bg-transparent px-4 text-base text-papier placeholder:text-papier/45 focus:border-jaune focus:outline-none"
            />
            <motion.button
              whileTap={{ scale: 0.97 }}
              disabled={etat.t === "envoi"}
              className="min-h-12 rounded-xl bg-jaune px-5 font-affiche text-lg uppercase tracking-wide text-nuit disabled:opacity-70"
            >
              {etat.t === "envoi" ? "Envoi…" : "Me prévenir"}
            </motion.button>
          </div>
          <label className="mt-3 flex items-start gap-2 text-sm text-papier/70">
            <input name="consentement" type="checkbox" required className="mt-0.5 h-4 w-4 accent-[#f4d21e]" />
            J&apos;accepte de recevoir les infos TSARA par e-mail. Désinscription en un clic.
          </label>
          <p role="alert" className="mt-2 min-h-5 text-sm font-semibold text-jaune">{etat.t === "erreur" ? etat.msg : ""}</p>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
