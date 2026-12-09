"use client";

import Container from "@/components/ui/Container";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import MagneticButton from "@/components/ui/MagneticButton";
import Link from "next/link";

export default function Hero() {
  const { scrollY } = useScroll();

  const y = useTransform(scrollY, [0, 500], [0, 120]);

  return (
    <section className="pt-0 pb-16 md:pt-20 md:pb-20">
      <Container>
        <div className="relative grid grid-cols-1 md:grid-cols-2 gap-10 items-center min-h-[680px] md:min-h-0">
          {/* TEXTO */}
          <div className="relative z-10 px-5 py-12 md:px-0 md:py-0">
            <p className="text-sm !text-white/90 md:!text-muted-foreground mb-3">
              ELEVATE YOUR SPACE
            </p>

            <h1 className="text-4xl md:text-5xl font-bold !text-white md:!text-foreground leading-tight">
              Decoración y tejidos artesanales, con tramas hechas con amor.
            </h1>

            <p className="mt-4 !text-white/95 md:!text-muted-foreground max-w-md">
              Creamos productos decorativos y accesorios tejidos con diseño y
              detalles hechos a mano.
            </p>

            <p className="mt-4 !text-white/90 md:!text-muted-foreground max-w-md">
              Tambien brindamos clases de tejido y ofrecemos hilados
              seleccionados para crear proyectos unicos.
            </p>

            <div className="flex flex-wrap gap-4 mt-6">
              <MagneticButton className="bg-primary text-white px-6 py-3 rounded-2xl">
                <Link href="/shop">Shop Collection</Link>
              </MagneticButton>

              <MagneticButton
                className="
                  border border-white/70
                  text-white
                  px-6 py-3
                  rounded-2xl
                  hover:bg-white/10
                  transition
                  md:border-border
                  md:text-foreground
                  md:hover:bg-muted
                "
              >
                Learn More
              </MagneticButton>
            </div>
          </div>

          {/* IMAGEN */}
          <motion.div
            style={{ y }}
            initial={{
              opacity: 0,
              scale: 1.03,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            transition={{
              duration: 1,
            }}
            className="
             absolute inset-y-0
             left-1/2 -translate-x-1/2
             z-0 w-screen max-w-none h-full
             md:relative md:inset-auto
             md:left-auto md:translate-x-0
             md:col-start-2
             not-last-of-type:md:w-full md:max-w-full md:h-125
            "
          >
            <Image
              src="/heroimg.webp"
              alt="Hero product"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover rounded-none md:rounded-xl"
              priority
            />

            {/* Degradado solo en mobile */}
            <div
              className="
               absolute inset-0
              bg-gradient-to-t
            from-black/80
            via-black/45
            to-black/25
              md:hidden
            "
            />
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
