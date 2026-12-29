import { motion } from "framer-motion";

const AboutSection = () => {
  return (
    <section id="om" className="py-20 bg-background">
      <div className="container mx-auto px-6 max-w-3xl text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-6"
        >
          En pärla i Funäsdalsfjällen
        </motion.h2>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="space-y-4 text-muted-foreground leading-relaxed font-body"
        >
          <p>
            Vi erbjuder under hela året ett lugnt men aktivitetsnära boende, i ett barn- och familjevänligt
            vinter- och sommarparadis. Tänndalsvallen är beläget i Tänndalen, mitt i Funäsdalsfjällen
            i västra Härjedalen. Husdjur är välkomna till oss utan extra kostnad.
          </p>
          <p>
            Enligt en undersökning som Nordanalys genomförde så har Funäsdalsfjällen den svenska
            vinterturismens mest nöjda gäster och besökare. Vi på Tänndalsvallens Stugby är säkra
            på att vi bidragit till den positiva utvärderingen.
          </p>
          <p>
            Det är med stolthet och glädje vi konstaterar att vissa av våra återkommande gäster har
            varit oss trogna i mer än 50 år. Dessa och många andra familjer har blivit både nära
            och kära vänner. Under åren har vi följt hur deras barn och barnbarn har vuxit upp, och
            många av dessa kommer nu åter med sina nya familjer. Det känns verkligen som ett
            erkännande vi kan vara stolta över!
          </p>
        </motion.div>
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-8 text-foreground font-heading text-lg italic"
        >
          Välkomna till oss – Gunilla
        </motion.p>
      </div>
    </section>
  );
};

export default AboutSection;
