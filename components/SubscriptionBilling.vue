<script setup lang="ts">
import { 
  CheckCircle, 
  XCircle, 
  Rocket, 
  Plus, 
  CreditCard, 
  Download 
} from 'lucide-vue-next'

const props = defineProps<{
  language: 'fr' | 'en'
  theme: 'light' | 'dark'
}>()

const store = useAppStore()

// Mock data for invoices
const invoices = [
  {
    id: 'INV-002',
    date: '01 Mar 2024',
    description: 'Plan Gratuit - Renouvellement',
    amount: '0 FCFA',
    status: 'PAYÉ'
  },
  {
    id: 'INV-001',
    date: '01 Fév 2024',
    description: 'Plan Gratuit - Inscription',
    amount: '0 FCFA',
    status: 'PAYÉ'
  }
]

const showCancelModal = ref(false)

const handleCancelSubscription = () => {
  showCancelModal.value = false
  store.currentUser.plan = 'free'
  store.currentUser.maxAddresses = 1
  store.addNotification('Abonnement résilié', 'Votre plan a été rétrogradé avec succès.', 'info')
}
</script>

<template>
  <div class="flex flex-col gap-6 animate-fade-in text-left font-sans">
    
    <!-- En-tête -->
    <div>
      <h1 class="font-display font-extrabold text-2xl md:text-3xl text-neutral-900 dark:text-white leading-tight">
        Abonnement & Facturation
      </h1>
      <p class="text-sm text-neutral-500 mt-2">
        Gérez votre plan, vos méthodes de paiement et consultez votre historique de facturation.
      </p>
    </div>

    <!-- Grille principale -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      
      <!-- Plan Actuel -->
      <div 
        :class="[
          'rounded-2xl border p-6 flex flex-col gap-6 transition-colors h-full',
          store.currentUser.plan === 'pro'
            ? (theme === 'dark' ? 'bg-[#8B3A1C]/10 border-[#8B3A1C]/30' : 'bg-orange-50 border-orange-200')
            : (theme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-[#fcfafa] border-neutral-200')
        ]"
      >
        <div class="flex justify-between items-start">
          <div>
            <span :class="[
              'inline-block text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider mb-3',
              store.currentUser.plan === 'pro' 
                ? 'bg-[#8B3A1C]/20 text-[#8B3A1C] dark:bg-[#E8734A]/20 dark:text-[#E8734A]'
                : 'bg-neutral-200/50 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300'
            ]">
              Plan Actuel
            </span>
            <h2 :class="[
              'text-3xl font-display font-extrabold',
              store.currentUser.plan === 'pro' ? 'text-[#8B3A1C] dark:text-[#E8734A]' : 'text-neutral-900 dark:text-white'
            ]">
              {{ store.currentUser.plan === 'pro' ? 'Pro' : 'Gratuit' }}
            </h2>
          </div>
          <div class="text-right">
            <span :class="[
              'text-2xl font-display font-extrabold',
              store.currentUser.plan === 'pro' ? 'text-[#004c46] dark:text-emerald-400' : 'text-emerald-700 dark:text-emerald-400'
            ]">
              {{ store.currentUser.plan === 'pro' ? '2500 FCFA' : '0 FCFA' }}
            </span>
            <span class="text-xs text-neutral-500 block mt-0.5">/mois</span>
          </div>
        </div>

        <p :class="['text-sm', store.currentUser.plan === 'pro' ? 'text-[#8B3A1C]/80 dark:text-[#E8734A]/80' : 'text-neutral-600 dark:text-neutral-400']">
          {{ store.currentUser.plan === 'pro' 
            ? 'Vous disposez d\'un accès illimité et de la certification de vos adresses.' 
            : 'Parfait pour découvrir la gestion d\'adresses numériques.' }}
        </p>

        <!-- Inclus dans le plan -->
        <div 
          :class="[
            'p-5 rounded-xl border',
            store.currentUser.plan === 'pro'
              ? 'bg-white/60 dark:bg-black/20 border-orange-200/50 dark:border-[#8B3A1C]/20'
              : (theme === 'dark' ? 'bg-neutral-800/50 border-neutral-700' : 'bg-white border-neutral-100')
          ]"
        >
          <h3 class="text-xs font-bold text-neutral-900 dark:text-neutral-100 mb-3">
            Inclus dans votre plan :
          </h3>
          
          <ul v-if="store.currentUser.plan === 'pro'" class="space-y-2.5">
            <li class="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
              <CheckCircle class="w-4 h-4 text-[#004c46] dark:text-emerald-400 shrink-0" />
              <span>Certificat opposable illimité</span>
            </li>
            <li class="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
              <CheckCircle class="w-4 h-4 text-[#004c46] dark:text-emerald-400 shrink-0" />
              <span>QR Code Physique personnalisé</span>
            </li>
            <li class="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
              <CheckCircle class="w-4 h-4 text-[#004c46] dark:text-emerald-400 shrink-0" />
              <span>Adresses illimitées</span>
            </li>
          </ul>
          
          <ul v-else class="space-y-2.5">
            <li class="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
              <CheckCircle class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>1 Adresse numérique de base</span>
            </li>
            <li class="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
              <CheckCircle class="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Partage par lien simple</span>
            </li>
            <li class="flex items-center gap-2 text-sm text-neutral-400 dark:text-neutral-600">
              <XCircle class="w-4 h-4 shrink-0" />
              <span class="line-through">Pas de vérification officielle</span>
            </li>
          </ul>
        </div>

        <!-- Call to action Pro -->
        <div 
          v-if="store.currentUser.plan !== 'pro'"
          class="mt-auto rounded-xl p-5 border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          style="background-color: rgba(139, 58, 28, 0.08); border-color: rgba(139, 58, 28, 0.15);"
        >
          <div>
            <h4 class="text-[#8B3A1C] dark:text-[#E8734A] font-bold text-sm flex items-center gap-2 mb-1">
              <Rocket class="w-4 h-4" />
              Passez au Plan Pro
            </h4>
            <p class="text-sm text-[#8B3A1C]/80 dark:text-[#E8734A]/80 max-w-[250px] leading-relaxed">
              Obtenez la certification de votre adresse et des fonctionnalités avancées pour 2500 FCFA/mois.
            </p>
          </div>
          <button 
            @click="navigateTo('/dashboard/upgrade')"
            class="shrink-0 bg-[#8B3A1C] hover:bg-[#6e2e16] text-white text-sm font-bold py-2.5 px-5 rounded-lg shadow-sm transition-colors"
          >
            Mettre à niveau
          </button>
        </div>
        
        <div v-else class="mt-auto flex justify-center pt-2">
          <button 
            @click="showCancelModal = true"
            class="text-xs text-neutral-400 hover:text-neutral-600 dark:text-neutral-500 dark:hover:text-neutral-400 transition-colors opacity-60 hover:opacity-100 hover:underline cursor-pointer"
          >
            Résilier mon abonnement
          </button>
        </div>
      </div>

      <!-- Moyen de paiement -->
      <div 
        :class="[
          'rounded-2xl border p-6 flex flex-col transition-colors h-full',
          theme === 'dark' 
            ? 'bg-neutral-900 border-neutral-800' 
            : 'bg-white border-neutral-200 shadow-sm shadow-neutral-100/50'
        ]"
      >
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-lg font-display font-bold text-neutral-900 dark:text-white">
            Moyen de paiement
          </h2>
          <button 
            @click="navigateTo('/dashboard/checkout')"
            class="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-md transition-colors"
            title="Ajouter un moyen de paiement"
          >
            <Plus class="w-5 h-5 text-neutral-600 dark:text-neutral-400" />
          </button>
        </div>

        <div 
          v-if="store.currentUser.plan !== 'pro'"
          class="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-neutral-200 dark:border-neutral-800 rounded-xl p-8 text-center min-h-[220px]"
        >
          <div class="w-12 h-12 bg-neutral-100 dark:bg-neutral-800 rounded-full flex items-center justify-center mb-4">
            <CreditCard class="w-6 h-6 text-neutral-400 dark:text-neutral-500 opacity-50" />
          </div>
          <p class="text-sm text-neutral-500 dark:text-neutral-400 mb-2">
            Aucun moyen de paiement enregistré.
          </p>
          <button 
            @click="navigateTo('/dashboard/checkout')"
            class="text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 transition-colors"
          >
            Ajouter une carte ou Mobile Money
          </button>
        </div>
        
        <!-- Moyen de paiement actif si Pro -->
        <div 
          v-else
          class="flex-1 flex flex-col gap-4"
        >
          <div class="rounded-xl border border-emerald-200 dark:border-emerald-800/50 bg-emerald-50 dark:bg-emerald-900/10 p-4 flex items-center justify-between">
            <div class="flex items-center gap-4">
               <div class="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                 <CreditCard class="w-5 h-5 text-orange-600 dark:text-orange-400" />
               </div>
               <div>
                 <h4 class="text-sm font-bold text-neutral-900 dark:text-white">Orange Money</h4>
                 <p class="text-sm text-neutral-500">**** 00 00</p>
               </div>
            </div>
            <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400">
              Par défaut
            </span>
          </div>
        </div>
      </div>
      
    </div>

    <!-- Historique des factures -->
    <div 
      :class="[
        'rounded-2xl border p-6 transition-colors overflow-hidden',
        theme === 'dark' 
          ? 'bg-neutral-900 border-neutral-800' 
          : 'bg-[#fcfafa] border-neutral-200'
      ]"
    >
      <h2 class="text-lg font-display font-bold text-neutral-900 dark:text-white mb-6">
        Historique des factures
      </h2>

      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr class="border-b border-neutral-200 dark:border-neutral-800">
              <th class="pb-3 text-sm font-bold text-neutral-500 dark:text-neutral-400">Date</th>
              <th class="pb-3 text-sm font-bold text-neutral-500 dark:text-neutral-400">Description</th>
              <th class="pb-3 text-sm font-bold text-neutral-500 dark:text-neutral-400">Montant</th>
              <th class="pb-3 text-sm font-bold text-neutral-500 dark:text-neutral-400">Statut</th>
              <th class="pb-3 text-sm font-bold text-neutral-500 dark:text-neutral-400 text-right pr-4">Action</th>
            </tr>
          </thead>
          <tbody class="text-sm">
            <tr 
              v-for="(inv, idx) in invoices" 
              :key="inv.id"
              :class="[
                'group transition-colors',
                idx !== invoices.length - 1 ? 'border-b border-neutral-100 dark:border-neutral-800/50' : ''
              ]"
            >
              <td class="py-4 text-neutral-700 dark:text-neutral-300">{{ inv.date }}</td>
              <td class="py-4 text-neutral-700 dark:text-neutral-300">{{ inv.description }}</td>
              <td class="py-4 text-neutral-900 dark:text-neutral-100 font-medium">{{ inv.amount }}</td>
              <td class="py-4">
                <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400">
                  {{ inv.status }}
                </span>
              </td>
              <td class="py-4 text-right pr-4">
                <button class="p-1.5 text-neutral-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-md transition-all inline-flex opacity-0 group-hover:opacity-100">
                  <Download class="w-4 h-4" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modale de résiliation -->
    <CancelSubscriptionModal
      :show="showCancelModal"
      @cancel="showCancelModal = false"
      @confirm="handleCancelSubscription"
    />

  </div>
</template>
