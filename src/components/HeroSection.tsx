import { EditableImage,EditControl } from "@/components/visual/VisualBindings";
import { useText } from "@/hooks/useSite";
import { useSite } from "@/hooks/useSite";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const HeroSection = () => {
 const t=useText("Startsida – toppbild");

  const {heroImage}=useSite();
  return (
    <section className="relative h-[65vh] min-h-[520px] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0">
        <EditableImage field={{kind:"hero",label:"Startsidesbild"}}
          src={heroImage}
          alt={t("Tänndalsvallens stugby i Funäsdalsfjällen")}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-primary/50 via-primary/20 to-primary/60" />
      </div>

      <EditControl field={{kind:"hero",label:"Startsidesbild"}} className="absolute top-24 right-5 z-20 rounded-lg bg-card text-foreground border shadow px-4 py-2 text-sm">Byt toppbild</EditControl>
      <div className="relative z-10 container mx-auto px-6 text-center">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-primary-foreground/80 text-sm uppercase tracking-[0.25em] mb-4 font-body"
        >{t.edit("Tänndalen · Funäsdalsfjällen · Öppet hela året")}</motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="font-heading text-4xl md:text-6xl lg:text-7xl font-bold text-primary-foreground mb-6 leading-tight"
        >{t.edit("Tänndalsvallens Stugby")}</motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="text-primary-foreground/85 text-lg md:text-xl max-w-xl mx-auto mb-10 font-body"
        >{t.edit("En pärla i Funäsdalsfjällen – lugnt och aktivitetsnära boende i ett barn- och familjevänligt vinter- och sommarparadis.")}</motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.45 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Link
            to="/stugor"
            className="inline-block rounded-lg bg-accent px-8 py-3.5 text-sm font-semibold text-accent-foreground transition-transform hover:scale-105 font-body"
          >{t.edit("Se våra stugor")}</Link>
          <Link
            to="/kontakt"
            className="inline-block rounded-lg bg-primary-foreground/20 backdrop-blur-sm border border-primary-foreground/30 px-8 py-3.5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-105 font-body"
          >{t.edit("Kontakta Gunilla")}</Link>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
