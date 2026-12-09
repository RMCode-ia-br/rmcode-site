import type { ReactNode } from 'react'
import { Mail, MessageCircle, Globe, ArrowUpRight } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { ContactForm } from '@/components/contact-form'
import { CONTACT_EMAIL, INSTAGRAM_URL, whatsappLink } from '@/lib/site'

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
}

function ContactChannel({
  href,
  ariaLabel,
  icon,
  title,
  subtitle,
}: {
  href: string
  ariaLabel?: string
  icon: ReactNode
  title: string
  subtitle: string
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      className="group flex items-center gap-4 rounded-2xl border border-primary/30 bg-primary/10 p-5 transition-colors hover:bg-primary/15"
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        {icon}
      </span>
      <span className="flex flex-1 flex-col">
        <span className="font-medium">{title}</span>
        <span className="text-sm text-muted-foreground">{subtitle}</span>
      </span>
      <ArrowUpRight className="size-5 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
    </a>
  )
}

export function Contact() {
  return (
    <section id="contato" aria-labelledby="contato-title" className="relative isolate overflow-hidden border-t border-border py-24 md:py-32">
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-1/2 -z-10 h-[400px] w-[800px] max-w-full -translate-x-1/2 rounded-full bg-primary/15 blur-[140px]"
      />
      <div className="mx-auto grid max-w-6xl gap-12 px-5 md:px-8 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div className="flex flex-col">
          <SectionHeading
            id="contato-title"
            eyebrow="Contato"
            title="Vamos construir algo extraordinário?"
            description="Conte sobre o seu desafio. Nossa equipe retorna com um diagnóstico inicial e os próximos passos para o seu projeto."
          />

          <Reveal delay={150} className="mt-10 flex flex-col gap-4">
            <ContactChannel
              href={whatsappLink()}
              icon={<MessageCircle className="size-6" aria-hidden="true" />}
              title="Fale direto no WhatsApp"
              subtitle="Atendimento rápido com um especialista"
            />
            <ContactChannel
              href={INSTAGRAM_URL}
              ariaLabel="Abrir o Instagram da RM Code (@rmcode.ia) em nova aba"
              icon={<InstagramIcon className="size-6" />}
              title="Confira nosso instagram"
              subtitle="Projetos e novidades da RM Code"
            />
          </Reveal>

          <Reveal as="ul" delay={250} className="mt-6 flex flex-col gap-4 text-sm">
            <li className="flex items-center gap-3 text-muted-foreground">
              <Mail className="size-4 text-accent" aria-hidden="true" />
              <a href={`mailto:${CONTACT_EMAIL}`} className="transition-colors hover:text-foreground">
                {CONTACT_EMAIL}
              </a>
            </li>
            <li className="flex items-center gap-3 text-muted-foreground">
              <Globe className="size-4 text-accent" aria-hidden="true" />
              rmcode.ia.br
            </li>
          </Reveal>
        </div>

        <Reveal delay={200} className="rounded-3xl border border-border bg-card/70 p-6 backdrop-blur md:p-10">
          <ContactForm />
        </Reveal>
      </div>
    </section>
  )
}
