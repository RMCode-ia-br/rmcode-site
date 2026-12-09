import {
  Bell,
  CalendarClock,
  Clock,
  CreditCard,
  Headset,
  List,
  Lock,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Tag,
  User,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import type { IconName } from '@/lib/demo-agent-data'

export const ICONS: Record<IconName, LucideIcon> = {
  calendar: CalendarClock,
  tag: Tag,
  wallet: Wallet,
  'qr-code': QrCode,
  'credit-card': CreditCard,
  shield: ShieldCheck,
  user: User,
  bell: Bell,
  refresh: RefreshCw,
  clock: Clock,
  list: List,
  lock: Lock,
  headset: Headset,
}
