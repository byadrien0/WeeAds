import {
  LayoutDashboard,
  Gamepad2,
  Store,
  Wallet,
  TrendingUp,
  BarChart3,
  Users,
  Code2,
  Settings,
  Plug,
  Megaphone,
  CreditCard,
} from 'lucide-react'
import type { NavSection } from '@/components/dashboard/MobileNav'

/** Sections de navigation partagées entre la sidebar desktop et le drawer mobile. */

export const publisherSections: NavSection[] = [
  {
    label: 'Pilotage',
    items: [
      { href: '/dashboard', label: "Vue d'ensemble", icon: LayoutDashboard, exact: true },
      { href: '/dashboard/rapports', label: 'Rapports', icon: BarChart3 },
    ],
  },
  {
    label: 'Monétisation',
    items: [
      { href: '/dashboard/placements', label: 'Mes placements', icon: Gamepad2 },
      { href: '/dashboard/marketplace', label: 'Marketplace', icon: Store },
      { href: '/dashboard/boost', label: 'Boost', icon: TrendingUp },
      { href: '/dashboard/portefeuille', label: 'Portefeuille', icon: Wallet },
    ],
  },
  {
    label: 'Croissance',
    items: [
      { href: '/dashboard/affiliation', label: 'Affiliation', icon: Users },
      { href: '/plateformes', label: 'Intégrations', icon: Plug },
      { href: '/dashboard/developpeurs', label: 'Développeurs', icon: Code2 },
    ],
  },
  {
    label: 'Compte',
    items: [{ href: '/dashboard/parametres', label: 'Paramètres', icon: Settings }],
  },
]

export const advertiserSections: NavSection[] = [
  {
    label: 'Pilotage',
    items: [
      { href: '/advertiser', label: "Vue d'ensemble", icon: LayoutDashboard, exact: true },
      { href: '/advertiser/rapports', label: 'Rapports', icon: BarChart3 },
    ],
  },
  {
    label: 'Diffusion',
    items: [
      { href: '/advertiser/campagnes', label: 'Mes campagnes', icon: Megaphone },
      { href: '/plateformes', label: 'Plateformes', icon: Plug },
    ],
  },
  {
    label: 'Compte',
    items: [
      { href: '/advertiser/facturation', label: 'Facturation & crédit', icon: CreditCard },
      { href: '/dashboard/parametres', label: 'Paramètres', icon: Settings },
    ],
  },
]
