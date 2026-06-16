<script setup lang="ts">
import { 
  MapPin, 
  Check, 
  ArrowLeft, 
  ArrowRight, 
  Camera, 
  ClipboardList, 
  UploadCloud, 
  Sparkles, 
  CheckCircle,
  AlertTriangle,
  Compass,
  Building,
  DollarSign,
  HeartCrack,
  FileCheck,
  Loader2
} from 'lucide-vue-next';
import type { Address, Language, Theme, User } from '~/types';
import { COUNTRIES } from '~/utils/data';
import confetti from 'canvas-confetti';

const props = defineProps<{
  currentUser: User;
  language: Language;
  theme: Theme;
  existingAddressesCount: number;
}>();

const emit = defineEmits<{
  (e: 'addressSaved', addr: Address): void;
  (e: 'cancel'): void;
}>();

const store = useAppStore()
const t = computed(() => store.t)
const step = ref(1);

// Address fields state
const name = ref('');
const countryCode = ref('');
const city = ref('');
const district = ref('');
const street = ref('');
const number = ref('');
const zip = ref('');
const type = ref<'Personnel' | 'Professionnel'>('Personnel');
const imageFacade = ref('');
const imageName = ref('');
const gps = ref({ lat: 14.6928, lng: -17.4467 }); // Dakar center by default
const geolocationLocked = ref(false);
const isInteractivePinMoved = ref(false);
const isLoadingGps = ref(false);

const mapIframeUrl = computed(() => {
  const lat = gps.value.lat
  const lng = gps.value.lng
  return `https://maps.google.com/maps?q=${lat},${lng}&t=&z=16&ie=UTF8&iwloc=&output=embed`
})

// Error validation states
const validationErrors = ref<string[]>([]);
const isMaxReached = computed(() => !store.addressToEdit && props.existingAddressesCount >= props.currentUser.maxAddresses);
const showUpgradeModal = ref(false);

onMounted(() => {
  if (store.addressToEdit) {
    const edit = store.addressToEdit;
    name.value = edit.name;
    countryCode.value = edit.country;
    city.value = edit.city;
    district.value = edit.district;
    street.value = edit.street;
    number.value = edit.number;
    zip.value = edit.zip || '';
    type.value = edit.type as 'Personnel' | 'Professionnel';
    imageFacade.value = edit.imageFacade || '';
    gps.value = { ...edit.gps };
    geolocationLocked.value = true;
  }
});

// Selected Country object helper
const selectedCountryObj = computed(() => COUNTRIES.find(c => c.code === countryCode.value));

const dynamicCities = ref<string[]>([]);
const availableCities = computed(() => {
  const base = selectedCountryObj.value?.cities || [];
  return Array.from(new Set([...base, ...dynamicCities.value]));
});

const handleCountryChange = (code: string) => {
  countryCode.value = code;
  dynamicCities.value = [];
  city.value = ''; // Reset city
};

const handleManualMapClick = (latOffset: number, lngOffset: number) => {
  gps.value = { 
    lat: Number((14.6928 + latOffset).toFixed(4)), 
    lng: Number((-17.4467 + lngOffset).toFixed(4)) 
  };
  isInteractivePinMoved.value = true;
  geolocationLocked.value = true;
};

const reverseGeocode = async (lat: number, lng: number) => {
  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
    const data = await response.json();
    if (data && data.address) {
      const code = data.address.country_code;
      if (code && COUNTRIES.some(c => c.code === code.toLowerCase())) {
        countryCode.value = code.toLowerCase();
      }
      
      const foundCity = data.address.city || data.address.town || data.address.village;
      if (foundCity) {
        dynamicCities.value.push(foundCity);
        setTimeout(() => { city.value = foundCity; }, 100);
      }

      const foundDistrict = data.address.suburb || data.address.neighbourhood || data.address.quarter;
      if (foundDistrict) {
        district.value = foundDistrict;
      }
    }
  } catch (error) {
    console.error('Reverse geocoding failed', error);
  }
};

const mapCenter = ref({ lat: gps.value.lat, lng: gps.value.lng });

const lockChosenPosition = () => {
  gps.value = { 
    lat: Number(mapCenter.value.lat.toFixed(5)), 
    lng: Number(mapCenter.value.lng.toFixed(5)) 
  };
  geolocationLocked.value = true;
  reverseGeocode(gps.value.lat, gps.value.lng);
  confetti({ particleCount: 30, spread: 40, colors: ['#10b981', '#34d399'] });
};

const lockCurrentLocation = () => {
  isLoadingGps.value = true;

  if (!('geolocation' in navigator)) {
    alert(store.language === 'fr' ? 'La géolocalisation n\'est pas supportée par votre navigateur.' : 'Geolocation is not supported by your browser.');
    isLoadingGps.value = false;
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      gps.value = { 
        lat: Number(position.coords.latitude.toFixed(5)), 
        lng: Number(position.coords.longitude.toFixed(5)) 
      };
      mapCenter.value = { lat: gps.value.lat, lng: gps.value.lng };
      geolocationLocked.value = true;
      isLoadingGps.value = false;
      
      reverseGeocode(gps.value.lat, gps.value.lng);
      
      // Fire light confetti to feedback success of pinpointing
      confetti({ particleCount: 30, spread: 40, colors: ['#10b981', '#34d399'] });
    },
    (error) => {
      console.error("Error getting location:", error);
      alert(store.language === 'fr' ? 'Impossible de récupérer votre position. Veuillez vérifier vos permissions.' : 'Unable to retrieve your location. Please check your permissions.');
      isLoadingGps.value = false;
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
  );
};

// Real file uploader with canvas compression
const fileInput = ref<HTMLInputElement | null>(null);

const triggerImageUpload = () => {
  fileInput.value?.click();
};

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  imageName.value = file.name;

  const reader = new FileReader();
  reader.onload = (e) => {
    const dataUrl = e.target?.result as string;
    const img = new Image();
    img.onload = () => {
      // Compression via Canvas
      const canvas = document.createElement('canvas');
      const MAX_WIDTH = 800;
      const MAX_HEIGHT = 800;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > MAX_WIDTH) {
          height *= MAX_WIDTH / width;
          width = MAX_WIDTH;
        }
      } else {
        if (height > MAX_HEIGHT) {
          width *= MAX_HEIGHT / height;
          height = MAX_HEIGHT;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        imageFacade.value = canvas.toDataURL('image/jpeg', 0.7);
      } else {
        imageFacade.value = dataUrl;
      }
    };
    img.src = dataUrl;
  };
  reader.readAsDataURL(file);
};

const generatePlusCode = () => {
  const chars = '23456789CFGHJMPQRVWX';
  const latIdx = Math.abs(Math.floor(gps.value.lat * 4)) % chars.length;
  const lngIdx = Math.abs(Math.floor(gps.value.lng * 5)) % chars.length;
  return `7C${chars[latIdx]}${chars[lngIdx]}+${chars[(latIdx + lngIdx) % chars.length]}${chars[((latIdx * lngIdx) + 3) % chars.length]}`;
};

const handleNextStep = () => {
  const errors: string[] = [];
  if (step.value === 1) {
    if (!geolocationLocked.value) {
      errors.push(store.language === 'fr' ? 'Veuillez fixer la position sur la carte ou utiliser le bouton GPS.' : 'Please pick your coordinates on mapping node.');
    }
  } else if (step.value === 2) {
    if (!name.value) errors.push(store.language === 'fr' ? 'Le nom de l\'adresse est requis.' : 'Address label required.');
    if (!countryCode.value) errors.push(store.language === 'fr' ? 'Le pays est requis.' : 'Country required.');
    if (!city.value) errors.push(store.language === 'fr' ? 'La ville est requise.' : 'City required.');
    if (!district.value) errors.push(store.language === 'fr' ? 'Le quartier est requis.' : 'District neighborhood required.');
    if (!street.value) errors.push(store.language === 'fr' ? 'Le nom de la rue est requis.' : 'Street name required.');
    if (!number.value) errors.push(store.language === 'fr' ? 'Le numéro de domicile est requis.' : 'Building number required.');
  }

  if (errors.length > 0) {
    validationErrors.value = errors;
    setTimeout(() => {
      validationErrors.value = [];
    }, 4000);
    return;
  }

  step.value++;
};

const handleSave = () => {
  const plusCode = store.addressToEdit ? store.addressToEdit.codePlus : generatePlusCode();
  const newAddress: Address = {
    id: store.addressToEdit ? store.addressToEdit.id : `ADR-${Math.floor(1000 + Math.random() * 9000)}-${type.value === 'Personnel' ? 'XX' : 'YY'}`,
    code: store.addressToEdit ? store.addressToEdit.code : `ADR-${Math.floor(1000 + Math.random() * 9000)}`,
    name: name.value,
    country: countryCode.value,
    city: city.value,
    district: district.value,
    street: street.value,
    number: number.value,
    zip: zip.value || undefined,
    gps: { ...gps.value },
    imageFacade: imageFacade.value || 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=450',
    codePlus: plusCode,
    ownerName: props.currentUser.firstName + ' ' + props.currentUser.lastName,
    ownerEmail: props.currentUser.email,
    status: store.addressToEdit ? store.addressToEdit.status : 'En cours',
    date: store.addressToEdit ? store.addressToEdit.date : new Date().toISOString().split('T')[0],
    type: type.value
  };

  emit('addressSaved', newAddress);
  
  // Celebration burst of green & charcoal confetti!
  confetti({ particleCount: 110, spread: 80, origin: { y: 0.6 } });
};
</script>

<template>
  <div class="w-full max-w-3xl mx-auto flex flex-col gap-6 p-1 md:p-6 transition-colors duration-300">
    
    <!-- Max address limit alert view -->
    <div v-if="isMaxReached" :class="`p-8 rounded-xl border max-w-lg mx-auto text-center shadow-md flex flex-col items-center gap-6 my-10 transition-colors ${
      theme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'
    }`">
      <div class="w-16 h-16 bg-rose-500 bg-opacity-10 text-rose-500 rounded-full flex items-center justify-center animate-bounce">
        <AlertTriangle class="w-10 h-10" />
      </div>
      <div class="space-y-2">
        <h2 class="font-display font-bold text-xl">
          {{ language === 'fr' ? 'Limite d\'adresses d\'origine atteinte' : 'Address Limit Count Reached' }}
        </h2>
        <p class="text-sm text-neutral-500 leading-relaxed font-sans">
          {{ language === 'fr' 
            ? `Vous avez déjà créé ${currentUser.addressesCreatedCount} adresses sur ${currentUser.maxAddresses} (maximum autorisé pour le plan de base).`
            : `You have formulated ${currentUser.addressesCreatedCount} of ${currentUser.maxAddresses} allowable limit counts for Free citizens.` }}
        </p>
      </div>
      <div class="flex gap-4">
        <button 
          @click="showUpgradeModal = true"
          class="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 px-6 rounded-lg shadow-sm transition-all active:scale-95"
        >
          {{ language === 'fr' ? 'Débloquer plus d\'adresses' : 'Unlock more addresses' }}
        </button>
        <button 
          @click="emit('cancel')"
          class="bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 font-semibold py-2.5 px-6 rounded-lg shadow-sm transition-all active:scale-95"
        >
          {{ t.cancel }}
        </button>
      </div>

      <!-- Modale Upgrade Pro -->
      <ProUpgradeModal
        :show="showUpgradeModal"
        feature-name="Adresses multiples"
        @cancel="showUpgradeModal = false"
        @upgrade="() => { showUpgradeModal = false; store.selectTab('upgrade'); }"
      />
    </div>

    <!-- Otherwise, step Wizard UI -->
    <div v-else class="flex flex-col gap-6">
      
      <!-- Header with Title & breadcrumb -->
      <div class="flex justify-between items-center pb-2 border-b border-neutral-200 dark:border-neutral-800">
        <div>
          <h1 class="font-display font-extrabold text-2xl md:text-3xl text-emerald-600 dark:text-emerald-400">
            {{ store.addressToEdit ? (language === 'fr' ? 'Modifier l\'adresse' : 'Edit Address') : t.createTitle }}
          </h1>
          <p class="text-xs text-neutral-550 font-sans mt-0.5">
            {{ step === 1 ? t.step1Sub : step === 2 ? t.step2Sub : t.step3Sub }}
          </p>
        </div>
        <button 
          @click="emit('cancel')"
          class="text-sm font-bold text-neutral-550 hover:text-emerald-650 hover:bg-neutral-100 dark:hover:bg-neutral-800 px-3 py-1.5 rounded-lg transition-colors border border-neutral-200 dark:border-neutral-800"
        >
          {{ t.cancel }}
        </button>
      </div>

      <!-- Modern Horizontal Stepper step indicators -->
      <div class="w-full flex justify-between items-center relative before:absolute before:top-1/2 before:-translate-y-1/2 before:h-[2.5px] before:w-full before:bg-neutral-200 dark:before:bg-neutral-800 before:z-[-1]">
        <!-- Step 1 marker -->
        <div class="flex flex-col items-center gap-1.5 bg-neutral-50 dark:bg-neutral-900 px-3">
          <div :class="`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
            step > 1 
              ? 'bg-emerald-600 text-white' 
              : step === 1 
                ? 'bg-emerald-600 text-white border-2 border-emerald-600 ring-4 ring-emerald-500/20' 
                : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-500 border border-neutral-300'
          }`">
            <Check v-if="step > 1" class="w-4 h-4" />
            <span v-else>1</span>
          </div>
          <span :class="`text-[11px] font-sans font-bold uppercase tracking-wider ${step === 1 ? 'text-emerald-600' : 'text-neutral-550'}`">
            Localisation
          </span>
        </div>

        <!-- Step 2 marker -->
        <div class="flex flex-col items-center gap-1.5 bg-neutral-50 dark:bg-neutral-900 px-3">
          <div :class="`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
            step > 2 
              ? 'bg-emerald-600 text-white' 
              : step === 2 
                ? 'bg-emerald-600 text-white border-2 border-emerald-600 ring-4 ring-emerald-500/20' 
                : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-500 border border-neutral-300'
          }`">
            <Check v-if="step > 2" class="w-4 h-4" />
            <span v-else>2</span>
          </div>
          <span :class="`text-[11px] font-sans font-bold uppercase tracking-wider ${step === 2 ? 'text-emerald-600' : 'text-neutral-550'}`">
            Détails
          </span>
        </div>

        <!-- Step 3 marker -->
        <div class="flex flex-col items-center gap-1.5 bg-neutral-50 dark:bg-neutral-905 px-3">
          <div :class="`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
            step === 3 
              ? 'bg-emerald-600 text-white border-2 border-emerald-800 ring-4 ring-emerald-500/20' 
              : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-550 border border-neutral-300'
          }`">
            <span>3</span>
          </div>
          <span :class="`text-[11px] font-sans font-bold uppercase tracking-wider ${step === 3 ? 'text-emerald-600' : 'text-neutral-550'}`">
            Photo & recap
          </span>
        </div>
      </div>

      <!-- Validation Error Banner alerts -->
      <div v-if="validationErrors.length > 0" class="p-4 rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-955/15 text-rose-800 dark:text-rose-400 text-sm animate-pulse flex flex-col gap-1 text-left">
        <p v-for="(err, idx) in validationErrors" :key="idx" class="font-semibold">{{ err }}</p>
      </div>

      <!-- Interactive step screens container -->
      <div :class="`rounded-xl border shadow-sm p-6 md:p-8 flex flex-col gap-6 text-left transition-colors ${
        theme === 'dark' ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'
      }`">
        
        <!-- Step 1 Layout: Map Pointer -->
        <div v-if="step === 1" class="flex flex-col gap-6 font-sans">
          <div>
            <h2 class="font-display font-extrabold text-lg text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
              <Compass class="w-5 h-5" /> {{ t.interactiveMap }}
            </h2>
            <p class="text-xs text-neutral-500 mt-1">
              {{ language === 'fr' 
                ? 'Pour simuler, choisissez un repère ou cliquez sur un bouton de coordonnées.' 
                : 'Click anywhere on the coordinate area below to manually place address beacon pin.' }}
            </p>
          </div>

          <!-- Mapping representation area -->
          <div :class="`relative w-full h-80 rounded-xl border overflow-hidden bg-neutral-100 flex flex-col justify-center items-center select-none group ${
            theme === 'dark' ? 'border-neutral-800 bg-neutral-950' : 'border-neutral-250'
          }`">
            <!-- Leaflet Map using Google Maps Tiles -->
            <ClientOnly>
              <LeafletMap 
                class="absolute inset-0 pointer-events-auto z-0 filter dark:invert dark:hue-rotate-180 dark:opacity-80"
                :lat="gps.lat" 
                :lng="gps.lng" 
                @update:center="(lat, lng) => { mapCenter.lat = lat; mapCenter.lng = lng }"
              />
            </ClientOnly>

            <div class="absolute top-4 left-4 p-2 py-1 rounded bg-white/90 dark:bg-black/70 backdrop-blur-sm text-xs font-mono font-bold text-neutral-800 dark:text-white z-10 shadow-sm border border-neutral-200 dark:border-neutral-700">
              Interactive Grid • Dakar Regional Node
            </div>

          </div>

          <!-- Coordinates Displays -->
          <div class="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-950 rounded-lg border border-neutral-200 dark:border-neutral-800">
            <div class="flex items-center gap-2">
              <Compass class="w-4 h-4 text-neutral-400 shrink-0" />
              <span class="font-mono text-xs md:text-sm text-neutral-700 dark:text-neutral-300">
                Latitude: <strong class="text-emerald-600 dark:text-emerald-400">{{ gps.lat }}</strong> • Longitude: <strong class="text-emerald-600 dark:text-emerald-400">{{ gps.lng }}</strong>
              </span>
            </div>
            <span :class="`text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1 ${
              geolocationLocked 
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400' 
                : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-450 animate-pulse'
            }`">
              <Check v-if="geolocationLocked" class="w-3.5 h-3.5" />
              <span>{{ geolocationLocked ? 'Locked' : 'Awaiting pin fix...' }}</span>
            </span>
          </div>

          <!-- Action triggers -->
          <div class="flex flex-col gap-3">
            <button 
              type="button"
              @click="lockChosenPosition"
              class="w-full h-12 bg-neutral-900 hover:bg-black dark:bg-neutral-800 dark:hover:bg-neutral-700 text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-all active:scale-[0.99] shadow-md"
            >
              <MapPin class="w-5 h-5" />
              <span>{{ language === 'fr' ? 'Valider la position choisie' : 'Validate chosen position' }}</span>
            </button>
            <button 
              type="button"
              @click="lockCurrentLocation"
              :disabled="isLoadingGps"
              class="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-all active:scale-[0.99] disabled:opacity-50"
            >
              <Loader2 v-if="isLoadingGps" class="w-5 h-5 animate-spin" />
              <Compass v-else class="w-5 h-5" />
              <span>{{ t.useCurrentPos }}</span>
            </button>
            <p v-if="geolocationLocked" class="text-xs text-emerald-600 dark:text-emerald-450 text-center font-semibold">
              ✓ {{ t.geolocationSuccess }}
            </p>
          </div>
        </div>

        <!-- Step 2: Form Fields details -->
        <div v-if="step === 2" class="flex flex-col gap-6">
          <div>
            <h2 class="font-display font-extrabold text-lg text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
              <Building class="w-5 h-5" /> {{ language === 'fr' ? 'Détails du domicile' : 'Cadaster Details' }}
            </h2>
            <p class="text-xs text-neutral-500 mt-1">
              {{ t.detailsSub }}
            </p>
          </div>

          <form @submit.prevent class="grid grid-cols-1 md:grid-cols-2 gap-4 font-sans">
            <!-- Country Selection -->
            <div class="flex flex-col gap-1.5 text-left">
              <label class="text-sm font-bold text-neutral-700 dark:text-neutral-300">
                {{ language === 'fr' ? 'Pays' : 'Country' }}
              </label>
              <select 
                :value="countryCode"
                @change="handleCountryChange(($event.target as HTMLSelectElement).value)"
                class="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm text-neutral-900 dark:text-white shrink-0"
              >
                <option value="">{{ t.selectCountry }}</option>
                <option v-for="c in COUNTRIES" :key="c.code" :value="c.code">
                  {{ language === 'fr' ? c.nameFr : c.nameEn }}
                </option>
              </select>
            </div>

            <!-- Dynamic City Selection -->
            <div class="flex flex-col gap-1.5 text-left">
              <label class="text-sm font-bold text-neutral-700 dark:text-neutral-300">
                {{ language === 'fr' ? 'Ville' : 'City' }}
              </label>
              <select 
                v-model="city"
                :disabled="!countryCode"
                class="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm text-neutral-900 dark:text-white disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <option value="">{{ t.selectCity }}</option>
                <option v-for="c in availableCities" :key="c" :value="c">{{ c }}</option>
              </select>
            </div>

            <!-- District Quartier field -->
            <div class="flex flex-col gap-1.5 text-left col-span-1 md:col-span-2">
              <label class="text-sm font-bold text-neutral-700 dark:text-neutral-300">
                {{ t.district }}
              </label>
              <input 
                type="text"
                required
                v-model="district"
                placeholder="Ex: Riviera 3, Ouakam, Allées de l'Europe..."
                class="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm text-neutral-900 dark:text-white"
              />
            </div>

            <!-- Street Rue field -->
            <div class="flex flex-col gap-1.5 text-left col-span-1 md:col-span-2">
              <label class="text-sm font-bold text-neutral-700 dark:text-neutral-300">
                {{ t.street }}
              </label>
              <input 
                type="text"
                required
                v-model="street"
                placeholder="Ex: Rue des Jardins, Boulevard de la Renaissance, etc."
                class="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm text-neutral-900 dark:text-white"
              />
            </div>

            <!-- House building number and optionally ZIP -->
            <div class="flex flex-col gap-1.5 text-left">
              <label class="text-sm font-bold text-neutral-700 dark:text-neutral-300">
                {{ t.number }}
              </label>
              <input 
                type="text"
                required
                v-model="number"
                placeholder="Ex: 42, 11B..."
                class="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm text-neutral-900 dark:text-white"
              />
            </div>

            <div class="flex flex-col gap-1.5 text-left">
              <label class="text-sm font-bold text-neutral-700 dark:text-neutral-300">
                {{ t.postalCode }}
              </label>
              <input 
                type="text"
                v-model="zip"
                placeholder="Ex: BP 10080, ZIP 40220"
                class="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm text-neutral-900 dark:text-white"
              />
            </div>

            <!-- Custom Selector for usage Personnel vs Professionnel -->
            <div class="flex flex-col gap-1.5 text-left col-span-1 md:col-span-2">
              <label class="text-sm font-bold text-neutral-700 dark:text-neutral-300">
                {{ t.addressType }}
              </label>
              <div class="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  @click="type = 'Personnel'"
                  :class="`p-3 rounded-lg border text-sm font-semibold transition-all ${
                    type === 'Personnel' 
                      ? 'border-emerald-650 bg-emerald-500 bg-opacity-5 text-emerald-600 dark:text-emerald-400' 
                      : 'border-neutral-200 dark:border-neutral-800 text-neutral-500 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                  }`"
                >
                  {{ t.addressTypePersonal }}
                </button>
                <button
                  type="button"
                  @click="type = 'Professionnel'"
                  :class="`p-3 rounded-lg border text-sm font-semibold transition-all ${
                    type === 'Professionnel' 
                      ? 'border-emerald-655 bg-emerald-500 bg-opacity-5 text-emerald-600 dark:text-emerald-400' 
                      : 'border-neutral-200 dark:border-neutral-800 text-neutral-500 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                  }`"
                >
                  {{ t.addressTypeBiz }}
                </button>
              </div>
            </div>

            <!-- Address Title summary label -->
            <div class="flex flex-col gap-1.5 text-left col-span-1 md:col-span-2">
              <label class="text-sm font-bold text-neutral-700 dark:text-neutral-300">
                {{ t.addressName }}
              </label>
              <input 
                type="text"
                required
                v-model="name"
                placeholder="Ex: Villa Amina Ouakam, Bureau Plateau Principal, Bâtiment C"
                class="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-800 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm text-neutral-900 dark:text-white"
              />
            </div>
          </form>
        </div>

        <!-- Step 3: Photo & Summary recap -->
        <div v-if="step === 3" class="grid grid-cols-1 md:grid-cols-2 gap-6 items-start font-sans">
          <!-- Upload Area -->
          <div class="flex flex-col gap-4">
            <div>
              <h2 class="font-display font-extrabold text-lg text-emerald-600 dark:text-emerald-400 flex items-center gap-2 leading-none">
                <Camera class="w-5 h-5" /> {{ t.imageLabel }}
              </h2>
              <p class="text-xs text-neutral-500 mt-1 leading-relaxed">
                {{ language === 'fr' 
                  ? 'Une photo claire de l\'extérieur permet aux livreurs de vous repérer instantanément.' 
                  : 'A clear photo of your building exterior helps emergency operators locate you, reducing response lag.' }}
              </p>
            </div>

            <div 
              @click="triggerImageUpload"
              class="border-2 border-dashed border-neutral-300 dark:border-neutral-800 hover:border-emerald-500 rounded-xl flex flex-col items-center justify-center p-8 bg-neutral-50 dark:bg-neutral-950 transition-all cursor-pointer min-h-[220px] text-center shadow-inner group"
            >
              <input type="file" ref="fileInput" @change="handleFileUpload" accept="image/*" class="hidden" />
              <div v-if="imageFacade" class="w-full h-full flex flex-col items-center gap-2">
                <NuxtImg 
                  :src="imageFacade" 
                  format="webp"
                  alt="Uploaded preview" 
                  class="w-36 h-28 object-cover rounded-lg shadow-md border border-neutral-200"
                />
                <p class="text-xs font-bold text-emerald-600 dark:text-emerald-400 truncate max-w-[200px]">{{ imageName }}</p>
                <p class="text-[10px] text-neutral-400">Click to upload another picture</p>
              </div>
              <div v-else class="flex flex-col items-center">
                <UploadCloud class="w-12 h-12 text-neutral-400 group-hover:text-emerald-500 transition-colors mb-2 animate-pulse" />
                <p class="text-sm font-bold text-neutral-700 dark:text-neutral-200">
                  {{ t.imageDragDesc }}
                </p>
                <p class="text-xs text-neutral-400 mt-1">
                  {{ t.imageClickBrowse }}
                </p>
              </div>
            </div>
          </div>

          <!-- Summary list recap -->
          <div class="flex flex-col gap-4">
            <div>
              <h2 class="font-display font-extrabold text-lg text-emerald-600 dark:text-emerald-400 flex items-center gap-2 leading-none">
                <ClipboardList class="w-5 h-5" /> {{ t.summaryTitle }}
              </h2>
              <p class="text-xs text-neutral-500 mt-1">
                Review calculated digital values before registration.
              </p>
            </div>

            <div class="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-850 rounded-xl overflow-hidden shadow-inner p-4 space-y-4">
              <!-- Grid preview mini -->
              <div class="w-full h-28 bg-neutral-200 dark:bg-neutral-900 rounded-lg overflow-hidden relative border border-neutral-100 dark:border-neutral-800">
                <div class="absolute inset-0 pointer-events-none opacity-20">
                  <svg class="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="100" cy="50" r="40" fill="none" stroke="#10b981" stroke-width="1" />
                    <line x1="0" y1="56" x2="300" y2="56" stroke="#000" stroke-width="0.8" />
                    <line x1="140" y1="0" x2="140" y2="120" stroke="#000" stroke-width="0.8" />
                  </svg>
                </div>
                <div class="absolute inset-0 flex items-center justify-center">
                  <MapPin class="w-8 h-8 text-emerald-500 drop-shadow-md fill-emerald-500 animate-pulse" />
                </div>
                <div class="absolute bottom-2 left-2 p-1 py-0.5 rounded bg-black bg-opacity-70 text-[9px] font-mono font-semibold text-white">
                  Lat: {{ gps.lat }} • Lng: {{ gps.lng }}
                </div>
              </div>

              <div class="space-y-2 text-xs divide-y divide-neutral-200 dark:divide-neutral-800">
                <div class="flex justify-between items-center py-1.5">
                  <span class="text-neutral-400 font-medium">{{ t.addressName }}</span>
                  <strong class="text-neutral-900 dark:text-neutral-100">{{ name || 'Villa Amina' }}</strong>
                </div>
                <div class="flex justify-between items-center py-1.5">
                  <span class="text-neutral-400 font-medium">Usage Secteur</span>
                  <span class="text-[10px] bg-emerald-500 bg-opacity-10 text-emerald-600 dark:text-emerald-400 font-bold px-2 py-0.5 rounded-full uppercase">
                    {{ type }}
                  </span>
                </div>
                <div class="flex justify-between items-start py-1.5 gap-4">
                  <span class="text-neutral-400 font-medium shrink-0">Territoire localisé</span>
                  <strong class="text-neutral-900 dark:text-neutral-100 text-right font-sans">
                    {{ number }}, {{ street }}, {{ district }}, {{ city }} ({{ countryCode.toUpperCase() }})
                  </strong>
                </div>
                <div class="flex justify-between items-center py-1.5 font-mono text-sm pt-2">
                  <span class="text-neutral-400 font-sans font-medium text-xs">Generated Code Plus</span>
                  <span class="font-extrabold text-emerald-600 dark:text-emerald-400 tracking-wider">{{ generatePlusCode() }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      <!-- Control Buttons Footer stepper progress triggers -->
      <div class="flex justify-between items-center gap-4 mt-2">
        <button 
          v-if="step > 1"
          @click="step--"
          class="flex items-center gap-1.5 text-sm font-semibold text-emerald-600 border-2 border-emerald-650 rounded-lg px-5 py-2.5 hover:bg-neutral-150 dark:hover:bg-neutral-800 transition-all active:scale-95 shadow-sm"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>{{ t.back }}</span>
        </button>
        <div v-else />

        <button 
          @click="step === 3 ? handleSave() : handleNextStep()"
          class="flex items-center gap-1.5 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg px-6 py-2.5 transition-all active:scale-[0.99] shadow-md ml-auto"
        >
          <span>{{ step === 3 ? t.generateButton : t.next }}</span>
          <ArrowRight v-if="step < 3" class="w-4 h-4" />
          <Sparkles v-else class="w-4 h-4 fill-white" />
        </button>
      </div>

    </div>

  </div>
</template>
