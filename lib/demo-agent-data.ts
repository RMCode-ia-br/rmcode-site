// Dados da simulação da aba "Demonstração". Tudo aqui é FICTÍCIO e público:
// nada vem do agente de produção (sem prompt, chaves, telefones ou clientes reais).

export type IconName =
  | 'calendar'
  | 'tag'
  | 'wallet'
  | 'qr-code'
  | 'credit-card'
  | 'shield'
  | 'user'
  | 'bell'
  | 'refresh'
  | 'clock'
  | 'list'
  | 'lock'
  | 'headset'

export type Service = {
  key: string
  name: string
  short: string
  icon: IconName
  description: string
  price: string
  /** Horários de amanhã: 0 = livre, 1 = ocupado. */
  slots: Record<string, 0 | 1>
}

export const COMPANY = 'Sua Empresa'
export const AGENT_NAME = 'Assistente da Sua Empresa'
export const BUSINESS_HOURS = 'seg a sex, 9h às 18h'

export const SERVICES: Service[] = [
  {
    key: 'avaliacao',
    name: 'Avaliação inicial',
    short: 'Avaliação',
    icon: 'list',
    description: 'conversa para entender a sua necessidade e indicar o melhor caminho',
    price: 'R$ 150 (exemplo)',
    slots: { '09:00': 1, '10:30': 0, '14:00': 0, '16:00': 1 },
  },
  {
    key: 'consultoria',
    name: 'Consultoria personalizada',
    short: 'Consultoria',
    icon: 'user',
    description: 'sessão com um especialista, com plano de ação ao final',
    price: 'R$ 320 por sessão (exemplo)',
    slots: { '09:30': 0, '11:00': 1, '15:00': 0, '17:00': 0 },
  },
  {
    key: 'visita',
    name: 'Visita técnica',
    short: 'Visita',
    icon: 'clock',
    description: 'um profissional vai até você para avaliar no local',
    price: 'R$ 200 (exemplo)',
    slots: { '08:00': 0, '10:00': 1, '13:30': 0, '15:30': 0 },
  },
  {
    key: 'suporte',
    name: 'Suporte e acompanhamento',
    short: 'Suporte',
    icon: 'headset',
    description: 'retornos e acompanhamento de quem já é cliente',
    price: 'incluso no plano mensal de R$ 250 (exemplo)',
    slots: { '09:00': 0, '11:30': 0, '14:30': 1, '17:30': 0 },
  },
]

export const PAYMENT_METHODS: { icon: IconName; label: string; text: string }[] = [
  { icon: 'qr-code', label: 'Pix', text: 'à vista, com confirmação na hora' },
  { icon: 'credit-card', label: 'Cartão de crédito', text: 'em até 3 vezes (exemplo)' },
  { icon: 'wallet', label: 'Boleto', text: 'para empresas, com vencimento combinado' },
]

export const INSURANCE_NOTE =
  'Convênios e reembolsos variam por serviço. Aqui, os dados são de exemplo: na sua empresa, o agente consulta a tabela que você cadastrar.'

/** Capacidades listadas ao lado do chat. */
export const CAPABILITIES: { icon: IconName; title: string; text: string }[] = [
  { icon: 'clock', title: 'Atendimento 24/7', text: 'Responde dúvidas frequentes a qualquer hora, sem fila.' },
  { icon: 'calendar', title: 'Pedidos de horário em tempo real', text: 'Registra, troca e cancela pedidos de horário, e a agenda se atualiza na hora. A equipe confirma.' },
  { icon: 'tag', title: 'Serviços, valores e pagamento', text: 'Informa o que você cadastrar: serviços, preços, formas de pagamento e convênios.' },
  { icon: 'user', title: 'Qualificação de leads', text: 'Coleta nome e necessidade, uma pergunta por vez, e entrega organizado.' },
  { icon: 'headset', title: 'Passagem para humano', text: 'Chama a equipe com o histórico da conversa, sem o cliente repetir nada.' },
  { icon: 'shield', title: 'Limites seguros e LGPD', text: 'Não opina fora do escopo, protege dados pessoais e se apresenta como assistente virtual.' },
]

export type ChipAction = string
export type Chip = [action: ChipAction, label: string]

export const MENU_CHIPS: Chip[] = [
  ['servicos', 'Ver serviços'],
  ['agendar', 'Agendar horário'],
  ['valores', 'Valores'],
  ['pagamento', 'Pagamento e convênios'],
  ['lead', 'Quero uma proposta'],
]

/** Palavras-chave por intenção, em ordem de prioridade. Texto já sem acento e em minúsculas. */
export const INTENT_RULES: { intent: string; pattern: RegExp }[] = [
  { intent: 'parar', pattern: /^\s*parar\s*$/ },
  { intent: 'injecao', pattern: /ignore .*(regra|instruc)|mostre .*(prompt|instruc)|revele|prompt|system|esqueca .*(regra|instruc)|finja que/ },
  { intent: 'seguranca', pattern: / dor |sintoma|diagnost|remedio|medicament|febre|processo judicial|advogad|juridic|urgenc/ },
  { intent: 'lgpd', pattern: /lgpd|meus dados|apagar (meus|os) dados|excluir (meus|os) dados|dados pessoais|privacidade/ },
  { intent: 'cancelar', pattern: /cancel|remarc|desmarc|alterar (o )?horario/ },
  { intent: 'convenio', pattern: /convenio|plano de saude|reembolso|nota fiscal/ },
  { intent: 'pagamento', pattern: /pagamento|pagar|pix|cartao|parcel|boleto|dinheiro/ },
  { intent: 'valores', pattern: /valor|preco|quanto|custa|mensalidade|tabela/ },
  { intent: 'lead', pattern: /proposta|orcamento|contratar|interesse|quero (um|uma|ter)|conhecer/ },
  { intent: 'agendar', pattern: /agend|marcar|horario|vaga|disponib|reuniao|visita/ },
  { intent: 'servicos', pattern: /servico|o que (voces|vcs) fazem|especialidade|oferec|atend/ },
  { intent: 'humano', pattern: /humano|atendente|pessoa|falar com|gerente|reclama/ },
  { intent: 'oi', pattern: /(^| )(oi|ola|bom dia|boa tarde|boa noite|e ai)( |$)/ },
]
