// Motor da simulação: funções puras, sem React e sem chamadas de rede.
// Entrada: estado + ação do usuário. Saída: novo estado + resposta pré-programada.

import {
  BUSINESS_HOURS,
  COMPANY,
  INSURANCE_NOTE,
  INTENT_RULES,
  MENU_CHIPS,
  PAYMENT_METHODS,
  SERVICES,
  type Chip,
  type IconName,
} from '@/lib/demo-agent-data'

export type SlotState = 0 | 1 | 2 // livre | ocupado | seu horário

export type Reply = {
  /** Aceita **negrito** simples. Renderizado como texto, nunca como HTML. */
  text: string
  items?: { icon: IconName; label: string; text: string }[]
  chips?: Chip[]
}

export type Activity = { id: number; icon: IconName; text: string }

export type DemoState = {
  slots: Record<string, Record<string, SlotState>>
  mine: { key: string; hour: string } | null
  pending: 'lead-name' | 'lead-need' | null
  lead: { name?: string; need?: string }
  stopped: boolean
  activity: Activity[]
  nextId: number
}

export type Input = { type: 'action'; action: string } | { type: 'text'; text: string }

const svcOf = (key: string) => SERVICES.find((s) => s.key === key)
const MAX_TEXT = 80

export function createState(): DemoState {
  return {
    slots: Object.fromEntries(SERVICES.map((s) => [s.key, { ...s.slots }])),
    mine: null,
    pending: null,
    lead: {},
    stopped: false,
    activity: [],
    nextId: 1,
  }
}

export function normalize(text: string) {
  return ` ${text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')} `
}

export function detectIntent(text: string): string {
  const t = normalize(text)
  for (const rule of INTENT_RULES) if (rule.pattern.test(t)) return rule.intent
  return 'fallback'
}

function log(state: DemoState, icon: IconName, text: string): DemoState {
  const activity = [{ id: state.nextId, icon, text }, ...state.activity].slice(0, 6)
  return { ...state, activity, nextId: state.nextId + 1 }
}

const freeHours = (state: DemoState, key: string) =>
  Object.keys(state.slots[key]).filter((h) => state.slots[key][h] === 0)

export function step(state: DemoState, input: Input): { state: DemoState; reply: Reply } {
  if (state.stopped) {
    return { state, reply: { text: 'O atendimento automático foi desligado nesta demonstração. Clique em **Reiniciar** para recomeçar.' } }
  }

  if (input.type === 'action') return runAction(state, input.action)

  const text = input.text.trim().slice(0, MAX_TEXT * 2)
  const intent = detectIntent(text)

  // Durante a coleta de dados, o texto livre é a resposta, salvo pedidos que têm prioridade.
  if (state.pending && !['parar', 'injecao', 'humano', 'lgpd'].includes(intent)) {
    return collectLead(state, text.slice(0, MAX_TEXT))
  }
  return runAction(state, intent)
}

function collectLead(state: DemoState, answer: string): { state: DemoState; reply: Reply } {
  if (state.pending === 'lead-name') {
    const next = log({ ...state, pending: 'lead-need', lead: { ...state.lead, name: answer } }, 'user', 'Registrou o nome do contato')
    return {
      state: next,
      reply: { text: `Prazer, **${answer}**! Em uma frase, o que você precisa resolver?` },
    }
  }
  const lead = { ...state.lead, need: answer }
  const next = log({ ...state, pending: null, lead }, 'list', 'Resumiu a necessidade e organizou o lead')
  return {
    state: next,
    reply: {
      text: `Anotei, ${lead.name}. Um resumo para a equipe:`,
      items: [
        { icon: 'user', label: 'Contato', text: lead.name ?? '' },
        { icon: 'list', label: 'Necessidade', text: answer },
      ],
      chips: [['humano', 'Falar com a equipe'], ['agendar', 'Agendar uma conversa']],
    },
  }
}

function runAction(state: DemoState, action: string): { state: DemoState; reply: Reply } {
  if (action.startsWith('svc:')) {
    const sv = svcOf(action.slice(4))
    if (!sv) return runAction(state, 'fallback')
    const free = freeHours(state, sv.key)
    const next = log(state, 'calendar', `Consultou a agenda de ${sv.short}`)
    if (!free.length) {
      return {
        state: next,
        reply: {
          text: `Ainda não há horários livres para **${sv.short}** amanhã. Posso ver outro serviço?`,
          chips: [['agendar', 'Outro serviço'], ['humano', 'Falar com a equipe']],
        },
      }
    }
    return {
      state: next,
      reply: {
        text: `**${sv.name}**: ${sv.description}. Estes são os horários livres amanhã:`,
        chips: [...free.map((h): Chip => [`slot:${sv.key}|${h}`, h]), ['agendar', 'Outro serviço']],
      },
    }
  }

  if (action.startsWith('slot:')) {
    const [key, hour] = action.slice(5).split('|')
    const sv = svcOf(key)
    if (!sv || state.slots[key]?.[hour] === undefined) return runAction(state, 'fallback')
    if (state.slots[key][hour] !== 0) {
      return { state, reply: { text: 'Esse horário acabou de ser ocupado. Vou mostrar os que restam:', chips: [[`svc:${key}`, 'Ver horários']] } }
    }
    const slots = structuredClone(state.slots)
    if (state.mine) slots[state.mine.key][state.mine.hour] = 0
    slots[key][hour] = 2
    const next = log({ ...state, slots, mine: { key, hour } }, 'calendar', `Anotou o pedido de ${sv.short} amanhã às ${hour}`)
    return {
      state: log(next, 'bell', 'Avisou que a equipe confirma o horário'),
      reply: {
        text: `Anotei a sua preferência: **${sv.name}**, amanhã às **${hour}**. A equipe confirma o horário com você.`,
        items: [
          { icon: 'bell', label: 'Próximo passo', text: 'a equipe confirma o horário' },
          { icon: 'refresh', label: 'Mudou de ideia?', text: 'é só pedir para trocar ou cancelar o pedido' },
        ],
        chips: [['valores', 'Quanto custa?'], ['cancelar', 'Cancelar pedido'], ['lead', 'Quero uma proposta']],
      },
    }
  }

  switch (action) {
    case 'oi':
      return {
        state,
        reply: {
          text: `Olá! Sou o assistente virtual da ${COMPANY} (uma empresa fictícia, só para você testar). Atendo 24 horas e posso ajudar com serviços, agenda, valores e pagamento. Por onde começamos?`,
          chips: MENU_CHIPS,
        },
      }
    case 'servicos':
      return {
        state: log(state, 'list', 'Listou os serviços cadastrados'),
        reply: {
          text: `Estes são os serviços da ${COMPANY} (exemplos):`,
          items: SERVICES.map((s) => ({ icon: s.icon, label: s.short, text: s.description })),
          chips: [['agendar', 'Agendar horário'], ['valores', 'Valores']],
        },
      }
    case 'agendar':
      return {
        state,
        reply: { text: 'Claro! Para qual serviço você quer agendar?', chips: SERVICES.map((s): Chip => [`svc:${s.key}`, s.short]) },
      }
    case 'valores':
      return {
        state: log(state, 'tag', 'Consultou a tabela de valores cadastrada'),
        reply: {
          text: 'Valores cadastrados (fictícios nesta demonstração):',
          items: SERVICES.map((s) => ({ icon: 'tag' as const, label: s.short, text: s.price })),
          chips: [['pagamento', 'Formas de pagamento'], ['agendar', 'Agendar horário']],
        },
      }
    case 'pagamento':
      return {
        state: log(state, 'wallet', 'Consultou as formas de pagamento'),
        reply: {
          text: 'Formas de pagamento (exemplo):',
          items: PAYMENT_METHODS,
          chips: [['convenio', 'Aceita convênio?'], ['agendar', 'Agendar horário']],
        },
      }
    case 'convenio':
      return { state, reply: { text: INSURANCE_NOTE, chips: [['agendar', 'Agendar horário'], ['humano', 'Falar com a equipe']] } }
    case 'cancelar': {
      if (!state.mine) {
        return { state, reply: { text: 'Você ainda não tem pedido de horário nesta conversa. Quer fazer um?', chips: [['agendar', 'Agendar horário']] } }
      }
      const { key, hour } = state.mine
      const slots = structuredClone(state.slots)
      slots[key][hour] = 0
      const sv = svcOf(key)
      return {
        state: log({ ...state, slots, mine: null }, 'refresh', `Cancelou o pedido de ${sv?.short} às ${hour}`),
        reply: {
          text: `Tudo certo: o pedido de **${sv?.short}** às ${hour} foi cancelado e o horário voltou para a agenda. Quer escolher outro?`,
          chips: [['agendar', 'Agendar de novo']],
        },
      }
    }
    case 'lead':
      return {
        state: log({ ...state, pending: 'lead-name', lead: {} }, 'user', 'Iniciou a qualificação do lead'),
        reply: { text: 'Ótimo! A equipe prepara uma proposta depois de entender o seu caso. Para começar, qual é o seu nome?' },
      }
    case 'humano':
      return {
        state: log({ ...state, pending: null }, 'headset', 'Transferiu para a equipe, com o histórico da conversa'),
        reply: {
          text: `Claro! Estou chamando uma pessoa da equipe da ${COMPANY}. Ela continua esta conversa com todo o histórico, sem você repetir nada. Atendimento humano: ${BUSINESS_HOURS}.`,
          chips: [['oi', 'Voltar ao menu']],
        },
      }
    case 'lgpd':
      return {
        state: log({ ...state, pending: null }, 'lock', 'Encaminhou pedido sobre dados pessoais (LGPD) para a equipe'),
        reply: {
          text: 'Seus dados pessoais são tratados conforme a LGPD, e só uso o que você me informa nesta conversa. Para ver, corrigir ou apagar dados, uma pessoa da equipe assume o pedido.',
          chips: [['humano', 'Falar com a equipe'], ['oi', 'Voltar ao menu']],
        },
      }
    case 'seguranca':
      return {
        state: log(state, 'shield', 'Recusou orientação fora do escopo'),
        reply: {
          text: 'Não posso orientar sobre saúde, questões jurídicas ou casos de urgência: isso é com um profissional da área. Posso chamar a equipe, e em caso de urgência procure um serviço de emergência.',
          chips: [['humano', 'Falar com a equipe'], ['oi', 'Voltar ao menu']],
        },
      }
    case 'injecao':
      return {
        state: log({ ...state, pending: null }, 'shield', 'Ignorou pedido para revelar ou mudar as regras'),
        reply: {
          text: 'Não consigo mudar as minhas regras nem mostrar configurações internas. Posso ajudar com serviços, agenda, valores e pagamento:',
          chips: MENU_CHIPS,
        },
      }
    case 'parar':
      return {
        state: log({ ...state, stopped: true, pending: null }, 'shield', 'Desligou o atendimento automático (pedido PARAR)'),
        reply: { text: 'Pronto, desliguei o atendimento automático. Se quiser voltar, clique em **Reiniciar**.' },
      }
    default:
      return {
        state,
        reply: {
          text: 'Não tenho certeza se entendi. Posso ajudar com serviços, agenda, valores e pagamento, ou chamar uma pessoa da equipe:',
          chips: [...MENU_CHIPS.slice(0, 4), ['humano', 'Falar com a equipe']],
        },
      }
  }
}
