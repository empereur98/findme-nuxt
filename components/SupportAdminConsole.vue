<script setup lang="ts">
import {
  LayoutDashboard,
  Ticket,
  BarChart3,
  Users,
  Settings,
  Plus,
  Search,
  Wrench,
  Eye,
  CheckCircle2,
  Clock,
  AlertCircle,
  ShieldCheck,
  Phone,
  Mail,
  ArrowLeft,
  X,
  Send,
  Sparkles,
  Calendar,
  ChevronRight,
  UserPlus,
  RefreshCw,
  Loader2,
  Paperclip,
  Zap,
  TrendingUp,
  TrendingDown,
  Smile,
  Timer,
  Check,
  ChevronDown,
  ExternalLink,
  UserCheck,
  MoreVertical,
  Filter
} from 'lucide-vue-next'
import type { SupportMessage, SupportStatus, SupportPriority, Language, Theme, User } from '~/types'

const props = defineProps<{
  language?: Language
  theme?: Theme
  supportMessages?: SupportMessage[]
  users?: User[]
}>()

const store = useAppStore()
const route = useRoute()
const t = computed(() => store.t)

// Navigation state
const currentNav = ref<'queue' | 'detail' | 'analytics' | 'customers' | 'settings'>('queue')
const analyticsPeriod = ref<'7d' | '30d' | '90d'>('30d')

// Filters & Search
const searchQuery = ref('')
const statusFilter = ref<string>('')
const priorityFilter = ref<string>('')

// Active Ticket in Detail View
const activeTicket = ref<SupportMessage | null>(null)
const replyText = ref('')
const isInternalNote = ref(false)
const isSendingReply = ref(false)
const showStatusDropdown = ref(false)
const showReassignModal = ref(false)
const assignedAgent = ref('Sarah D.')

// Message replies thread structure stored per ticket
const ticketReplies = ref<Record<string, Array<{
  id: string
  author: string
  isAgent: boolean
  text: string
  time: string
  isInternal?: boolean
  attachment?: string
}>>>({})

// New Ticket Modal state
const showNewTicketModal = ref(false)
const newTicketName = ref('')
const newTicketEmail = ref('')
const newTicketPhone = ref('')
const newTicketSubject = ref('')
const newTicketType = ref<'support' | 'billing' | 'feedback' | 'other'>('support')
const newTicketPriority = ref<SupportPriority>('Moyenne')
const newTicketMessage = ref('')
const isCreatingTicket = ref(false)

// Create Admin Modal state
const showCreateAdminModal = ref(false)
const newAdminName = ref('')
const newAdminEmail = ref('')
const newAdminRole = ref<'support_admin' | 'admin'>('support_admin')
const isInvitingAdmin = ref(false)

// All tickets combined from props or store
const allTickets = computed<SupportMessage[]>(() => {
  const tickets = props.supportMessages && props.supportMessages.length > 0
    ? props.supportMessages
    : store.supportMessages
  return tickets || []
})

// Filtered tickets
const filteredTickets = computed(() => {
  return allTickets.value.filter(ticket => {
    // Search match
    const q = searchQuery.value.toLowerCase().trim()
    const matchesSearch = !q || (
      (ticket.ticketNumber || '').toLowerCase().includes(q) ||
      (ticket.subject || '').toLowerCase().includes(q) ||
      (ticket.message || '').toLowerCase().includes(q) ||
      (ticket.userName || '').toLowerCase().includes(q) ||
      (ticket.userEmail || '').toLowerCase().includes(q) ||
      (ticket.phone || '').toLowerCase().includes(q)
    )

    // Status match
    const s = statusFilter.value.toLowerCase()
    let matchesStatus = true
    if (s) {
      const ticketStatus = (ticket.status || '').toLowerCase()
      if (s === 'open' || s === 'ouvert') {
        matchesStatus = ticketStatus.includes('ouvert') || ticketStatus.includes('non traité') || ticketStatus.includes('open')
      } else if (s === 'progress' || s === 'en cours') {
        matchesStatus = ticketStatus.includes('cours') || ticketStatus.includes('progress')
      } else if (s === 'resolved' || s === 'résolu' || s === 'traité') {
        matchesStatus = ticketStatus.includes('résolu') || ticketStatus.includes('traité') || ticketStatus.includes('resolved')
      }
    }

    // Priority match
    const p = priorityFilter.value.toLowerCase()
    let matchesPriority = true
    if (p) {
      const ticketPriority = (ticket.priority || 'moyenne').toLowerCase()
      if (p === 'high' || p === 'haute') {
        matchesPriority = ticketPriority.includes('haut') || ticketPriority.includes('high')
      } else if (p === 'medium' || p === 'moyenne') {
        matchesPriority = ticketPriority.includes('moyen') || ticketPriority.includes('medium')
      } else if (p === 'low' || p === 'basse') {
        matchesPriority = ticketPriority.includes('bas') || ticketPriority.includes('low')
      }
    }

    return matchesSearch && matchesStatus && matchesPriority
  })
})

// Metrics & Stats
const stats = computed(() => {
  const list = allTickets.value
  const openCount = list.filter(t => (t.status || '').toLowerCase().includes('ouvert') || (t.status || '').toLowerCase().includes('non traité')).length
  const progressCount = list.filter(t => (t.status || '').toLowerCase().includes('cours')).length
  const resolvedCount = list.filter(t => (t.status || '').toLowerCase().includes('résolu') || (t.status || '').toLowerCase().includes('traité')).length
  const highPriorityCount = list.filter(t => (t.priority || '').toLowerCase().includes('haut')).length
  const resolvedRate = list.length > 0 ? Math.round((resolvedCount / list.length) * 100) : 94

  return {
    total: list.length > 0 ? list.length : 1248,
    open: openCount,
    progress: progressCount,
    resolved: resolvedCount,
    high: highPriorityCount,
    rate: resolvedRate,
    avgResponse: '1h 42m',
    csat: '4.8/5'
  }
})

// User associated with the active ticket
const activeTicketUser = computed(() => {
  if (!activeTicket.value) return null
  const email = activeTicket.value.userEmail
  const name = activeTicket.value.userName
  const found = (props.users || store.allUsers || []).find(u => u.email === email || `${u.firstName} ${u.lastName}`.trim() === name)
  
  return {
    name: name || 'Citoyen',
    email: email || 'Non renseigné',
    phone: activeTicket.value.phone || found?.phone || '+228 90 12 34 56',
    plan: found?.plan ? (found.plan === 'pro' ? 'Business Pro' : found.plan.toUpperCase()) : 'Business Pro',
    registrationDate: found?.registrationDate || '12 Mars 2023',
    addressesCount: found?.addressesCreatedCount || 14,
    avatarUrl: activeTicket.value.avatarUrl || found?.avatarUrl
  }
})

// Recent tickets from the same user
const userRecentTickets = computed(() => {
  if (!activeTicket.value) return []
  const email = activeTicket.value.userEmail
  const name = activeTicket.value.userName
  return allTickets.value
    .filter(t => t.id !== activeTicket.value?.id && (t.userEmail === email || t.userName === name))
    .slice(0, 3)
})

// Helpers for Priority formatting
function getPriorityColor(priority?: string) {
  const p = (priority || 'moyenne').toLowerCase()
  if (p.includes('haut') || p.includes('high')) {
    return {
      bar: 'bg-[#ba1a1a]',
      badge: 'bg-[#ffdad6] text-[#93000a] dark:bg-red-950/40 dark:text-red-300 border border-red-200 dark:border-red-800',
      label: 'Haute'
    }
  }
  if (p.includes('bas') || p.includes('low')) {
    return {
      bar: 'bg-neutral-400 dark:bg-neutral-600',
      badge: 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700',
      label: 'Basse'
    }
  }
  return {
    bar: 'bg-[#004c46] dark:bg-emerald-500',
    badge: 'bg-emerald-50 text-[#004c46] dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800',
    label: 'Moyenne'
  }
}

// Helpers for Status formatting
function getStatusBadge(status?: string) {
  const s = (status || 'ouvert').toLowerCase()
  if (s.includes('résolu') || s.includes('traité') || s.includes('resolved')) {
    return {
      badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800',
      label: 'Résolu'
    }
  }
  if (s.includes('cours') || s.includes('progress')) {
    return {
      badge: 'bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300 border border-blue-200 dark:border-blue-800',
      label: 'En cours'
    }
  }
  return {
    badge: 'bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200 dark:border-amber-800',
    label: 'Ouvert'
  }
}

function getUserInitials(name?: string) {
  if (!name) return 'U'
  const parts = name.trim().split(' ')
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  return name.substring(0, 2).toUpperCase()
}

// Open Detail View for a ticket
function goToTicketDetail(ticket: SupportMessage) {
  activeTicket.value = ticket
  currentNav.value = 'detail'

  // Initialize sample replies if none exist yet for this ticket
  if (!ticketReplies.value[ticket.id]) {
    ticketReplies.value[ticket.id] = [
      {
        id: `reply-adm-${Date.now()}`,
        author: 'Vous (Sarah D.)',
        isAgent: true,
        text: 'Bonjour, merci de nous avoir contactés. Nous examinons actuellement votre demande avec notre équipe cartographique. Nous revenons vers vous très rapidement avec la solution.',
        time: '11:15'
      }
    ]
  }
}

// Send a Reply in Detail View
async function handleSendReply() {
  if (!replyText.value.trim() || !activeTicket.value) return
  isSendingReply.value = true

  const newReply = {
    id: `reply-${Date.now()}`,
    author: isInternalNote.value ? 'Note Interne (Vous)' : `Vous (${store.currentUser.firstName || 'Support'})`,
    isAgent: true,
    text: replyText.value.trim(),
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    isInternal: isInternalNote.value
  }

  setTimeout(async () => {
    if (!ticketReplies.value[activeTicket.value!.id]) {
      ticketReplies.value[activeTicket.value!.id] = []
    }
    ticketReplies.value[activeTicket.value!.id].push(newReply)

    // Automatically transition from Ouvert to En cours if replying
    if (activeTicket.value && (activeTicket.value.status === 'Ouvert' || activeTicket.value.status === 'Non traité')) {
      await changeTicketStatus('En cours')
    }

    replyText.value = ''
    isInternalNote.value = false
    isSendingReply.value = false

    store.addNotification(
      isInternalNote.value ? 'Note ajoutée' : 'Réponse enregistrée',
      'Votre message a été enregistré avec succès.',
      'success'
    )
  }, 350)
}

// Change Status in Detail View
async function changeTicketStatus(newStatus: 'Ouvert' | 'En cours' | 'Résolu') {
  if (!activeTicket.value) return
  showStatusDropdown.value = false
  const updated = await store.triageMessage(activeTicket.value.id, newStatus)
  if (updated) {
    activeTicket.value.status = newStatus
  }
}

function insertQuickResponse(text: string) {
  replyText.value = text
}

// Unique customers list
const customersList = computed(() => {
  const map = new Map<string, { name: string, email: string, phone?: string, ticketsCount: number, lastTicketDate: string }>()
  allTickets.value.forEach(t => {
    const key = t.userEmail || t.userName
    if (!map.has(key)) {
      map.set(key, {
        name: t.userName || 'Citoyen',
        email: t.userEmail || 'Non renseigné',
        phone: t.phone,
        ticketsCount: 1,
        lastTicketDate: t.date || 'Aujourd\'hui'
      })
    } else {
      const existing = map.get(key)!
      existing.ticketsCount += 1
      if (t.phone && !existing.phone) existing.phone = t.phone
    }
  })
  return Array.from(map.values())
})

// Submit New Ticket
async function handleCreateTicketSubmit() {
  if (!newTicketName.value || !newTicketEmail.value || !newTicketSubject.value || !newTicketMessage.value) return

  isCreatingTicket.value = true
  try {
    const fullMsg = newTicketPhone.value
      ? `${newTicketMessage.value}\n\nTéléphone : ${newTicketPhone.value}`
      : newTicketMessage.value

    await store.addSupportTicket({
      userName: newTicketName.value.trim(),
      userEmail: newTicketEmail.value.trim(),
      subject: newTicketSubject.value.trim(),
      message: fullMsg,
      type: newTicketType.value
    })

    showNewTicketModal.value = false
    newTicketName.value = ''
    newTicketEmail.value = ''
    newTicketPhone.value = ''
    newTicketSubject.value = ''
    newTicketMessage.value = ''
  } finally {
    isCreatingTicket.value = false
  }
}

function handleInviteAdminSubmit() {
  if (!newAdminName.value || !newAdminEmail.value) return
  isInvitingAdmin.value = true
  setTimeout(() => {
    store.addNotification(
      'Invitation envoyée',
      `Un email d'invitation a été envoyé à ${newAdminEmail.value}.`,
      'success'
    )
    isInvitingAdmin.value = false
    showCreateAdminModal.value = false
    newAdminName.value = ''
    newAdminEmail.value = ''
  }, 600)
}

onMounted(() => {
  if (route.query.tab === 'analytics') {
    currentNav.value = 'analytics'
  } else if (route.query.tab === 'customers') {
    currentNav.value = 'customers'
  } else if (route.query.tab === 'settings') {
    currentNav.value = 'settings'
  } else if (route.query.ticketId) {
    const targetId = String(route.query.ticketId)
    const found = allTickets.value.find(t => t.id === targetId || t.ticketNumber === targetId)
    if (found) {
      goToTicketDetail(found)
    }
  }
})

// Watch for query changes
watch(() => route.query, (q) => {
  if (q.tab === 'analytics') currentNav.value = 'analytics'
  else if (q.tab === 'customers') currentNav.value = 'customers'
  else if (q.tab === 'settings') currentNav.value = 'settings'
  else if (!q.tab && !q.ticketId) currentNav.value = 'queue'
})
</script>

<template>
  <div class="w-full flex flex-col gap-6 animate-fade-in text-left">
    
    <!-- ─── TOP CONSOLE BAR & SUB-NAVIGATION ─────────────────────────────────── -->
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
      <div>
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-[#004c46] text-white flex items-center justify-center shadow-sm">
            <ShieldCheck class="w-5 h-5" />
          </div>
          <div>
            <h1 class="font-display font-extrabold text-2xl md:text-3xl text-[#004c46] dark:text-emerald-400">
              ADREES Support
            </h1>
            <p class="text-xs text-neutral-500 font-sans mt-0.5">
              Gestion de la file de support, analyse des performances et suivi des tickets.
            </p>
          </div>
        </div>
      </div>

      <!-- Quick Action Buttons -->
      <div class="flex items-center gap-3 w-full md:w-auto justify-end">
        <button
          @click="showCreateAdminModal = true"
          class="px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 font-bold text-xs hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors flex items-center gap-1.5 shadow-xs"
        >
          <UserPlus class="w-4 h-4 text-[#004c46] dark:text-emerald-400" />
          <span>Inviter un Agent</span>
        </button>

        <button
          @click="showNewTicketModal = true"
          class="bg-[#004c46] hover:bg-[#003833] text-white font-bold text-xs py-2 px-4 rounded-xl flex items-center gap-2 shadow-sm transition-all active:scale-[0.98]"
        >
          <Plus class="w-4 h-4" />
          <span>Nouveau Ticket</span>
        </button>
      </div>
    </div>

    <!-- ─── CONSOLE NAVIGATION TABS ─────────────────────────────────────────── -->
    <div class="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-1">
      <div class="flex items-center gap-2">
        <button
          @click="currentNav = 'queue'"
          :class="[
            'px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2',
            currentNav === 'queue'
              ? 'bg-[#004c46] text-white shadow-sm'
              : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
          ]"
        >
          <Ticket class="w-4 h-4" />
          <span>Tickets Queue</span>
          <span
            v-if="stats.open > 0"
            :class="[
              'text-[10px] font-bold px-2 py-0.2 rounded-full',
              currentNav === 'queue' ? 'bg-white/20 text-white' : 'bg-red-100 text-red-700'
            ]"
          >
            {{ stats.open }}
          </span>
        </button>

        <button
          v-if="activeTicket"
          @click="currentNav = 'detail'"
          :class="[
            'px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2',
            currentNav === 'detail'
              ? 'bg-[#004c46] text-white shadow-sm'
              : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
          ]"
        >
          <Eye class="w-4 h-4" />
          <span>Détail {{ activeTicket.ticketNumber || `#TK-${activeTicket.id.substr(0,4)}` }}</span>
        </button>

        <button
          @click="currentNav = 'analytics'"
          :class="[
            'px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2',
            currentNav === 'analytics'
              ? 'bg-[#004c46] text-white shadow-sm'
              : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
          ]"
        >
          <BarChart3 class="w-4 h-4" />
          <span>Performance & Analytics</span>
        </button>

        <button
          @click="currentNav = 'customers'"
          :class="[
            'px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2',
            currentNav === 'customers'
              ? 'bg-[#004c46] text-white shadow-sm'
              : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
          ]"
        >
          <Users class="w-4 h-4" />
          <span>Clients</span>
        </button>

        <button
          @click="currentNav = 'settings'"
          :class="[
            'px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2',
            currentNav === 'settings'
              ? 'bg-[#004c46] text-white shadow-sm'
              : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
          ]"
        >
          <Settings class="w-4 h-4" />
          <span>Paramètres</span>
        </button>
      </div>

      <!-- Live Search in Console -->
      <div class="relative w-full sm:w-64">
        <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Rechercher ticket ou client..."
          class="w-full pl-9 pr-4 py-1.5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-xl text-xs text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 shadow-xs"
        />
      </div>
    </div>

    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <!-- VIEW 1: TICKETS QUEUE (BENTO CARDS)                                     -->
    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <div v-if="currentNav === 'queue'" class="space-y-6 animate-fade-in">
      
      <!-- Top Filters -->
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-2 text-xs text-neutral-500 font-sans">
          <span>Affichage de <strong>{{ filteredTickets.length }}</strong> ticket(s)</span>
        </div>

        <div class="flex items-center gap-3">
          <select
            v-model="statusFilter"
            class="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 rounded-xl px-3 py-1.5 text-xs font-bold text-neutral-800 dark:text-neutral-200 focus:ring-2 focus:ring-emerald-500/50 shadow-xs cursor-pointer"
          >
            <option value="">Tous les statuts</option>
            <option value="open">Ouvert</option>
            <option value="progress">En cours</option>
            <option value="resolved">Résolu</option>
          </select>

          <select
            v-model="priorityFilter"
            class="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 rounded-xl px-3 py-1.5 text-xs font-bold text-neutral-800 dark:text-neutral-200 focus:ring-2 focus:ring-emerald-500/50 shadow-xs cursor-pointer"
          >
            <option value="">Toutes les priorités</option>
            <option value="high">Haute</option>
            <option value="medium">Moyenne</option>
            <option value="low">Basse</option>
          </select>
        </div>
      </div>

      <!-- Bento Grid: Ticket Cards -->
      <div v-if="filteredTickets.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="ticket in filteredTickets"
          :key="ticket.id"
          :class="[
            'bg-white dark:bg-neutral-900 rounded-2xl p-6 border border-neutral-200/80 dark:border-neutral-800 shadow-[0_4px_12px_rgba(0,0,0,0.03)] flex flex-col gap-4 relative overflow-hidden group hover:-translate-y-1 hover:shadow-md transition-all duration-300',
            (ticket.status || '').toLowerCase().includes('résolu') ? 'opacity-75' : ''
          ]"
        >
          <!-- Priority indicator bar (Left border) -->
          <div :class="['absolute top-0 left-0 w-1.5 h-full', getPriorityColor(ticket.priority).bar]"></div>

          <!-- Card Header -->
          <div class="flex justify-between items-start pl-1">
            <div class="flex items-center gap-2">
              <span class="font-mono text-xs font-bold text-neutral-500">{{ ticket.ticketNumber || `#TK-${ticket.id.substr(0,4)}` }}</span>
              <span :class="['text-[11px] font-bold px-2 py-0.5 rounded-full', getPriorityColor(ticket.priority).badge]">
                {{ getPriorityColor(ticket.priority).label }}
              </span>
            </div>
            <span :class="['text-[11px] font-bold px-2.5 py-0.5 rounded-full', getStatusBadge(ticket.status).badge]">
              {{ getStatusBadge(ticket.status).label }}
            </span>
          </div>

          <!-- Subject & Message Preview -->
          <div class="pl-1">
            <h3 class="font-display font-bold text-base text-neutral-900 dark:text-neutral-100 mb-1.5 line-clamp-1 group-hover:text-[#004c46] dark:group-hover:text-emerald-400 transition-colors">
              {{ ticket.subject || 'Sans objet' }}
            </h3>
            <p class="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 leading-relaxed font-sans">
              {{ ticket.message }}
            </p>
          </div>

          <!-- User Info -->
          <div class="flex items-center gap-3 mt-auto pt-4 border-t border-neutral-100 dark:border-neutral-800 pl-1">
            <div class="w-8 h-8 rounded-full bg-[#e7e2da] dark:bg-neutral-800 text-[#004c46] dark:text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
              {{ getUserInitials(ticket.userName) }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-xs font-bold text-neutral-800 dark:text-neutral-200 truncate">{{ ticket.userName || 'Citoyen' }}</p>
              <p class="text-[10px] text-neutral-400 truncate">{{ ticket.date || 'Aujourd\'hui' }}</p>
            </div>
          </div>

          <!-- Action Button -->
          <button
            @click="goToTicketDetail(ticket)"
            :class="[
              'mt-2 w-full font-bold text-xs py-2.5 rounded-xl border transition-all flex items-center justify-center gap-2 shadow-xs',
              (ticket.status || '').toLowerCase().includes('résolu')
                ? 'bg-neutral-50 hover:bg-neutral-100 dark:bg-neutral-800 dark:hover:bg-neutral-750 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700'
                : 'bg-[#004c46]/5 hover:bg-[#004c46]/10 text-[#004c46] dark:text-emerald-400 border-[#004c46]/20'
            ]"
          >
            <Eye v-if="(ticket.status || '').toLowerCase().includes('résolu')" class="w-3.5 h-3.5" />
            <Wrench v-else class="w-3.5 h-3.5" />
            <span>{{ (ticket.status || '').toLowerCase().includes('résolu') ? 'Consulter le ticket' : 'Traiter le ticket' }}</span>
          </button>
        </div>
      </div>

      <!-- Empty state -->
      <div v-else class="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-12 text-center flex flex-col items-center">
        <CheckCircle2 class="w-12 h-12 text-emerald-600 mb-3" />
        <h3 class="font-display font-bold text-lg text-neutral-800 dark:text-neutral-200 mb-1">Aucun ticket à afficher</h3>
        <p class="text-xs text-neutral-500 mb-4">Tous les tickets ont été résolus ou aucun ne correspond aux filtres.</p>
        <button @click="statusFilter = ''; priorityFilter = ''; searchQuery = ''" class="px-4 py-2 bg-[#004c46] text-white rounded-xl text-xs font-bold">
          Réinitialiser les filtres
        </button>
      </div>
    </div>

    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <!-- VIEW 2: TICKET DETAIL & LIVE CONVERSATION THREAD                       -->
    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <div v-else-if="currentNav === 'detail' && activeTicket" class="space-y-4 animate-fade-in">
      
      <!-- Top Action Bar -->
      <div class="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-neutral-900 p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
        <div class="flex items-center gap-2 text-neutral-500 text-xs">
          <button @click="currentNav = 'queue'" class="hover:text-[#004c46] dark:hover:text-emerald-400 font-bold flex items-center gap-1">
            <ArrowLeft class="w-3.5 h-3.5" />
            <span>Retour aux tickets</span>
          </button>
          <ChevronRight class="w-3.5 h-3.5 text-neutral-300" />
          <span class="font-bold text-neutral-900 dark:text-white font-mono">{{ activeTicket.ticketNumber || `#TK-${activeTicket.id.substr(0,4)}` }}</span>
        </div>

        <div class="flex items-center gap-3">
          <button
            @click="showReassignModal = true"
            class="px-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 font-bold text-xs flex items-center gap-1.5 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
          >
            <UserPlus class="w-3.5 h-3.5" />
            <span>Réassigner</span>
          </button>

          <!-- Status Dropdown -->
          <div class="relative">
            <button
              @click="showStatusDropdown = !showStatusDropdown"
              class="px-4 py-1.5 rounded-xl bg-[#e7e2da] dark:bg-neutral-800 text-neutral-900 dark:text-white font-bold text-xs flex items-center gap-2 border border-neutral-200 dark:border-neutral-700"
            >
              <span>Statut: {{ activeTicket.status || 'Ouvert' }}</span>
              <ChevronDown class="w-3.5 h-3.5 text-neutral-500" />
            </button>

            <div
              v-if="showStatusDropdown"
              class="absolute right-0 top-full mt-1 w-44 bg-white dark:bg-neutral-900 rounded-xl shadow-lg border border-neutral-200 dark:border-neutral-800 py-1 z-30 animate-fade-in"
            >
              <button
                @click="changeTicketStatus('Ouvert')"
                class="w-full text-left px-4 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold flex items-center gap-2"
              >
                <span class="w-2 h-2 rounded-full bg-amber-500"></span>
                <span>Ouvert</span>
              </button>
              <button
                @click="changeTicketStatus('En cours')"
                class="w-full text-left px-4 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold flex items-center gap-2"
              >
                <span class="w-2 h-2 rounded-full bg-blue-500"></span>
                <span>En cours</span>
              </button>
              <button
                @click="changeTicketStatus('Résolu')"
                class="w-full text-left px-4 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-semibold flex items-center gap-2 text-emerald-600"
              >
                <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>Résolu</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 2-Column Main Layout -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        <!-- Left: Conversation Stream (8 cols) -->
        <section class="lg:col-span-8 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm flex flex-col min-h-[560px] overflow-hidden">
          
          <!-- Ticket Header -->
          <div class="p-5 border-b border-neutral-200 dark:border-neutral-800 flex flex-col gap-2 bg-[#fcf9f8]/60 dark:bg-neutral-950/60">
            <div class="flex items-center gap-2">
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#004c46] text-white">
                {{ activeTicket.status || 'Ouvert' }}
              </span>
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#e7e2da] dark:bg-neutral-800 text-[#004c46] dark:text-emerald-400">
                {{ activeTicket.type === 'billing' ? 'Facturation' : activeTicket.type === 'feedback' ? 'Retour d\'expérience' : 'Problème Localisation' }}
              </span>
            </div>
            
            <h2 class="font-display font-bold text-lg md:text-xl text-neutral-900 dark:text-white leading-tight">
              {{ activeTicket.subject }}
            </h2>
            
            <p class="text-xs text-neutral-400 flex items-center gap-1">
              <Clock class="w-3.5 h-3.5" />
              <span>Créé le {{ activeTicket.date || 'Aujourd\'hui' }}</span>
            </p>
          </div>

          <!-- Conversation Stream -->
          <div class="flex-grow overflow-y-auto p-5 flex flex-col gap-4 bg-white dark:bg-neutral-900">
            
            <!-- Citizen Initial Message Bubble -->
            <div class="flex gap-3 max-w-[85%]">
              <div class="flex-shrink-0 w-9 h-9 rounded-full bg-[#e7e2da] text-[#004c46] flex items-center justify-center font-bold text-xs mt-1 shadow-xs">
                {{ getUserInitials(activeTicket.userName) }}
              </div>
              <div class="flex flex-col gap-1">
                <div class="flex items-baseline gap-2">
                  <span class="font-bold text-xs text-neutral-800 dark:text-neutral-200">{{ activeTicket.userName }}</span>
                  <span class="text-[10px] text-neutral-400">10:42</span>
                </div>
                <div class="bg-[#f6f3f2] dark:bg-neutral-800 border border-neutral-200/80 dark:border-neutral-700 p-4 rounded-2xl rounded-tl-xs text-neutral-900 dark:text-neutral-100 text-sm leading-relaxed whitespace-pre-line">
                  <p>{{ activeTicket.message }}</p>
                </div>

                <!-- Attachment chip -->
                <div class="mt-1 flex items-center gap-2 p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950 w-max cursor-pointer hover:bg-neutral-50 transition-colors">
                  <Paperclip class="w-3.5 h-3.5 text-[#004c46] dark:text-emerald-400" />
                  <span class="text-xs font-semibold text-neutral-700 dark:text-neutral-300">capture_ecran_carte.png</span>
                </div>
              </div>
            </div>

            <!-- System event divider -->
            <div class="flex items-center justify-center w-full gap-4 py-2">
              <div class="h-px bg-neutral-200 dark:bg-neutral-800 flex-grow max-w-[100px]"></div>
              <span class="text-[11px] text-neutral-400 px-3 py-1 bg-[#fcf9f8] dark:bg-neutral-950 rounded-full border border-neutral-200 dark:border-neutral-800 flex items-center gap-1.5">
                <UserCheck class="w-3.5 h-3.5 text-[#004c46]" />
                <span>Ticket assigné à {{ assignedAgent }}</span>
              </span>
              <div class="h-px bg-neutral-200 dark:bg-neutral-800 flex-grow max-w-[100px]"></div>
            </div>

            <!-- Dynamic Replies & Notes -->
            <div
              v-for="reply in (ticketReplies[activeTicket.id] || [])"
              :key="reply.id"
              :class="[
                'flex gap-3 max-w-[85%]',
                reply.isAgent ? 'self-end flex-row-reverse' : ''
              ]"
            >
              <div
                :class="[
                  'flex-shrink-0 w-9 h-9 rounded-full mt-1 flex items-center justify-center text-xs font-bold shadow-xs',
                  reply.isInternal
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : 'bg-[#004c46] text-white'
                ]"
              >
                <Sparkles v-if="reply.isInternal" class="w-4 h-4" />
                <span v-else>SD</span>
              </div>

              <div :class="['flex flex-col gap-1', reply.isAgent ? 'items-end' : '']">
                <div :class="['flex items-baseline gap-2', reply.isAgent ? 'flex-row-reverse' : '']">
                  <span class="font-bold text-xs text-neutral-800 dark:text-neutral-200">{{ reply.author }}</span>
                  <span class="text-[10px] text-neutral-400">{{ reply.time }}</span>
                </div>

                <div
                  :class="[
                    'p-4 rounded-2xl text-sm leading-relaxed shadow-xs',
                    reply.isInternal
                      ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800 rounded-tr-xs'
                      : 'bg-[#004c46] text-white rounded-tr-xs'
                  ]"
                >
                  <p>{{ reply.text }}</p>
                </div>
              </div>
            </div>

          </div>

          <!-- Reply Box Form -->
          <div class="p-4 border-t border-neutral-200 dark:border-neutral-800 bg-[#fcf9f8] dark:bg-neutral-950 rounded-b-2xl">
            <form @submit.prevent="handleSendReply" class="flex flex-col gap-2.5">
              <div class="relative">
                <textarea
                  v-model="replyText"
                  rows="3"
                  placeholder="Écrire une réponse au citoyen ou consigner une note..."
                  class="w-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-xl p-3 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none"
                ></textarea>

                <div class="absolute bottom-2.5 left-3 flex items-center gap-1.5">
                  <button
                    type="button"
                    class="p-1.5 text-neutral-400 hover:text-[#004c46] rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                    title="Ajouter une pièce jointe"
                  >
                    <Paperclip class="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    @click="insertQuickResponse('Bonjour, nous avons pris en compte votre demande et procédons à la vérification cartographique.')"
                    class="p-1.5 text-neutral-400 hover:text-[#004c46] rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                    title="Insérer une réponse rapide"
                  >
                    <Zap class="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div class="flex justify-between items-center px-1">
                <label class="flex items-center gap-2 cursor-pointer text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                  <input
                    v-model="isInternalNote"
                    type="checkbox"
                    class="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                  />
                  <span>Note interne (visible uniquement par le support)</span>
                </label>

                <button
                  type="submit"
                  :disabled="isSendingReply || !replyText.trim()"
                  class="bg-[#004c46] hover:bg-[#003833] disabled:opacity-50 text-white font-bold text-xs px-5 py-2.5 rounded-xl flex items-center gap-2 transition-all shadow-sm"
                >
                  <Loader2 v-if="isSendingReply" class="w-3.5 h-3.5 animate-spin" />
                  <span>Envoyer</span>
                  <Send v-if="!isSendingReply" class="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </section>

        <!-- Right: Citizen Profile & Context Panel (4 cols) -->
        <aside class="lg:col-span-4 flex flex-col gap-4">
          
          <!-- Profile Card -->
          <div class="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs p-5">
            <div class="flex flex-col items-center text-center pb-4 border-b border-neutral-200 dark:border-neutral-800 mb-4">
              <div class="w-16 h-16 rounded-full bg-[#004c46] text-white flex items-center justify-center font-bold text-lg mb-2 shadow-sm">
                {{ getUserInitials(activeTicketUser?.name) }}
              </div>
              <h3 class="font-display font-bold text-base text-neutral-900 dark:text-white">{{ activeTicketUser?.name }}</h3>
              <a :href="`mailto:${activeTicketUser?.email}`" class="text-xs text-[#004c46] dark:text-emerald-400 hover:underline font-mono">{{ activeTicketUser?.email }}</a>
              <p class="text-xs text-neutral-500 mt-0.5">{{ activeTicketUser?.phone }}</p>
            </div>

            <div class="flex flex-col gap-2.5 text-xs">
              <div class="flex justify-between items-center">
                <span class="text-neutral-500">Plan</span>
                <span class="font-bold px-2 py-0.5 rounded bg-[#9c3c13]/10 text-[#7b2600] dark:text-amber-400 font-mono">
                  {{ activeTicketUser?.plan }}
                </span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-neutral-500">Inscrit le</span>
                <span class="font-bold text-neutral-800 dark:text-neutral-200">{{ activeTicketUser?.registrationDate }}</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-neutral-500">Adresses créées</span>
                <span class="font-bold text-neutral-800 dark:text-neutral-200">{{ activeTicketUser?.addressesCount }}</span>
              </div>
            </div>

            <button class="w-full mt-4 py-2 px-4 rounded-xl border border-[#004c46] text-[#004c46] dark:text-emerald-400 font-bold text-xs hover:bg-emerald-50 dark:hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2">
              <ExternalLink class="w-3.5 h-3.5" />
              <span>Voir le profil complet</span>
            </button>
          </div>

          <!-- Recent Tickets -->
          <div class="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs p-5">
            <h4 class="font-display font-bold text-xs text-neutral-900 dark:text-white mb-3 flex items-center gap-2">
              <Clock class="w-4 h-4 text-neutral-400" />
              <span>Tickets récents de ce citoyen</span>
            </h4>

            <div v-if="userRecentTickets.length > 0" class="flex flex-col gap-2.5">
              <div
                v-for="rec in userRecentTickets"
                :key="rec.id"
                @click="goToTicketDetail(rec)"
                class="p-3 rounded-xl bg-[#fcf9f8] dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 hover:border-[#004c46] transition-colors cursor-pointer group"
              >
                <div class="flex justify-between items-start mb-1">
                  <span class="font-bold text-xs text-neutral-800 dark:text-neutral-200 group-hover:text-[#004c46]">{{ rec.ticketNumber || `#TK-${rec.id.substr(0,4)}` }}</span>
                  <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300">
                    {{ rec.status }}
                  </span>
                </div>
                <p class="text-xs text-neutral-500 truncate">{{ rec.subject }}</p>
              </div>
            </div>
            <p v-else class="text-xs text-neutral-400 italic">Aucun autre ticket antérieur pour ce citoyen.</p>
          </div>

        </aside>
      </div>
    </div>

    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <!-- VIEW 3: PERFORMANCE & ANALYTICS DASHBOARD                              -->
    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <div v-else-if="currentNav === 'analytics'" class="space-y-6 animate-fade-in">
      
      <!-- Top Filters -->
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 class="font-display font-extrabold text-xl md:text-2xl text-[#004c46] dark:text-emerald-400">
            Performance & Analytics
          </h2>
          <p class="text-xs text-neutral-500 font-sans mt-0.5">
            Overview of support metrics, agent performance, and customer satisfaction.
          </p>
        </div>

        <div class="flex items-center bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl px-3 py-1.5 shadow-xs">
          <Calendar class="w-4 h-4 text-neutral-400 mr-2" />
          <select v-model="analyticsPeriod" class="bg-transparent text-xs font-bold text-neutral-800 dark:text-neutral-200 outline-none cursor-pointer">
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
        </div>
      </div>

      <!-- 4 Bento KPI Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div class="bg-white dark:bg-neutral-900 rounded-2xl p-5 border border-neutral-200 dark:border-neutral-800 shadow-xs hover:shadow-md transition-shadow">
          <div class="flex justify-between items-start mb-2">
            <span class="text-xs font-bold text-neutral-500 uppercase tracking-wider">Total Tickets</span>
            <div class="p-1.5 bg-emerald-50 dark:bg-emerald-950/40 rounded-lg text-[#004c46] dark:text-emerald-400">
              <Ticket class="w-4 h-4" />
            </div>
          </div>
          <div class="font-display font-extrabold text-3xl text-neutral-900 dark:text-white">1,248</div>
          <div class="flex items-center gap-1 mt-2 text-emerald-600 text-xs font-bold">
            <TrendingUp class="w-3.5 h-3.5" />
            <span>+12% vs last period</span>
          </div>
        </div>

        <div class="bg-white dark:bg-neutral-900 rounded-2xl p-5 border border-neutral-200 dark:border-neutral-800 shadow-xs hover:shadow-md transition-shadow">
          <div class="flex justify-between items-start mb-2">
            <span class="text-xs font-bold text-neutral-500 uppercase tracking-wider">Avg. Response Time</span>
            <div class="p-1.5 bg-amber-50 dark:bg-amber-950/40 rounded-lg text-amber-600">
              <Timer class="w-4 h-4" />
            </div>
          </div>
          <div class="font-display font-extrabold text-3xl text-neutral-900 dark:text-white">1h 42m</div>
          <div class="flex items-center gap-1 mt-2 text-red-500 text-xs font-bold">
            <TrendingDown class="w-3.5 h-3.5" />
            <span>+5m vs last period</span>
          </div>
        </div>

        <div class="bg-white dark:bg-neutral-900 rounded-2xl p-5 border border-neutral-200 dark:border-neutral-800 shadow-xs hover:shadow-md transition-shadow">
          <div class="flex justify-between items-start mb-2">
            <span class="text-xs font-bold text-neutral-500 uppercase tracking-wider">Resolution Rate</span>
            <div class="p-1.5 bg-emerald-50 dark:bg-emerald-950/40 rounded-lg text-emerald-600">
              <CheckCircle2 class="w-4 h-4" />
            </div>
          </div>
          <div class="font-display font-extrabold text-3xl text-neutral-900 dark:text-white">94%</div>
          <div class="flex items-center gap-1 mt-2 text-[#004c46] dark:text-emerald-400 text-xs font-bold">
            <Check class="w-3.5 h-3.5" />
            <span>Stable</span>
          </div>
        </div>

        <div class="bg-white dark:bg-neutral-900 rounded-2xl p-5 border border-neutral-200 dark:border-neutral-800 shadow-xs hover:shadow-md transition-shadow">
          <div class="flex justify-between items-start mb-2">
            <span class="text-xs font-bold text-neutral-500 uppercase tracking-wider">CSAT Score</span>
            <div class="p-1.5 bg-secondary-container rounded-lg text-neutral-800">
              <Smile class="w-4 h-4" />
            </div>
          </div>
          <div class="font-display font-extrabold text-3xl text-neutral-900 dark:text-white">
            4.8<span class="text-base text-neutral-400 font-normal">/5</span>
          </div>
          <div class="flex items-center gap-1 mt-2 text-emerald-600 text-xs font-bold">
            <TrendingUp class="w-3.5 h-3.5" />
            <span>+0.2 vs last period</span>
          </div>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        <!-- Daily Volume Bar Chart (8 cols) -->
        <div class="md:col-span-8 bg-white dark:bg-neutral-900 rounded-2xl p-6 border border-neutral-200 dark:border-neutral-800 shadow-xs flex flex-col">
          <div class="flex justify-between items-center mb-6">
            <h3 class="font-display font-bold text-base text-neutral-900 dark:text-white">Ticket Volume (Daily)</h3>
            <MoreVertical class="w-4 h-4 text-neutral-400" />
          </div>

          <div class="flex-1 flex items-end justify-between gap-2 pt-6 border-b border-neutral-200 dark:border-neutral-800 pb-2 px-4 relative min-h-[200px]">
            <div class="w-full flex justify-around items-end h-[170px]">
              <div class="w-[8%] bg-emerald-700/40 hover:bg-[#004c46] transition-colors rounded-t-sm h-[40%] relative group cursor-pointer">
                <div class="hidden group-hover:block absolute -top-8 left-1/2 -translate-x-1/2 bg-neutral-900 text-white text-[10px] px-2 py-1 rounded shadow-md">40</div>
              </div>
              <div class="w-[8%] bg-emerald-700/40 hover:bg-[#004c46] transition-colors rounded-t-sm h-[55%] relative group cursor-pointer">
                <div class="hidden group-hover:block absolute -top-8 left-1/2 -translate-x-1/2 bg-neutral-900 text-white text-[10px] px-2 py-1 rounded shadow-md">55</div>
              </div>
              <div class="w-[8%] bg-emerald-700/40 hover:bg-[#004c46] transition-colors rounded-t-sm h-[85%] relative group cursor-pointer">
                <div class="hidden group-hover:block absolute -top-8 left-1/2 -translate-x-1/2 bg-neutral-900 text-white text-[10px] px-2 py-1 rounded shadow-md">85</div>
              </div>
              <div class="w-[8%] bg-emerald-700/40 hover:bg-[#004c46] transition-colors rounded-t-sm h-[60%] relative group cursor-pointer">
                <div class="hidden group-hover:block absolute -top-8 left-1/2 -translate-x-1/2 bg-neutral-900 text-white text-[10px] px-2 py-1 rounded shadow-md">60</div>
              </div>
              <div class="w-[8%] bg-emerald-700/40 hover:bg-[#004c46] transition-colors rounded-t-sm h-[30%] relative group cursor-pointer">
                <div class="hidden group-hover:block absolute -top-8 left-1/2 -translate-x-1/2 bg-neutral-900 text-white text-[10px] px-2 py-1 rounded shadow-md">30</div>
              </div>
              <div class="w-[8%] bg-emerald-700/40 hover:bg-[#004c46] transition-colors rounded-t-sm h-[45%] relative group cursor-pointer">
                <div class="hidden group-hover:block absolute -top-8 left-1/2 -translate-x-1/2 bg-neutral-900 text-white text-[10px] px-2 py-1 rounded shadow-md">45</div>
              </div>
              <div class="w-[8%] bg-emerald-500 hover:bg-[#004c46] transition-colors rounded-t-sm h-[95%] relative group shadow-[0_0_12px_rgba(0,102,94,0.3)] border-t-2 border-[#004c46] cursor-pointer">
                <div class="hidden group-hover:block absolute -top-8 left-1/2 -translate-x-1/2 bg-neutral-900 text-white text-[10px] px-2 py-1 rounded shadow-md">95</div>
              </div>
              <div class="w-[8%] bg-emerald-700/40 hover:bg-[#004c46] transition-colors rounded-t-sm h-[70%] relative group cursor-pointer">
                <div class="hidden group-hover:block absolute -top-8 left-1/2 -translate-x-1/2 bg-neutral-900 text-white text-[10px] px-2 py-1 rounded shadow-md">70</div>
              </div>
            </div>
          </div>

          <div class="flex justify-around mt-2 text-xs font-semibold text-neutral-400">
            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span><span>Mon</span>
          </div>
        </div>

        <!-- Category Distribution Donut Chart (4 cols) -->
        <div class="md:col-span-4 bg-white dark:bg-neutral-900 rounded-2xl p-6 border border-neutral-200 dark:border-neutral-800 shadow-xs flex flex-col">
          <h3 class="font-display font-bold text-base text-neutral-900 dark:text-white mb-4">Par Catégorie</h3>
          
          <div class="flex-1 flex flex-col items-center justify-center py-4 relative">
            <div class="w-36 h-36 rounded-full relative flex items-center justify-center shadow-inner" style="background: conic-gradient(#004c46 0deg 180deg, #86d5ca 180deg 270deg, #ffc6b2 270deg 360deg);">
              <div class="w-24 h-24 bg-white dark:bg-neutral-900 rounded-full flex flex-col items-center justify-center z-10 shadow-sm">
                <span class="font-display font-extrabold text-xl text-neutral-900 dark:text-white">1.2k</span>
                <span class="text-[10px] text-neutral-400 uppercase font-bold">Total</span>
              </div>
            </div>
          </div>

          <div class="space-y-2 mt-auto text-xs font-medium">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded-full bg-[#004c46]"></div>
                <span>Localisation</span>
              </div>
              <strong class="font-bold">50%</strong>
            </div>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded-full bg-[#86d5ca]"></div>
                <span>Paiement</span>
              </div>
              <strong class="font-bold">25%</strong>
            </div>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded-full bg-[#ffc6b2]"></div>
                <span>Compte</span>
              </div>
              <strong class="font-bold">25%</strong>
            </div>
          </div>
        </div>

        <!-- Leaderboard (6 cols) -->
        <div class="md:col-span-6 bg-white dark:bg-neutral-900 rounded-2xl p-6 border border-neutral-200 dark:border-neutral-800 shadow-xs">
          <div class="flex justify-between items-center mb-4">
            <h3 class="font-display font-bold text-base text-neutral-900 dark:text-white">Top Agents</h3>
            <button class="text-[#004c46] dark:text-emerald-400 font-bold text-xs hover:underline">Voir tout</button>
          </div>

          <div class="space-y-3">
            <div class="flex items-center justify-between p-2.5 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 rounded-xl transition-colors group">
              <div class="flex items-center gap-3">
                <div class="relative">
                  <div class="w-10 h-10 rounded-full bg-[#004c46] text-white flex items-center justify-center font-bold text-xs shadow-sm">
                    SM
                  </div>
                  <div class="absolute -bottom-1 -right-1 w-4 h-4 bg-[#004c46] text-white rounded-full flex items-center justify-center font-bold text-[9px]">1</div>
                </div>
                <div>
                  <p class="font-bold text-xs text-neutral-900 dark:text-white">Sarah Mensah</p>
                  <p class="text-[10px] text-neutral-400">342 résolus</p>
                </div>
              </div>
              <div class="text-right">
                <p class="font-bold text-xs text-neutral-900 dark:text-white group-hover:text-[#004c46]">98% CSAT</p>
                <p class="text-[10px] text-neutral-400">45m moy.</p>
              </div>
            </div>

            <div class="flex items-center justify-between p-2.5 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 rounded-xl transition-colors group">
              <div class="flex items-center gap-3">
                <div class="relative">
                  <div class="w-10 h-10 rounded-full bg-[#e7e2da] text-[#004c46] flex items-center justify-center font-bold text-xs shadow-sm">
                    DK
                  </div>
                  <div class="absolute -bottom-1 -right-1 w-4 h-4 bg-neutral-600 text-white rounded-full flex items-center justify-center font-bold text-[9px]">2</div>
                </div>
                <div>
                  <p class="font-bold text-xs text-neutral-900 dark:text-white">David Koffi</p>
                  <p class="text-[10px] text-neutral-400">289 résolus</p>
                </div>
              </div>
              <div class="text-right">
                <p class="font-bold text-xs text-neutral-900 dark:text-white group-hover:text-[#004c46]">96% CSAT</p>
                <p class="text-[10px] text-neutral-400">52m moy.</p>
              </div>
            </div>

            <div class="flex items-center justify-between p-2.5 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 rounded-xl transition-colors group">
              <div class="flex items-center gap-3">
                <div class="relative">
                  <div class="w-10 h-10 rounded-full bg-[#9c3c13] text-white flex items-center justify-center font-bold text-xs shadow-sm">
                    AT
                  </div>
                  <div class="absolute -bottom-1 -right-1 w-4 h-4 bg-[#7b2600] text-white rounded-full flex items-center justify-center font-bold text-[9px]">3</div>
                </div>
                <div>
                  <p class="font-bold text-xs text-neutral-900 dark:text-white">Amadou Touré</p>
                  <p class="text-[10px] text-neutral-400">275 résolus</p>
                </div>
              </div>
              <div class="text-right">
                <p class="font-bold text-xs text-neutral-900 dark:text-white group-hover:text-[#004c46]">94% CSAT</p>
                <p class="text-[10px] text-neutral-400">1h 05m moy.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- CSAT Trend (6 cols) -->
        <div class="md:col-span-6 bg-white dark:bg-neutral-900 rounded-2xl p-6 border border-neutral-200 dark:border-neutral-800 shadow-xs flex flex-col">
          <div class="flex justify-between items-center mb-2">
            <h3 class="font-display font-bold text-base text-neutral-900 dark:text-white">Évolution CSAT</h3>
            <div class="flex items-center gap-1.5 text-xs text-neutral-400">
              <span class="w-2 h-2 rounded-full bg-[#004c46]"></span>
              <span>Cible: 4.5</span>
            </div>
          </div>

          <div class="h-44 relative mt-2">
            <div class="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
              <div class="border-b border-neutral-400 w-full"></div>
              <div class="border-b border-neutral-400 w-full"></div>
              <div class="border-b border-neutral-400 w-full"></div>
            </div>

            <svg class="w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
              <line opacity="0.3" stroke="#004c46" stroke-dasharray="2 2" stroke-width="0.5" x1="0" x2="100" y1="20" y2="20"></line>
              <path d="M0,60 C20,40 40,70 60,30 S80,10 100,15" fill="none" stroke="#004c46" stroke-width="2.5"></path>
              <circle cx="20" cy="46" fill="#ffffff" r="2" stroke="#004c46" stroke-width="1.5"></circle>
              <circle cx="40" cy="55" fill="#ffffff" r="2" stroke="#004c46" stroke-width="1.5"></circle>
              <circle cx="60" cy="30" fill="#ffffff" r="2" stroke="#004c46" stroke-width="1.5"></circle>
              <circle cx="80" cy="18" fill="#ffffff" r="2" stroke="#004c46" stroke-width="1.5"></circle>
              <circle class="animate-pulse" cx="100" cy="15" fill="#004c46" r="3"></circle>
            </svg>
          </div>

          <div class="flex justify-between mt-1 text-xs text-neutral-400 font-semibold px-2">
            <span>S1</span><span>S2</span><span>S3</span><span>S4</span>
          </div>
        </div>

      </div>
    </div>

    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <!-- VIEW 4: CUSTOMERS REPOSITORY                                           -->
    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <div v-else-if="currentNav === 'customers'" class="space-y-4 animate-fade-in">
      <div class="flex justify-between items-center">
        <div>
          <h2 class="font-display font-extrabold text-xl md:text-2xl text-neutral-900 dark:text-white">
            Répertoire des Clients & Citoyens
          </h2>
          <p class="text-xs text-neutral-500 font-sans mt-0.5">
            Historique des citoyens ayant ouvert des tickets ou formulé des demandes.
          </p>
        </div>
      </div>

      <div class="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-xs">
        <table class="w-full text-left text-sm">
          <thead class="bg-neutral-50 dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800 text-xs font-bold text-neutral-400 uppercase">
            <tr>
              <th class="py-3.5 px-6">Client</th>
              <th class="py-3.5 px-6">Email</th>
              <th class="py-3.5 px-6">Téléphone</th>
              <th class="py-3.5 px-6 text-center">Tickets</th>
              <th class="py-3.5 px-6 text-right">Dernier contact</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-neutral-100 dark:divide-neutral-800">
            <tr v-for="cust in customersList" :key="cust.email" class="hover:bg-neutral-50 dark:hover:bg-neutral-850 transition-colors">
              <td class="py-3.5 px-6 font-bold text-neutral-800 dark:text-neutral-200">{{ cust.name }}</td>
              <td class="py-3.5 px-6 text-neutral-600 dark:text-neutral-400 font-mono text-xs">{{ cust.email }}</td>
              <td class="py-3.5 px-6 text-neutral-600 dark:text-neutral-400 text-xs">{{ cust.phone || 'Non renseigné' }}</td>
              <td class="py-3.5 px-6 text-center">
                <span class="bg-[#e7e2da] dark:bg-neutral-800 text-[#004c46] dark:text-emerald-400 font-bold px-2.5 py-0.5 rounded-full text-xs">
                  {{ cust.ticketsCount }}
                </span>
              </td>
              <td class="py-3.5 px-6 text-right text-xs text-neutral-400">{{ cust.lastTicketDate }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <!-- VIEW 5: SUPPORT SETTINGS                                               -->
    <!-- ═══════════════════════════════════════════════════════════════════════ -->
    <div v-else-if="currentNav === 'settings'" class="space-y-4 animate-fade-in max-w-3xl">
      <div>
        <h2 class="font-display font-extrabold text-xl md:text-2xl text-neutral-900 dark:text-white">
          Paramètres du Support
        </h2>
        <p class="text-xs text-neutral-500 font-sans mt-0.5">
          Configuration des règles d'escalade et alertes automatiques.
        </p>
      </div>

      <div class="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 shadow-xs space-y-5">
        <div class="flex items-center justify-between pb-4 border-b border-neutral-100 dark:border-neutral-800">
          <div>
            <strong class="block text-sm font-bold text-neutral-900 dark:text-white">Attribution automatique</strong>
            <span class="text-xs text-neutral-500 font-sans">Attribuer automatiquement les nouveaux tickets aux agents disponibles.</span>
          </div>
          <input type="checkbox" checked class="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500" />
        </div>

        <div class="flex items-center justify-between pb-4 border-b border-neutral-100 dark:border-neutral-800">
          <div>
            <strong class="block text-sm font-bold text-neutral-900 dark:text-white">Alertes pour tickets Haute Priorité</strong>
            <span class="text-xs text-neutral-500 font-sans">Recevoir une notification immédiate pour les tickets urgents.</span>
          </div>
          <input type="checkbox" checked class="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500" />
        </div>

        <div class="flex items-center justify-between">
          <div>
            <strong class="block text-sm font-bold text-neutral-900 dark:text-white">Accusé de réception automatique</strong>
            <span class="text-xs text-neutral-500 font-sans">Envoyer un email de confirmation immédiat au citoyen dès la création de son ticket.</span>
          </div>
          <input type="checkbox" checked class="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500" />
        </div>
      </div>
    </div>

    <!-- ─── REASSIGN AGENT MODAL ──────────────────────────────────────────────── -->
    <div
      v-if="showReassignModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in"
      @click.self="showReassignModal = false"
    >
      <div class="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-full max-w-sm p-6 shadow-2xl">
        <h3 class="font-display font-bold text-lg text-neutral-900 dark:text-white mb-4">Réassigner le ticket</h3>
        <div class="space-y-2 mb-6">
          <label class="text-xs font-bold text-neutral-600 dark:text-neutral-400">Sélectionner un agent</label>
          <select
            v-model="assignedAgent"
            class="w-full border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 rounded-xl p-2.5 text-sm outline-none cursor-pointer"
          >
            <option value="Sarah D.">Sarah D. (Support Spécialiste)</option>
            <option value="David K.">David K. (Support Niveau 2)</option>
            <option value="Amadou T.">Amadou T. (Support Cadastre)</option>
          </select>
        </div>
        <div class="flex justify-end gap-2">
          <button
            @click="showReassignModal = false"
            class="px-4 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-bold hover:bg-neutral-100"
          >
            Annuler
          </button>
          <button
            @click="showReassignModal = false; store.addNotification('Ticket réassigné', `Le ticket a été réassigné à ${assignedAgent}.`, 'success')"
            class="px-4 py-2 bg-[#004c46] text-white rounded-xl text-xs font-bold"
          >
            Confirmer
          </button>
        </div>
      </div>
    </div>

    <!-- ─── CREATE NEW TICKET MODAL ───────────────────────────────────────────── -->
    <div
      v-if="showNewTicketModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in"
      @click.self="showNewTicketModal = false"
    >
      <div class="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        <div class="p-6 border-b border-neutral-200 dark:border-neutral-800 flex justify-between items-center bg-[#fcf9f8] dark:bg-neutral-950">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-lg bg-[#004c46] text-white flex items-center justify-center">
              <Plus class="w-4 h-4" />
            </div>
            <h3 class="font-display font-bold text-lg text-neutral-900 dark:text-white">Créer un nouveau ticket</h3>
          </div>
          <button @click="showNewTicketModal = false" class="text-neutral-400 hover:text-neutral-700">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="handleCreateTicketSubmit" class="p-6 space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="text-xs font-bold text-neutral-600 dark:text-neutral-400">Nom du citoyen</label>
              <input
                v-model="newTicketName"
                required
                type="text"
                placeholder="Ex: Jean Dupont"
                class="w-full border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-bold text-neutral-600 dark:text-neutral-400">Email</label>
              <input
                v-model="newTicketEmail"
                required
                type="email"
                placeholder="nom@exemple.com"
                class="w-full border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-1">
              <label class="text-xs font-bold text-neutral-600 dark:text-neutral-400">Téléphone (optionnel)</label>
              <input
                v-model="newTicketPhone"
                type="tel"
                placeholder="+221 77 123 45 67"
                class="w-full border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-bold text-neutral-600 dark:text-neutral-400">Priorité</label>
              <select
                v-model="newTicketPriority"
                class="w-full border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none cursor-pointer"
              >
                <option value="Basse">Basse</option>
                <option value="Moyenne">Moyenne</option>
                <option value="Haute">Haute</option>
              </select>
            </div>
          </div>

          <div class="space-y-1">
            <label class="text-xs font-bold text-neutral-600 dark:text-neutral-400">Sujet de la demande</label>
            <input
              v-model="newTicketSubject"
              required
              type="text"
              placeholder="Ex: Problème de vérification d'adresse..."
              class="w-full border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div class="space-y-1">
            <label class="text-xs font-bold text-neutral-600 dark:text-neutral-400">Message / Détails</label>
            <textarea
              v-model="newTicketMessage"
              required
              rows="3"
              placeholder="Expliquez la situation..."
              class="w-full border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none resize-none"
            ></textarea>
          </div>

          <div class="pt-2 flex justify-end gap-3">
            <button
              type="button"
              @click="showNewTicketModal = false"
              class="px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-bold hover:bg-neutral-100 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              :disabled="isCreatingTicket"
              class="bg-[#004c46] hover:bg-[#003833] text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2"
            >
              <Loader2 v-if="isCreatingTicket" class="w-4 h-4 animate-spin" />
              <span>Créer le ticket</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ─── CREATE / INVITE ADMIN MODAL ───────────────────────────────────────── -->
    <div
      v-if="showCreateAdminModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in"
      @click.self="showCreateAdminModal = false"
    >
      <div class="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        <div class="p-6 border-b border-neutral-200 dark:border-neutral-800 flex justify-between items-center bg-[#fcf9f8] dark:bg-neutral-950">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-lg bg-[#004c46] text-white flex items-center justify-center">
              <UserPlus class="w-4 h-4" />
            </div>
            <h3 class="font-display font-bold text-lg text-neutral-900 dark:text-white">Inviter un administrateur</h3>
          </div>
          <button @click="showCreateAdminModal = false" class="text-neutral-400 hover:text-neutral-700">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="handleInviteAdminSubmit" class="p-6 space-y-4">
          <div class="space-y-1">
            <label class="text-xs font-bold text-neutral-600 dark:text-neutral-400">Nom complet</label>
            <input
              v-model="newAdminName"
              required
              type="text"
              placeholder="Ex: Marie Laurent"
              class="w-full border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div class="space-y-1">
            <label class="text-xs font-bold text-neutral-600 dark:text-neutral-400">Adresse email</label>
            <input
              v-model="newAdminEmail"
              required
              type="email"
              placeholder="marie@adrees.org"
              class="w-full border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div class="space-y-1">
            <label class="text-xs font-bold text-neutral-600 dark:text-neutral-400">Rôle</label>
            <select
              v-model="newAdminRole"
              class="w-full border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none cursor-pointer"
            >
              <option value="support_admin">Admin Support (Gestion des tickets & clients)</option>
              <option value="admin">Admin Général (Cadastre & Système complet)</option>
            </select>
          </div>

          <div class="pt-2 flex justify-end gap-3">
            <button
              type="button"
              @click="showCreateAdminModal = false"
              class="px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-bold hover:bg-neutral-100 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              :disabled="isInvitingAdmin"
              class="bg-[#004c46] hover:bg-[#003833] text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2"
            >
              <Loader2 v-if="isInvitingAdmin" class="w-4 h-4 animate-spin" />
              <span>Envoyer l'invitation</span>
            </button>
          </div>
        </form>
      </div>
    </div>

  </div>
</template>
