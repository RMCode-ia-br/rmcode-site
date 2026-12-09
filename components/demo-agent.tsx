'use client'

import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { CalendarClock, RefreshCw, Send, ShieldCheck } from 'lucide-react'
import { ICONS } from '@/components/demo-icons'
import { COMPANY, SERVICES } from '@/lib/demo-agent-data'
import { createState, step, type DemoState, type Input, type Reply } from '@/lib/demo-agent-engine'
import { cn } from '@/lib/utils'


type Message = { id: number; role: 'user' | 'agent'; text: string; reply?: Reply }

const TYPING_MS = 650

function RichText({ text }: { text: string }): ReactNode {
  // Só **negrito**; tudo vira nós de texto do React (nada de HTML injetado).
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Chat simulado + painéis "Agenda" e "O que o agente está fazendo".
 * Autocontido: usa só o motor puro de lib/demo-agent-engine e os dados de lib/demo-agent-data.
 * Não faz nenhuma chamada de rede.
 */
export function DemoAgent({ className }: { className?: string }) {
  const uid = useId()
  const [state, setState] = useState<DemoState>(() => createState())
  const [messages, setMessages] = useState<Message[]>([])
  const [typing, setTyping] = useState(false)
  const [draft, setDraft] = useState('')
  const stateRef = useRef(state)
  const idRef = useRef(1)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const scroller = useRef<HTMLDivElement>(null)

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }

  const deliver = useCallback((input: Input, userLabel: string | null) => {
    const { state: next, reply } = step(stateRef.current, input)
    stateRef.current = next
    setState(next)
    const push = () => {
      setTyping(false)
      setMessages((m) => [...m, { id: idRef.current++, role: 'agent', text: reply.text, reply }])
    }
    if (userLabel !== null) setMessages((m) => [...m, { id: idRef.current++, role: 'user', text: userLabel }])
    if (prefersReducedMotion()) return push()
    setTyping(true)
    timer.current = setTimeout(push, TYPING_MS)
  }, [])

  const reset = useCallback(() => {
    clearTimer()
    const fresh = createState()
    stateRef.current = fresh
    idRef.current = 1
    setState(fresh)
    setMessages([])
    setTyping(false)
    setDraft('')
    // Saudação inicial, sem atraso.
    const { state: next, reply } = step(fresh, { type: 'action', action: 'oi' })
    stateRef.current = next
    setState(next)
    setMessages([{ id: idRef.current++, role: 'agent', text: reply.text, reply }])
  }, [])

  useEffect(() => {
    reset()
    return clearTimer
  }, [reset])

  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, typing])

  const onChip = (action: string, label: string) => {
    if (typing) return
    deliver({ type: 'action', action }, label)
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text || typing) return
    setDraft('')
    deliver({ type: 'text', text }, text)
  }

  const lastAgentId = [...messages].reverse().find((m) => m.role === 'agent')?.id
  const inputId = `${uid}-input`

  return (
    <div className={cn('grid gap-6 lg:grid-cols-[1.25fr_1fr]', className)}>
      {/* Janela do chat */}
      <div className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card/70 shadow-[0_30px_80px_-40px_var(--primary)] backdrop-blur">
        <div className="flex items-center gap-2 border-b border-border bg-foreground/[0.03] px-4 py-3">
          <span className="size-2.5 rounded-full bg-red-400/80" aria-hidden="true" />
          <span className="size-2.5 rounded-full bg-amber-300/80" aria-hidden="true" />
          <span className="size-2.5 rounded-full bg-emerald-400/80" aria-hidden="true" />
          <span className="ml-2 truncate font-mono text-xs text-muted-foreground">Assistente virtual · {COMPANY}</span>
        </div>

        <div
          ref={scroller}
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          aria-label="Conversa com o assistente virtual (simulação)"
          tabIndex={0}
          className="flex h-[26rem] flex-col gap-3 overflow-y-auto overflow-x-hidden p-4 focus-visible:outline-2 focus-visible:outline-ring"
        >
          {messages.map((m) => (
            <div
              key={m.id}
              className={cn(
                'max-w-[92%] break-words rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1',
                m.role === 'user'
                  ? 'self-end rounded-br-sm border border-primary/40 bg-primary/20'
                  : 'self-start rounded-bl-sm border border-border bg-foreground/[0.06]',
              )}
            >
              <span className="sr-only">{m.role === 'user' ? 'Você: ' : 'Assistente: '}</span>
              <RichText text={m.text} />
              {m.reply?.items && (
                <ul className="mt-2 grid gap-1.5 text-[13px]">
                  {m.reply.items.map((it) => {
                    const Icon = ICONS[it.icon]
                    return (
                      <li key={it.label + it.text} className="flex items-start gap-2">
                        <Icon className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden="true" />
                        <span>
                          <strong>{it.label}</strong>: {it.text}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              )}
              {m.id === lastAgentId && !typing && m.reply?.chips && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {m.reply.chips.map(([action, label]) => (
                    <button
                      key={action}
                      type="button"
                      onClick={() => onChip(action, label)}
                      className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-primary/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {typing && (
            <div className="self-start rounded-2xl rounded-bl-sm border border-border bg-foreground/[0.06] px-4 py-3" role="status">
              <span className="sr-only">O assistente está digitando</span>
              <span className="flex gap-1" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <i
                    key={i}
                    className="size-1.5 rounded-full bg-muted-foreground motion-safe:animate-bounce"
                    style={{ animationDelay: `${i * 120}ms` }}
                  />
                ))}
              </span>
            </div>
          )}
        </div>

        <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-border p-3">
          <label htmlFor={inputId} className="sr-only">
            Escreva uma mensagem para o assistente
          </label>
          <input
            id={inputId}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={160}
            autoComplete="off"
            placeholder="Escreva uma mensagem…"
            className="min-w-0 flex-1 rounded-xl border border-input bg-background/60 px-3.5 py-2.5 text-sm placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
          />
          <button
            type="submit"
            aria-label="Enviar mensagem"
            disabled={typing || !draft.trim()}
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-40"
          >
            <Send className="size-4" aria-hidden="true" />
          </button>
        </form>

        <div className="flex items-center justify-between gap-3 border-t border-border bg-foreground/[0.03] px-4 py-2.5 text-xs text-muted-foreground">
          <span>Demonstração com respostas simuladas</span>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-medium text-foreground transition-colors hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Reiniciar
          </button>
        </div>
      </div>

      {/* Painéis laterais */}
      <div className="flex min-w-0 flex-col gap-6">
        <section aria-labelledby={`${uid}-agenda`} className="rounded-2xl border border-border bg-card/60 p-5">
          <h3 id={`${uid}-agenda`} className="flex items-center gap-2 text-sm font-semibold">
            <CalendarClock className="size-4 text-primary" aria-hidden="true" />
            Agenda de amanhã
            <span className="ml-auto font-mono text-[11px] font-normal text-muted-foreground">tempo real</span>
          </h3>
          <ul className="mt-4 grid gap-3">
            {SERVICES.map((sv) => {
              const Icon = ICONS[sv.icon]
              return (
                <li key={sv.key}>
                  <p className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Icon className="size-3.5" aria-hidden="true" />
                    {sv.short}
                  </p>
                  <ul className="mt-1.5 flex flex-wrap gap-1.5">
                    {Object.entries(state.slots[sv.key]).map(([hour, st]) => (
                      <li
                        key={hour}
                        className={cn(
                          'rounded-md border px-2 py-0.5 font-mono text-[11px] tabular-nums transition-colors',
                          st === 0 && 'border-primary/40 bg-primary/10 text-foreground',
                          st === 1 && 'border-border text-muted-foreground line-through',
                          st === 2 && 'border-primary bg-primary text-primary-foreground shadow-[0_0_18px_-4px_var(--primary)]',
                        )}
                      >
                        {hour}
                        <span className="sr-only">{st === 0 ? ' livre' : st === 1 ? ' ocupado' : ' seu horário'}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              )
            })}
          </ul>
          <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground" aria-hidden="true">
            <span>▢ livre</span>
            <span className="line-through">ocupado</span>
            <span className="text-primary">■ seu horário</span>
          </p>
        </section>

        <section aria-labelledby={`${uid}-acoes`} className="rounded-2xl border border-border bg-card/60 p-5">
          <h3 id={`${uid}-acoes`} className="flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck className="size-4 text-primary" aria-hidden="true" />O que o agente está fazendo
          </h3>
          {state.activity.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">As ações do agente aparecem aqui conforme a conversa avança.</p>
          ) : (
            <ul className="mt-3 grid gap-2">
              {state.activity.map((a) => {
                const Icon = ICONS[a.icon]
                return (
                  <li key={a.id} className="flex items-start gap-2 text-[13px] motion-safe:animate-in motion-safe:fade-in">
                    <Icon className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden="true" />
                    {a.text}
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
