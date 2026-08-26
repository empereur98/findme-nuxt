<script setup lang="ts">
import { 
  HelpCircle, 
  Send, 
  CheckCircle, 
  Clock, 
  FileText, 
  ChevronRight, 
  PlusCircle, 
  Loader2, 
  AlertTriangle,
  Smile,
  Activity
} from 'lucide-vue-next';
import type { Language, Theme, SupportMessage } from '~/types';

const props = defineProps<{
  language: Language;
  theme: Theme;
  supportMessages: SupportMessage[];
}>();

const emit = defineEmits<{
  (e: 'submitMessage', msg: Omit<SupportMessage, 'id' | 'status' | 'date'>): void;
}>();

const store = useAppStore()
const t = computed(() => store.t)

const subject = ref('');
const message = ref('');
const type = ref<'support' | 'billing' | 'feedback' | 'other'>('support');
const isSubmitting = ref(false);
const isSubmittedAlert = ref(false);

const typeLabel = (cat: string) => {
  if (store.language === 'fr') {
    if (cat === 'support') return 'Support technique';
    if (cat === 'billing') return 'Facturation & Plan Pro';
    if (cat === 'feedback') return 'Retours & Suggestions';
    return 'Autre demande';
  } else {
    if (cat === 'support') return 'Technical & Geolocation';
    if (cat === 'billing') return 'Licensing & Pro Plan';
    if (cat === 'feedback') return 'Localized Cartography Corrections';
    return 'Other inquiry';
  }
};

const handleSubmit = async (e: Event) => {
  e.preventDefault();
  if (!subject.value || !message.value) return;

  isSubmitting.value = true;
  try {
    const user = store.currentUser;
    const userName = `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || user?.email || (store.language === 'fr' ? 'Utilisateur' : 'User');
    const userEmail = user?.email || 'user@example.com';

    await store.addSupportTicket({
      userName,
      userEmail,
      type: type.value,
      subject: subject.value,
      message: message.value
    });

    subject.value = '';
    message.value = '';
    isSubmittedAlert.value = true;
    setTimeout(() => {
      isSubmittedAlert.value = false;
    }, 4000);
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <div class="w-full max-w-4xl mx-auto flex flex-col gap-6 animate-fade-in p-1 md:p-6 text-left">
    
    <!-- Title -->
    <div>
      <h1 class="font-display font-extrabold text-2xl md:text-3xl text-emerald-600 dark:text-emerald-400">
        {{ t.supportTitle }}
      </h1>
      <p class="text-sm text-neutral-500 font-sans mt-1">
        {{ t.supportSub }}
      </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-start font-sans">
      
      <!-- Support creation form -->
      <div :class="`p-6 rounded-xl border flex flex-col gap-5 transition-colors ${
        theme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'
      }`">
        <div>
          <h3 class="font-display font-extrabold text-base text-emerald-600 dark:text-emerald-400">
            Envoyer une nouvelle requête
          </h3>
          <p class="text-xs text-neutral-400">
            Notre équipe d'ingénieurs traceurs cadastre vous répond dans un délai de 24 heures.
          </p>
        </div>

        <div v-if="isSubmittedAlert" class="p-4 rounded-lg bg-green-500/10 border border-green-500/20 text-emerald-650 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2">
          <CheckCircle class="w-4 h-4 shrink-0 text-emerald-500" />
          <span>Votre demande de support a été enregistrée avec succès. Merci !</span>
        </div>

        <form @submit="handleSubmit" class="flex flex-col gap-4">
          <!-- Category selection -->
          <div class="flex flex-col gap-1 text-left">
            <label class="text-xs font-bold text-neutral-500 uppercase tracking-wider">Type de demande</label>
            <div class="grid grid-cols-2 gap-2 mt-1">
              <button
                v-for="cat in (['support', 'billing', 'feedback', 'other'] as const)"
                :key="cat"
                type="button"
                @click="type = cat"
                :class="`py-2 px-1 rounded-lg text-[10px] font-semibold border transition-all truncate text-center ${
                  type === cat 
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' 
                    : 'bg-neutral-50 dark:bg-neutral-950 border-neutral-300 dark:border-neutral-800 text-neutral-500 hover:text-neutral-900'
                }`"
              >
                {{ typeLabel(cat) }}
              </button>
            </div>
          </div>

          <!-- Subject field -->
          <div class="flex flex-col gap-1.5 text-left">
            <label for="support-subject" class="text-xs font-bold text-neutral-500 uppercase tracking-widest">{{ t.subjectLabel }}</label>
            <input 
              id="support-subject"
              type="text"
              required
              v-model="subject"
              placeholder="Ex: Maison Ouakam non reconnue, Problème cartographie..."
              class="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-800 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 text-sm text-neutral-900 dark:text-white"
            />
          </div>

          <!-- Support Message -->
          <div class="flex flex-col gap-1.5 text-left">
            <label for="support-message" class="text-xs font-bold text-neutral-500 uppercase tracking-widest">{{ t.messageLabel }}</label>
            <textarea 
              id="support-message"
              required
              rows="4"
              v-model="message"
              placeholder="Expliquez en détails le décalage observé..."
              class="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-800 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 text-sm font-sans text-neutral-900 dark:text-white"
            />
          </div>

          <button
            :disabled="isSubmitting || !subject || !message"
            type="submit"
            class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all shadow-sm active:scale-95 disabled:opacity-50"
          >
            <Loader2 v-if="isSubmitting" class="w-5 h-5 animate-spin" />
            <Send v-else class="w-4 h-4" />
            <span>{{ t.sendBtn || 'Envoyer' }}</span>
          </button>
        </form>
      </div>

      <!-- Support ticket history List -->
      <div class="flex flex-col gap-4">
        <h3 class="font-display font-bold text-lg text-emerald-600 dark:text-emerald-400">Vos tickets historiques</h3>
        
        <div class="space-y-4">
          <div 
            v-for="(msg, idx) in [...supportMessages].reverse()" 
            :key="msg.id || idx" 
            :class="`p-4 rounded-xl border flex flex-col gap-2 shadow-inner transition-colors ${
              theme === 'dark' ? 'bg-neutral-950 border-neutral-900 text-white' : 'bg-neutral-50 border-neutral-200 text-neutral-950'
            }`"
          >
            <div class="flex justify-between items-center text-xs">
              <span class="text-[10px] bg-emerald-500 bg-opacity-10 text-emerald-600 dark:text-emerald-400 font-bold px-2 py-0.5 rounded-full uppercase">
                {{ typeLabel(msg.type) }}
              </span>
              
              <span :class="`inline-flex items-center gap-1 font-bold ${
                msg.status === 'Traité' ? 'text-emerald-600' : 'text-amber-500 animate-pulse'
              }`">
                <CheckCircle v-if="msg.status === 'Traité'" class="w-3.5 h-3.5" />
                <Clock v-else class="w-3.5 h-3.5" />
                {{ msg.status === 'Traité' ? (t.treated || 'Traité') : (t.pending || 'En cours') }}
              </span>
            </div>

            <div class="text-left font-sans mt-1">
              <h4 class="text-sm font-bold text-neutral-800 dark:text-gray-100">{{ msg.subject }}</h4>
              <p class="text-xs text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">{{ msg.message }}</p>
            </div>

            <div class="flex items-center justify-between border-t border-neutral-200 dark:border-neutral-800 pt-2 text-[10px] text-neutral-400 mt-1 font-mono">
              <span>{{ msg.date || 'Aujourd\'hui' }}</span>
              <span>Ticket id: {{ msg.id || `TCK-09x${idx}` }}</span>
            </div>
          </div>
        </div>
      </div>

    </div>

  </div>
</template>
