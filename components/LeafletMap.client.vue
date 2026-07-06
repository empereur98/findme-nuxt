<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as L from 'leaflet'

const props = defineProps<{
  lat: number
  lng: number
  zoom?: number
}>()

const emit = defineEmits<{
  (e: 'update:center', lat: number, lng: number): void
}>()

const mapContainer = ref<HTMLElement | null>(null)
let map: L.Map | null = null
let marker: L.Marker | null = null

onMounted(async () => {
  await nextTick()
  if (!mapContainer.value) return

  try {
    // Fix leaflet icon issue
    delete (L.Icon.Default.prototype as any)._getIconUrl
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    })

    map = L.map(mapContainer.value).setView([props.lat, props.lng], props.zoom || 15)

    L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
      attribution: 'Google Maps'
    }).addTo(map)

    marker = L.marker([props.lat, props.lng]).addTo(map)

    map.on('move', () => {
      const center = map!.getCenter()
      marker!.setLatLng(center)
      emit('update:center', center.lat, center.lng)
    })
    
    map.on('click', (e: L.LeafletMouseEvent) => {
      map!.panTo(e.latlng)
      marker!.setLatLng(e.latlng)
      emit('update:center', e.latlng.lat, e.latlng.lng)
    })
    
    // Invalidate size after a short delay to ensure container is fully rendered
    setTimeout(() => {
      if (map) map.invalidateSize()
    }, 100)
    
  } catch (err) {
    console.error("Error initializing Leaflet map:", err)
  }
})

watch(() => [props.lat, props.lng], ([newLat, newLng]) => {
  if (map) {
    const center = map.getCenter()
    if (Math.abs(center.lat - newLat) > 0.0001 || Math.abs(center.lng - newLng) > 0.0001) {
      map.setView([newLat, newLng], map.getZoom())
      marker?.setLatLng([newLat, newLng])
    }
  }
})

onUnmounted(() => {
  if (map) {
    map.remove()
  }
})
</script>

<template>
  <div ref="mapContainer" class="w-full h-full z-0 min-h-[300px]"></div>
</template>

<style>
@import 'leaflet/dist/leaflet.css';

.leaflet-pane {
  z-index: 10 !important;
}
.leaflet-top, .leaflet-bottom {
  z-index: 10 !important;
}
</style>
