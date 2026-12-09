import { ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { SectionHeading } from '@/components/section-heading'
import { DemoAgent } from '@/components/demo-agent'
import { ICONS } from '@/components/demo-icons'
import { CAPABILITIES } from '@/lib/demo-agent-data'

export function Demo() {
  return (
    <section id="demonstracao" aria-labelledby="demonstracao-title" className="relative isolate overflow-hidden border-t border-border py-24 md:py-32">
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-0 -z-10 h-[360px] w-[800px] max-w-full -translate-x-1/2 rounded-full bg-accent/10 blur-[140px]"
      />
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <SectionHeading
          id="demonstracao-title"
          eyebrow="Demonstração"
          title="Veja um agente de IA atendendo, na prática."
          description="Uma simulação de como o agente de IA da RMCode atende os clientes de uma empresa. A empresa, os serviços, os horários e os valores são fictícios, e as respostas são pré-programadas."
        />

        <Reveal delay={150} className="mt-12">
          <DemoAgent />
        </Reveal>

        <Reveal as="ul" delay={200} className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map((c) => {
            const Icon = ICONS[c.icon]
            return (
              <li key={c.title} className="flex gap-4 rounded-2xl border border-border bg-card/50 p-5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-medium">{c.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{c.text}</span>
                </span>
              </li>
            )
          })}
        </Reveal>

        <Reveal delay={250} className="mt-14">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-primary/30 bg-primary/10 p-7 md:flex-row md:items-center md:p-10">
            <div>
              <h3 className="text-balance text-2xl font-semibold tracking-tight md:text-3xl">Quer um agente assim no seu negócio?</h3>
              <p className="mt-2 text-muted-foreground">Conte o seu desafio e a nossa equipe retorna com os próximos passos.</p>
            </div>
            <a
              href="#contato"
              className="group inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-6 py-3 font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Falar com a equipe
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
