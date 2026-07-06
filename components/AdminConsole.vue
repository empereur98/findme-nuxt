<script setup lang="ts">
import { 
  Users, 
  MapPin, 
  HelpCircle, 
  Settings, 
  Search, 
  Filter, 
  Trash2, 
  CheckCircle, 
  ShieldCheck, 
  Sliders, 
  Layers, 
  BarChart3, 
  Activity, 
  FolderLock, 
  AlertTriangle,
  UserPlus,
  RefreshCw,
  Copy,
  PlusCircle,
  Eye,
  KeyRound,
  FileText,
  Pencil,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal
} from 'lucide-vue-next';
import type { Address, Language, Theme, SupportMessage, SystemSettings } from '~/types';
import { INITIAL_USERS_LIST } from '~/utils/data';

const props = defineProps<{
  language: Language;
  theme: Theme;
  addresses: Address[];
  supportMessages: SupportMessage[];
  systemSettings: SystemSettings;
}>();

const emit = defineEmits<{
  (e: 'deleteAddress', id: string): void;
  (e: 'verifyAddress', id: string): void;
  (e: 'triageMessage', id: string, status: 'Non traité' | 'Traité'): void;
  (e: 'saveSettings', s: SystemSettings): void;
  (e: 'addAddressDirectly', addr: Address): void;
}>();

const store = useAppStore()
const t = computed(() => store.t)

const addressToDelete = ref<string | null>(null);

// Query and filter states
const addressSearch = ref('');
const countryFilter = ref('');
const cityFilter = ref('');

const userSearch = ref('');
const userCountryFilter = ref('');
const userPlanFilter = ref('');

const messageSearch = ref('');

// Settings values populated from props via simple refs
const strictFormatting = ref(props.systemSettings.strictFormatting);
const autoCorrect = ref(props.systemSettings.autoCorrect);
const validationThreshold = ref(props.systemSettings.validationThreshold);
const rateLimit = ref(props.systemSettings.rateLimit);
const webhookTimeout = ref(props.systemSettings.webhookTimeout);

// Watch for external system settings changes
watch(() => props.systemSettings, (newSettings) => {
  strictFormatting.value = newSettings.strictFormatting;
  autoCorrect.value = newSettings.autoCorrect;
  validationThreshold.value = newSettings.validationThreshold;
  rateLimit.value = newSettings.rateLimit;
  webhookTimeout.value = newSettings.webhookTimeout;
}, { deep: true });

// Users initial list state
const usersList = ref([...INITIAL_USERS_LIST]);

const handleSaveSettings = () => {
  emit('saveSettings', {
    strictFormatting: strictFormatting.value,
    autoCorrect: autoCorrect.value,
    validationThreshold: validationThreshold.value,
    rateLimit: rateLimit.value,
    webhookTimeout: webhookTimeout.value
  });
  triggerAlert(store.language === 'fr' ? 'Configuration enregistrée !' : 'System Settings Updated!');
};

const handleAddDemoUser = () => {
  const names = ['Kojo Mensah', 'Binta Sagna', 'Moussa Fofana', 'Nuriatou Kone'];
  const emails = ['kojo@mensah.org', 'b.sagna@dakar.sn', 'moussa@fofana.net', 'n.kone@abidjan.ci'];
  const countries = ['Sénégal', "Côte d'Ivoire", 'Cameroun'];
  const cities = ['Dakar', 'Abidjan', 'Douala'];
  const rIdx = Math.floor(Math.random() * names.length);
  
  const newUser = {
    id: `USR-${Math.floor(1000 + Math.random() * 9000)}`,
    name: names[rIdx],
    email: emails[rIdx],
    country: countries[rIdx % countries.length],
    city: cities[rIdx % cities.length],
    addressesCount: Math.floor(Math.random() * 4),
    registrationDate: 'Now',
    plan: Math.random() > 0.5 ? 'pro' : 'free' as 'free' | 'pro'
  };
  usersList.value = [newUser, ...usersList.value];
};

// Filter addresses
const filteredAddresses = computed(() => {
  return props.addresses.filter(addr => {
    const matchSearch = 
      addr.id.toLowerCase().includes(addressSearch.value.toLowerCase()) ||
      addr.ownerName.toLowerCase().includes(addressSearch.value.toLowerCase()) ||
      addr.district.toLowerCase().includes(addressSearch.value.toLowerCase()) ||
      addr.city.toLowerCase().includes(addressSearch.value.toLowerCase()) ||
      addr.name.toLowerCase().includes(addressSearch.value.toLowerCase());
    
    const matchCountry = countryFilter.value ? addr.country === countryFilter.value : true;
    const matchCity = cityFilter.value ? addr.city.toLowerCase() === cityFilter.value.toLowerCase() : true;

    return matchSearch && matchCountry && matchCity;
  });
});

// Filter users
const filteredUsers = computed(() => {
  return usersList.value.filter(user => {
    const matchSearch = 
      user.name.toLowerCase().includes(userSearch.value.toLowerCase()) ||
      user.email.toLowerCase().includes(userSearch.value.toLowerCase()) ||
      user.id.toLowerCase().includes(userSearch.value.toLowerCase()) ||
      user.city.toLowerCase().includes(userSearch.value.toLowerCase());
    
    const matchCountry = userCountryFilter.value ? user.country === userCountryFilter.value : true;
    const matchPlan = userPlanFilter.value ? user.plan === userPlanFilter.value : true;

    return matchSearch && matchCountry && matchPlan;
  });
});

const handleCopyKey = () => {
  navigator.clipboard.writeText('sk_live_09x492019488a0');
  triggerAlert('API production key copied to credentials clipboard!');
};

const activeAlert = ref<{ message: string, title: string } | null>(null);

const triggerAlert = (message: string, title: string = 'Information') => {
  activeAlert.value = { message, title };
};
</script>

<template>
  <div class="w-full max-w-7xl mx-auto flex flex-col gap-6 animate-fade-in p-1 md:p-6 text-left">
    
    <!-- Top Console headers (caché pour les users) -->
    <div v-if="store.activeTab !== 'users'" class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
      <div>
        <h1 class="font-display font-extrabold text-2xl md:text-3xl text-emerald-600 dark:text-emerald-400">
          {{ t.adminConsole }}
        </h1>
        <p class="text-xs text-neutral-500 font-sans mt-0.5">
          System status monitoring, citizen validation queues, and service telemetry.
        </p>
      </div>
    </div>

    <!-- Overview Panel displaying telemetry numbers and status graphs -->
    <div v-if="store.activeTab === 'overview'" class="grid grid-cols-1 md:grid-cols-4 gap-4 font-sans">
      
      <!-- Quick Stats Bento grids -->
      <div :class="`p-4 rounded-xl border flex items-center gap-4 transition-colors ${
        theme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-950'
      }`">
        <div class="p-3 rounded-lg bg-emerald-500 bg-opacity-10 text-emerald-600 dark:text-emerald-400 shrink-0">
          <Users class="w-6 h-6" />
        </div>
        <div>
          <span class="text-xs text-neutral-400 font-bold block uppercase tracking-wider">Total Citizens</span>
          <strong class="text-2xl font-display text-neutral-900 dark:text-neutral-100">{{ usersList.length * 1000 + 142 }}</strong>
        </div>
      </div>

      <div :class="`p-4 rounded-xl border flex items-center gap-4 transition-colors ${
        theme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-950'
      }`">
        <div class="p-3 rounded-lg bg-emerald-500 bg-opacity-10 text-emerald-600 dark:text-emerald-400 shrink-0">
          <MapPin class="w-6 h-6" />
        </div>
        <div>
          <span class="text-xs text-neutral-400 font-bold block uppercase tracking-wider">Adrs Generated</span>
          <strong class="text-2xl font-display text-neutral-900 dark:text-neutral-100">{{ addresses.length * 5 + 721 }}</strong>
        </div>
      </div>

      <div :class="`p-4 rounded-xl border flex items-center gap-4 transition-colors ${
        theme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-950'
      }`">
        <div class="p-3 rounded-lg bg-emerald-500 bg-opacity-10 text-emerald-600 dark:text-emerald-400 shrink-0">
          <HelpCircle class="w-6 h-6" />
        </div>
        <div>
          <span class="text-xs text-neutral-400 font-bold block uppercase tracking-wider">Untreated Queues</span>
          <strong class="text-2xl font-display text-neutral-900 dark:text-neutral-100">
            {{ supportMessages.filter(m => m.status === 'Non traité').length }}
          </strong>
        </div>
      </div>

      <div :class="`p-4 rounded-xl border flex items-center gap-4 transition-colors ${
        theme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-950'
      }`">
        <div class="p-3 rounded-lg bg-emerald-500 bg-opacity-10 text-emerald-600 dark:text-emerald-400 shrink-0">
          <Activity class="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <span class="text-xs text-neutral-400 font-bold block uppercase tracking-wider">Verification Rate</span>
          <strong class="text-2xl font-display text-neutral-900 dark:text-neutral-100">89.92 %</strong>
        </div>
      </div>

      <!-- Quick map visualization representation -->
      <div :class="`col-span-1 md:col-span-3 rounded-xl border p-5 flex flex-col gap-4 relative overflow-hidden transition-colors ${
        theme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'
      }`">
        <div class="flex justify-between items-center">
          <h3 class="font-display font-extrabold text-base text-emerald-600 dark:text-emerald-400">Regional Citizen Enrollment Dispersion Grid</h3>
          <span class="text-xs text-neutral-400">Dakar • Abidjan • Douala</span>
        </div>
        
        <div class="w-full h-64 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-hidden flex items-center justify-center relative">
          <div class="absolute inset-0 pointer-events-none opacity-20">
            <svg class="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <line x1="50" y1="0" x2="50" y2="400" stroke="#10b981" />
              <line x1="150" y1="0" x2="150" y2="400" stroke="#10b981" />
              <line x1="250" y1="0" x2="250" y2="400" stroke="#10b981" />
              <line x1="0" y1="100" x2="600" y2="100" stroke="#10b981" />
              <line x1="0" y1="200" x2="600" y2="200" stroke="#10b981" />
            </svg>
          </div>

          <!-- Pin markers representing towns -->
          <div class="absolute top-[35%] left-[20%] flex flex-col items-center">
            <MapPin class="w-6 h-6 text-emerald-500 fill-emerald-500" />
            <span class="text-[10px] bg-black bg-opacity-70 text-white font-semibold font-mono rounded px-1 mt-0.5">Dakar (381)</span>
          </div>

          <div class="absolute top-[65%] left-[55%] flex flex-col items-center">
            <MapPin class="w-6 h-6 text-emerald-500 fill-emerald-500" />
            <span class="text-[10px] bg-black bg-opacity-70 text-white font-semibold font-mono rounded px-1 mt-0.5">Abidjan (402)</span>
          </div>

          <div class="absolute top-[45%] right-[20%] flex flex-col items-center">
            <MapPin class="w-6 h-6 text-emerald-500 fill-emerald-500" />
            <span class="text-[10px] bg-black bg-opacity-70 text-white font-semibold font-mono rounded px-1 mt-0.5">Douala (294)</span>
          </div>

          <p class="z-10 font-sans font-bold text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-emerald-600 dark:text-emerald-400 rounded-full px-4 py-1">
            Unified cadaster node active with 3 nodes reporting online.
          </p>
        </div>
      </div>

      <!-- Telemetry sidebar widget indicators -->
      <div :class="`col-span-1 rounded-xl border p-5 flex flex-col justify-between transition-colors ${
        theme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'
      }`">
        <h3 class="font-display font-extrabold text-base text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
          <Activity class="w-4 h-4" /> Health Telemetry
        </h3>

        <div class="space-y-4 my-2">
          <div class="space-y-1">
            <div class="flex justify-between text-xs font-bold">
              <span>API Active Node Uptime</span>
              <span class="text-emerald-600 dark:text-emerald-400">99.98 %</span>
            </div>
            <div class="w-full bg-neutral-200 dark:bg-neutral-800 h-1.5 rounded-full overflow-hidden">
              <div class="h-full bg-emerald-500 rounded-full" style="width: 99.98%" />
            </div>
          </div>

          <div class="space-y-1">
            <div class="flex justify-between text-xs font-bold">
              <span>Database Processing Load</span>
              <span class="text-emerald-600 dark:text-emerald-400">42 %</span>
            </div>
            <div class="w-full bg-neutral-200 dark:bg-neutral-800 h-1.5 rounded-full overflow-hidden">
              <div class="h-full bg-emerald-500 rounded-full" style="width: 42%" />
            </div>
          </div>

          <div class="space-y-1">
            <div class="flex justify-between text-xs font-bold">
              <span>Object Container Storage</span>
              <span class="text-emerald-500 dark:text-emerald-400">78 %</span>
            </div>
            <div class="w-full bg-neutral-200 dark:bg-neutral-800 h-1.5 rounded-full overflow-hidden">
              <div class="h-full bg-emerald-500 rounded-full" style="width: 78%" />
            </div>
          </div>
        </div>

        <div class="mt-4 border-t pt-3 border-neutral-200 dark:border-neutral-800">
          <span class="text-[10px] font-bold text-neutral-400 block uppercase tracking-wider">Node Signature</span>
          <p class="font-mono text-[11px] truncate text-emerald-600 dark:text-emerald-400 font-bold">ais-prod-clrun.00a94x</p>
        </div>
      </div>

    </div>

    <!-- Users List matching row table display -->
    <div v-if="store.activeTab === 'users'" class="flex flex-col gap-6 font-sans animate-fade-in text-left">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 class="font-display font-bold text-[32px] leading-tight text-[#004c46] dark:text-emerald-400">Gestion des Utilisateurs</h2>
          <p class="text-[16px] text-[#3e4947] dark:text-neutral-400 mt-1 font-sans">Gérez les comptes, vérifiez les identités et analysez l'adoption par région.</p>
        </div>
        <button 
          @click="handleAddDemoUser"
          class="bg-[#004c46] hover:opacity-90 text-white font-bold text-sm py-2.5 px-4 rounded-[8px] shadow flex items-center gap-2 transition-all"
        >
          <UserPlus class="w-4 h-4" />
          <span>Nouvel Utilisateur</span>
        </button>
      </div>

      <!-- Search and regional filters bar -->
      <div :class="`p-3 rounded-[8px] border flex flex-wrap gap-4 items-center transition-colors ${
        theme === 'dark' ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-[#e5e2e1]'
      }`">
        <div class="relative flex-1 min-w-[280px]">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 w-4 h-4" />
          <input 
            v-model="userSearch"
            placeholder="Rechercher par nom, email ou ID..."
            class="w-full bg-[#fcf9f8] dark:bg-neutral-950 border border-[#e5e2e1] dark:border-neutral-800 rounded-[8px] pl-10 pr-3 py-2 text-sm text-[#1c1b1b] dark:text-white focus:outline-none focus:border-[#004c46] transition-colors"
          />
        </div>

        <div class="flex items-center gap-3">
          <div class="flex items-center gap-1.5 text-sm font-semibold text-[#3e4947] dark:text-neutral-300">
            <Filter class="w-4 h-4" /> Filtres
          </div>
          <select 
            v-model="userCountryFilter"
            class="bg-transparent border border-[#e5e2e1] dark:border-neutral-800 rounded-[8px] py-2 px-3 pr-8 text-sm text-[#1c1b1b] dark:text-white font-semibold focus:outline-none appearance-none"
            style="background-image: url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%231c1b1b%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E'); background-repeat: no-repeat; background-position: right 12px top 50%; background-size: 8px auto;"
          >
            <option value="">Tous les Pays</option>
            <option value="Sénégal">Sénégal</option>
            <option value="Côte d'Ivoire">Côte d'Ivoire</option>
            <option value="Cameroun">Cameroun</option>
          </select>
          <select 
            class="bg-transparent border border-[#e5e2e1] dark:border-neutral-800 rounded-[8px] py-2 px-3 pr-8 text-sm text-[#1c1b1b] dark:text-white font-semibold focus:outline-none appearance-none"
            style="background-image: url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%231c1b1b%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E'); background-repeat: no-repeat; background-position: right 12px top 50%; background-size: 8px auto;"
          >
            <option value="">Toutes les Villes</option>
            <option value="Dakar">Dakar</option>
            <option value="Abidjan">Abidjan</option>
            <option value="Douala">Douala</option>
          </select>
          <select 
            v-model="userPlanFilter"
            class="bg-transparent border border-[#e5e2e1] dark:border-neutral-800 rounded-[8px] py-2 px-3 pr-8 text-sm text-[#1c1b1b] dark:text-white font-semibold focus:outline-none appearance-none"
            style="background-image: url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%231c1b1b%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E'); background-repeat: no-repeat; background-position: right 12px top 50%; background-size: 8px auto;"
          >
            <option value="">Tous les Plans</option>
            <option value="free">Gratuit</option>
            <option value="pro">Pro</option>
          </select>
        </div>
      </div>

      <!-- User records table list -->
      <div :class="`rounded-[12px] shadow-[0_4px_12px_rgba(0,0,0,0.04)] border transition-colors flex flex-col overflow-hidden ${
        theme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-[#e5e2e1] text-[#1c1b1b]'
      }`">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse min-w-[800px]">
            <thead class="bg-[#f6f3f2] dark:bg-neutral-950 border-b border-[#e5e2e1] dark:border-neutral-800">
              <tr class="text-[13px] text-[#6f7977] font-semibold">
                <th class="py-3.5 px-5">Utilisateur</th>
                <th class="py-3.5 px-5">Localisation</th>
                <th class="py-3.5 px-5 text-center">Adresses</th>
                <th class="py-3.5 px-5">Plan</th>
                <th class="py-3.5 px-5">Inscription</th>
                <th class="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="text-sm divide-y divide-[#f0eded] dark:divide-neutral-800">
              <tr v-for="user in filteredUsers" :key="user.id" class="hover:bg-[#fcf9f8] dark:hover:bg-neutral-850 transition-colors group">
                <td class="py-3 px-5">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-[#e5e2e1] dark:bg-neutral-800 text-[#3e4947] dark:text-neutral-300 font-bold flex items-center justify-center shrink-0">
                      {{ user.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() }}
                    </div>
                    <div>
                      <strong class="text-[#1c1b1b] dark:text-neutral-100 font-semibold block">{{ user.name }}</strong>
                      <span class="text-xs text-[#6f7977] dark:text-neutral-500">{{ user.email }}</span>
                    </div>
                  </div>
                </td>
                <td class="py-3 px-5">
                  <div>
                    <span class="block text-[#1c1b1b] dark:text-neutral-200">{{ user.country }}</span>
                    <span class="text-xs text-[#6f7977] dark:text-neutral-500">{{ user.city }}</span>
                  </div>
                </td>
                <td class="py-3 px-5 text-center">
                  <span class="inline-flex items-center justify-center min-w-[24px] h-6 px-2 bg-[#a2f1e6]/40 dark:bg-[#00665e]/30 text-[#004c46] dark:text-[#a2f1e6] font-semibold rounded-full text-xs">
                    {{ user.addressesCount }}
                  </span>
                </td>
                <td class="py-3 px-5">
                  <span :class="[
                    'inline-flex text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded',
                    user.plan === 'pro' 
                      ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400'
                      : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400'
                  ]">
                    {{ user.plan === 'pro' ? 'Pro' : 'Gratuit' }}
                  </span>
                </td>
                <td class="py-3 px-5 text-[#3e4947] dark:text-neutral-400">
                  {{ user.registrationDate === 'Now' ? new Date().toLocaleDateString('fr-FR', {day: '2-digit', month: 'short', year: 'numeric'}) : user.registrationDate }}
                </td>
                <td class="py-3 px-5 text-right">
                  <div class="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      @click="triggerAlert(`Reviewing citizen profile logs for ${user.name}.`)"
                      class="text-[#3e4947] dark:text-neutral-400 hover:text-[#004c46] dark:hover:text-emerald-400 p-1.5 rounded-md"
                    >
                      <Eye class="w-[18px] h-[18px]" />
                    </button>
                    <button 
                      class="text-[#3e4947] dark:text-neutral-400 hover:text-[#004c46] dark:hover:text-emerald-400 p-1.5 rounded-md"
                    >
                      <Pencil class="w-[18px] h-[18px]" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- Pagination footer -->
        <div class="border-t border-[#e5e2e1] dark:border-neutral-800 p-4 bg-[#fcf9f8] dark:bg-neutral-900 rounded-b-[12px] flex items-center justify-between">
          <span class="text-xs text-[#6f7977] dark:text-neutral-400 font-medium">Affichage 1 à {{ filteredUsers.length }} sur {{ usersList.length }} résultats</span>
          <div class="flex items-center gap-1 text-sm">
            <button class="p-1 rounded-md text-[#bec9c6] hover:bg-[#e5e2e1] dark:hover:bg-neutral-800 transition-colors" disabled>
              <ChevronLeft class="w-4 h-4" />
            </button>
            <button class="w-7 h-7 rounded-md bg-[#004c46] text-white font-bold flex items-center justify-center">1</button>
            <button class="w-7 h-7 rounded-md text-[#3e4947] dark:text-neutral-300 hover:bg-[#e5e2e1] dark:hover:bg-neutral-800 flex items-center justify-center font-medium">2</button>
            <button class="w-7 h-7 rounded-md text-[#3e4947] dark:text-neutral-300 hover:bg-[#e5e2e1] dark:hover:bg-neutral-800 flex items-center justify-center font-medium">3</button>
            <span class="w-7 h-7 flex items-center justify-center text-[#bec9c6]"><MoreHorizontal class="w-4 h-4" /></span>
            <button class="w-7 h-7 rounded-md text-[#3e4947] dark:text-neutral-300 hover:bg-[#e5e2e1] dark:hover:bg-neutral-800 flex items-center justify-center font-medium">15</button>
            <button class="p-1 rounded-md text-[#6f7977] hover:bg-[#e5e2e1] dark:hover:bg-neutral-800 transition-colors">
              <ChevronRight class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Address Registry database matching view with deletion and manually edit support -->
    <div v-if="store.activeTab === 'addresses'" class="flex flex-col gap-4 font-sans animate-fade-in text-left">
      <div>
        <h2 class="font-display font-extrabold text-lg text-emerald-600 dark:text-emerald-400">{{ t.repertoireAdresses }}</h2>
        <p class="text-xs text-neutral-500">{{ t.addressManageSub }}</p>
      </div>

      <!-- Query, country and city selectors filters -->
      <div :class="`p-4 rounded-xl border flex flex-wrap gap-4 items-center justify-between transition-colors ${
        theme === 'dark' ? 'bg-neutral-900 border-neutral-800 animate-fade-in' : 'bg-white border-neutral-200'
      }`">
        
        <div class="relative flex-1 min-w-[280px]">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 w-4 h-4" />
          <input 
            v-model="addressSearch"
            :placeholder="t.searchPlaceholder"
            class="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-800 rounded-lg pl-9 pr-3 py-2 text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        <div class="flex gap-2">
          <select 
            v-model="countryFilter"
            class="bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-800 rounded-lg py-2 px-3 text-xs font-semibold focus:outline-none text-neutral-800 dark:text-gray-250"
          >
            <option value="">{{ t.allCountries }}</option>
            <option value="cm">Cameroun</option>
            <option value="ci">Côte d'Ivoire</option>
            <option value="sn">Sénégal</option>
          </select>

          <select 
            v-model="cityFilter"
            class="bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-800 rounded-lg py-2 px-3 text-xs font-semibold focus:outline-none text-neutral-800 dark:text-gray-250"
          >
            <option value="">{{ t.allCities }}</option>
            <option value="dakar">Dakar</option>
            <option value="abidjan">Abidjan</option>
            <option value="douala">Douala</option>
          </select>
        </div>
      </div>

      <!-- Database active address entries table list -->
      <ClientOnly>
        <div :class="`border rounded-xl shadow-sm overflow-hidden transition-colors ${
          theme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'
        }`">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead class="bg-neutral-50 dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-850">
                <tr class="text-xs text-neutral-400 font-bold uppercase tracking-wider">
                  <th class="py-3 px-4 font-semibold">{{ t.addresses }}</th>
                  <th class="py-3 px-4 font-semibold">{{ t.owner }}</th>
                  <th class="py-3 px-4 font-semibold">Status</th>
                  <th class="py-3 px-4 font-semibold">{{ t.date }}</th>
                  <th class="py-3 px-4 font-semibold text-right">{{ t.actions }}</th>
                </tr>
              </thead>
              <tbody class="text-xs md:text-sm divide-y divide-neutral-100 dark:divide-neutral-800">
                <tr v-for="addr in filteredAddresses" :key="addr.id" class="hover:bg-neutral-100 dark:hover:bg-neutral-850">
                  <td class="py-3 px-4">
                    <div class="flex items-center gap-3">
                      <NuxtImg 
                        :src="addr.imageFacade || 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=100'" 
                        format="webp"
                        :alt="addr.name" 
                        class="w-10 h-10 object-cover rounded shadow-sm border border-neutral-200 shrink-0"
                      />
                      <div>
                        <strong class="text-neutral-900 dark:text-neutral-100 font-bold block">{{ addr.name }}</strong>
                        <span class="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 block">{{ addr.codePlus }}</span>
                        <span class="text-[10px] text-neutral-400 font-sans block">{{ addr.landmark }}, {{ addr.district }}, {{ addr.city }}</span>
                      </div>
                    </div>
                  </td>
                  <td class="py-3 px-4">
                    <div>
                      <strong class="block text-neutral-800 dark:text-white">{{ addr.ownerName }}</strong>
                      <span class="text-xs text-neutral-400 block">{{ addr.ownerEmail }}</span>
                    </div>
                  </td>
                  <td class="py-3 px-4">
                    <span :class="`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold leading-none ${
                      addr.status === 'Vérifié' 
                        ? 'bg-green-100 text-green-800 dark:bg-emerald-950/45 dark:text-emerald-400' 
                        : addr.status === 'En cours'
                          ? 'bg-blue-105 text-blue-800 dark:bg-blue-950/45 dark:text-blue-400'
                          : 'bg-red-100 text-red-800 dark:bg-rose-950/45 dark:text-rose-450'
                    }`">
                      <span :class="`w-1.5 h-1.5 rounded-full ${
                        addr.status === 'Vérifié' ? 'bg-green-600' : addr.status === 'En cours' ? 'bg-blue-600' : 'bg-rose-500'
                      }`" />
                      {{ addr.status === 'Vérifié' ? t.verified : addr.status === 'En cours' ? t.pending : t.attention }}
                    </span>
                  </td>
                  <td class="py-3 px-4 text-neutral-400">{{ addr.date }}</td>
                  <td class="py-3 px-4 text-right">
                    <div class="flex justify-end gap-1.5">
                      <button 
                        v-if="addr.status !== 'Vérifié'"
                        @click="() => { emit('verifyAddress', addr.id); triggerAlert(`Verified generated Plus Code ${addr.codePlus} successfully oncadaster register!`); }"
                        class="text-emerald-650 hover:bg-emerald-50 dark:hover:bg-neutral-800 p-1.5 rounded"
                        title="Verify Address"
                      >
                        <CheckCircle class="w-4 h-4" />
                      </button>
                      <button 
                        @click="addressToDelete = addr.id"
                        class="text-red-500 hover:bg-red-50 dark:hover:bg-neutral-850 p-1.5 rounded"
                        title="Delete Record"
                      >
                        <Trash2 class="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <template #fallback>
          <div class="p-8 text-center rounded-lg flex justify-center items-center">
             <span class="animate-pulse text-emerald-600 font-semibold">Chargement des adresses...</span>
          </div>
        </template>
      </ClientOnly>
    </div>

    <!-- Support Triage panel showing messages untreated count and marking as handled -->
    <div v-if="store.activeTab === 'support'" class="flex flex-col gap-4 font-sans animate-fade-in text-left">
      <div>
        <h2 class="font-display font-extrabold text-lg text-emerald-600 dark:text-emerald-400">{{ t.supportTitle }}</h2>
        <p class="text-xs text-neutral-500">{{ t.supportSub }}</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div 
          v-for="msg in supportMessages" 
          :key="msg.id" 
          :class="`p-5 rounded-xl border flex flex-col gap-3 shadow-sm relative group transition-all hover:shadow-md ${
            msg.status === 'Traité' ? 'opacity-70 grayscale-[20%]' : ''
          } ${
            theme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'
          }`"
        >
          <div class="flex justify-between items-start gap-4">
            <div class="flex items-center gap-3">
              <div v-if="msg.avatarUrl" class="w-10 h-10 rounded-full overflow-hidden border">
                <img :src="msg.avatarUrl" :alt="msg.userName" class="w-full h-full object-cover" />
              </div>
              <div v-else class="w-10 h-10 rounded-full bg-emerald-500 bg-opacity-10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                {{ msg.userName.slice(0, 2).toUpperCase() }}
              </div>
              <div>
                <strong class="text-sm font-bold block">{{ msg.userName }}</strong>
                <span class="text-xs text-neutral-400 block">{{ msg.userEmail }}</span>
              </div>
            </div>
            
            <span :class="`text-[10px] uppercase font-bold p-1 px-2.5 rounded-full ${
              msg.status === 'Traité' ? 'bg-emerald-50 text-emerald-700 font-bold border border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-400' : 'bg-rose-100 text-rose-850 dark:bg-rose-950 dark:text-rose-450 border border-rose-200'
            }`">
              {{ msg.status === 'Traité' ? t.treated : t.untreated }}
            </span>
          </div>

          <div class="space-y-1 mt-1 text-left">
            <span class="text-[10px] bg-neutral-200 dark:bg-neutral-800 text-neutral-500 font-bold px-1.5 py-0.5 rounded uppercase">
              {{ msg.type }}
            </span>
            <h4 class="text-sm font-extrabold text-neutral-900 dark:text-neutral-100">{{ msg.subject }}</h4>
            <p class="text-xs text-neutral-500 dark:text-neutral-350 leading-relaxed font-sans">{{ msg.message }}</p>
          </div>

          <div class="flex items-center justify-between border-t border-neutral-105 dark:border-neutral-800 pt-3 mt-1">
            <span class="text-[10px] text-neutral-400">{{ msg.date }}</span>
            <button
              @click="() => {
                const targetStatus = msg.status === 'Traité' ? 'Non traité' : 'Traité';
                emit('triageMessage', msg.id, targetStatus);
              }"
              :class="`text-xs font-bold py-1.5 px-3.5 rounded-lg transition-all active:scale-[0.98] ${
                msg.status === 'Traité' 
                  ? 'bg-neutral-250 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300 hover:bg-neutral-300' 
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`"
            >
              {{ msg.status === 'Traité' ? t.reopenTicket : t.markAsResolved }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Settings management panel with sliders & validation indicators -->
    <div v-if="store.activeTab === 'settings'" class="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans text-left animate-fade-in">
      
      <div class="lg:col-span-2 space-y-6">
        <section :class="`p-6 rounded-xl border flex flex-col gap-4 relative overflow-hidden transition-colors ${
          theme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'
        }`">
          <div class="absolute top-0 right-0 w-32 h-32 bg-emerald-500 bg-opacity-5 rounded-bl-full pointer-events-none"></div>
          
          <h3 class="font-display font-extrabold text-lg text-emerald-600 dark:text-emerald-400 pb-2 border-b flex items-center gap-2">
            <Sliders class="w-5 h-5 text-emerald-550" /> {{ t.systemSettingsTitle }}
          </h3>

          <div class="space-y-4">
            <div class="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-850 rounded-lg hover:border-emerald-500 transition-all">
              <div class="max-w-[80%]">
                <h4 class="text-sm font-bold text-neutral-900 dark:text-neutral-100">{{ t.strictRulesLabel }}</h4>
                <p class="text-xs text-neutral-500 mt-0.5">{{ t.strictRulesDesc }}</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  v-model="strictFormatting"
                  class="sr-only peer"
                />
                <div class="w-11 h-6 bg-neutral-300 rounded-full peer peer-focus:ring-1 peer-focus:ring-emerald-500 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600" />
              </label>
            </div>

            <div class="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-850 rounded-lg hover:border-emerald-500 transition-all">
              <div class="max-w-[80%]">
                <h4 class="text-sm font-bold text-neutral-900 dark:text-neutral-100">{{ t.autoCorrectLabel }}</h4>
                <p class="text-xs text-neutral-500 mt-0.5">{{ t.autoCorrectDesc }}</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  v-model="autoCorrect"
                  class="sr-only peer"
                />
                <div class="w-11 h-6 bg-neutral-300 rounded-full peer peer-focus:ring-1 peer-focus:ring-emerald-500 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600" />
              </label>
            </div>
          </div>

          <div class="flex flex-col gap-2 mt-2">
            <label class="text-sm font-bold text-neutral-700 dark:text-neutral-300">{{ t.confidenceThreshold }}</label>
            <div class="flex items-center gap-4">
              <input 
                type="range" 
                min="0" 
                max="100"
                v-model="validationThreshold"
                class="w-full accent-emerald-500 bg-neutral-200 dark:bg-neutral-800 h-1.5 rounded-lg cursor-pointer"
              />
              <span class="font-mono font-bold text-emerald-600 dark:text-emerald-400 w-12 text-right">{{ validationThreshold }}%</span>
            </div>
          </div>
        </section>

        <section :class="`p-6 rounded-xl border flex flex-col gap-4 transition-colors ${
          theme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200'
        }`">
          <h3 class="font-display font-extrabold text-lg text-emerald-600 dark:text-emerald-400 pb-2 border-b flex items-center gap-2">
            <KeyRound class="w-5 h-5 text-emerald-555" /> {{ t.apiManagement }}
          </h3>

          <div class="space-y-4">
            <div class="p-4 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-855 rounded-lg flex flex-col gap-2">
              <div class="flex justify-between items-center text-xs">
                <span class="text-neutral-500 font-bold">Client Production Token</span>
                <span class="bg-emerald-650 text-white font-mono p-1 py-0.5 rounded text-[10px]">Active</span>
              </div>
              <div class="flex gap-2">
                <input 
                  type="password" 
                  readonly 
                  value="sk_live_09x492019488a0" 
                  class="flex-1 bg-neutral-200 dark:bg-neutral-900 rounded px-3 py-1.5 text-xs font-mono select-all truncate border border-transparent focus:outline-none"
                />
                <button 
                  @click="handleCopyKey"
                  class="p-2 rounded bg-neutral-200 dark:bg-neutral-800 text-neutral-600 hover:text-emerald-600"
                >
                  <Copy class="w-4 h-4" />
                </button>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="flex flex-col gap-1">
                <span class="text-xs text-neutral-400 font-bold">MIN API RATE LIMITS (req/min)</span>
                <input 
                  type="number" 
                  v-model="rateLimit"
                  class="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 px-3 py-2 text-sm rounded-lg text-neutral-950 dark:text-white"
                />
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-xs text-neutral-400 font-bold">WEBHOOK TIMEOUT LIMITS (ms)</span>
                <input 
                  type="number" 
                  v-model="webhookTimeout"
                  class="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 px-3 py-2 text-sm rounded-lg text-neutral-950 dark:text-white"
                />
              </div>
            </div>
          </div>
        </section>

        <button 
          @click="handleSaveSettings"
          class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all active:scale-[0.99]"
        >
          {{ t.saveChanges }}
        </button>
      </div>

      <!-- Security log activity -->
      <div class="flex flex-col gap-6">
        <section :class="`p-5 rounded-xl border flex flex-col gap-4 shadow-sm transition-colors ${
          theme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'
        }`">
          <h3 class="font-display font-extrabold text-base text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 leading-none">
            <FolderLock class="w-5 h-5 text-emerald-555" /> {{ t.securityLogs }}
          </h3>

          <div class="divide-y divide-neutral-200 dark:divide-neutral-800 text-xs font-sans">
            <div class="py-3 flex items-start gap-2.5">
              <CheckCircle class="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <strong class="block text-neutral-900 dark:text-neutral-100">B2B Webhook Node active</strong>
                <span class="text-neutral-400 text-[10px]">Today, 10:42 AM - IP: 192.168.1.1</span>
              </div>
            </div>

            <div class="py-3 flex items-start gap-2.5">
              <CheckCircle class="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <strong class="block text-neutral-900 dark:text-neutral-100">Cadaster validation key rotated</strong>
                <span class="text-neutral-400 text-[10px]">Yesterday, 14:30 PM - System Autopilot</span>
              </div>
            </div>

            <div class="py-3 flex items-start gap-2.5">
              <AlertTriangle class="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />
              <div>
                <strong class="block text-yellow-600 dark:text-yellow-400">Failed authentication attempt triage</strong>
                <span class="text-neutral-400 text-[10px]">Oct 24, 08:15 AM - IP: 10.0.0.5</span>
              </div>
            </div>
          </div>
        </section>
      </div>

    </div>

    <!-- Custom Styled Popup Modal (Remplace les alert() natifs) -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="activeAlert" class="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <div class="absolute inset-0 bg-neutral-900/40 backdrop-blur-sm" @click="activeAlert = null"></div>
          <div class="relative bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl shadow-xl w-full max-w-sm flex flex-col items-center text-center transform transition-all scale-100">
            <div class="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
              <CheckCircle class="w-6 h-6" />
            </div>
            <h3 class="text-lg font-display font-bold text-neutral-900 dark:text-white mb-2">{{ activeAlert.title }}</h3>
            <p class="text-sm font-sans text-neutral-500 dark:text-neutral-400 mb-6">{{ activeAlert.message }}</p>
            <button @click="activeAlert = null" class="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all active:scale-[0.98]">
              Fermer
            </button>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Modale de confirmation de suppression -->
    <DeleteConfirmModal 
      :show="addressToDelete !== null" 
      @confirm="() => { if (addressToDelete) { emit('deleteAddress', addressToDelete); addressToDelete = null; } }" 
      @cancel="addressToDelete = null" 
    />

  </div>
</template>
