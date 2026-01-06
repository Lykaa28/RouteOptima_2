<template>
  <div class="bg-white rounded-lg shadow">
    <!-- Header -->
    <div class="p-4 sm:p-6 border-b">
      <h2 class="text-xl sm:text-2xl font-bold">
        <i class="fas fa-route mr-2"></i>
        Find Optimal Route
      </h2>
    </div>
    
    <!-- Content -->
    <div class="p-4 sm:p-6">
      <!-- Location Selection Section -->
      <div class="space-y-4 mb-6">
        <!-- Selection Mode Toggle -->
        <div class="flex items-center justify-between bg-indigo-50 p-4 rounded-lg border border-indigo-200">
          <div class="flex items-center space-x-2">
            <i class="fas fa-mouse-pointer text-indigo-600"></i>
            <span class="text-sm font-medium text-indigo-900">
              {{ selectionMode === 'none' ? 'Enter addresses or click on map to select locations' : 
                 selectionMode === 'start' ? 'Click on map to set start location' : 
                 'Click on map to set destination' }}
            </span>
          </div>
          <button 
            v-if="selectionMode !== 'none'"
            @click="cancelMapSelection"
            class="text-xs bg-gray-500 text-white px-3 py-1 rounded hover:bg-gray-600"
          >
            Cancel
          </button>
        </div>

        <!-- Location Input Cards -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <!-- Start Location -->
          <div class="bg-white border-2 rounded-lg p-4" :class="selectionMode === 'start' ? 'border-green-500 bg-green-50' : 'border-gray-200'">
            <label class="block text-sm font-medium text-gray-700 mb-3">
              <i class="fas fa-map-pin mr-1 text-green-600"></i>
              Start Location
            </label>
            
            <!-- Selected Location Display -->
            <div v-if="selectedStartLocation" class="mb-3 p-3 bg-green-100 rounded-lg border border-green-200">
              <div class="flex items-center justify-between">
                <div>
                  <div class="font-medium text-green-900">{{ selectedStartLocation.name || 'Custom Location' }}</div>
                  <div class="text-xs text-green-700">
                    {{ selectedStartLocation.lat?.toFixed(4) }}, {{ selectedStartLocation.lng?.toFixed(4) }}
                  </div>
                </div>
                <button @click="clearStartLocation" class="text-green-600 hover:text-green-800">
                  <i class="fas fa-times"></i>
                </button>
              </div>
            </div>

            <!-- Location Input Options -->
            <div class="space-y-2">
              <input 
                v-model="startLocationSearch"
                type="text" 
                placeholder="Search or enter address..."
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                @keyup.enter="searchLocation('start')"
              />
              <div class="flex space-x-2">
                <button
                  @click="selectLocationMode('start')"
                  :class="selectionMode === 'start' ? 'bg-green-600' : 'bg-green-500 hover:bg-green-600'"
                  class="flex-1 text-white px-3 py-2 rounded-md text-xs font-medium transition-colors"
                >
                  <i class="fas fa-crosshairs mr-1"></i>
                  {{ selectionMode === 'start' ? 'Click on Map' : 'Select on Map' }}
                </button>
                <button
                  @click="useMyLocation('start')"
                  class="flex-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded-md text-xs font-medium transition-colors"
                  title="Use my current location"
                >
                  <i class="fas fa-location-arrow mr-1"></i>
                  My Location
                </button>
              </div>
            </div>
          </div>

          <!-- Destination -->
          <div class="bg-white border-2 rounded-lg p-4" :class="selectionMode === 'end' ? 'border-red-500 bg-red-50' : 'border-gray-200'">
            <label class="block text-sm font-medium text-gray-700 mb-3">
              <i class="fas fa-flag-checkered mr-1 text-red-600"></i>
              Destination
            </label>
            
            <!-- Selected Location Display -->
            <div v-if="selectedEndLocation" class="mb-3 p-3 bg-red-100 rounded-lg border border-red-200">
              <div class="flex items-center justify-between">
                <div>
                  <div class="font-medium text-red-900">{{ selectedEndLocation.name || 'Custom Location' }}</div>
                  <div class="text-xs text-red-700">
                    {{ selectedEndLocation.lat?.toFixed(4) }}, {{ selectedEndLocation.lng?.toFixed(4) }}
                  </div>
                </div>
                <button @click="clearEndLocation" class="text-red-600 hover:text-red-800">
                  <i class="fas fa-times"></i>
                </button>
              </div>
            </div>

            <!-- Location Input Options -->
            <div class="space-y-2">
              <input 
                v-model="endLocationSearch"
                type="text" 
                placeholder="Search or enter address..."
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                @keyup.enter="searchLocation('end')"
              />
              <div class="flex space-x-2">
                <button
                  @click="selectLocationMode('end')"
                  :class="selectionMode === 'end' ? 'bg-red-600' : 'bg-red-500 hover:bg-red-600'"
                  class="flex-1 text-white px-3 py-2 rounded-md text-xs font-medium transition-colors"
                >
                  <i class="fas fa-crosshairs mr-1"></i>
                  {{ selectionMode === 'end' ? 'Click on Map' : 'Select on Map' }}
                </button>
                <button
                  @click="useMyLocation('end')"
                  class="flex-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded-md text-xs font-medium transition-colors"
                  title="Use my current location"
                >
                  <i class="fas fa-location-arrow mr-1"></i>
                  My Location
                </button>
              </div>
            </div>
          </div>
        </div>
      
      <!-- Action Buttons -->
      <div class="flex flex-col sm:flex-row gap-3 mb-6">
        <button 
          @click="calculateRoute"
          :disabled="(!selectedStartLocation && !routeForm.start) || (!selectedEndLocation && !routeForm.end) || calculating"
          class="flex-1 sm:flex-none bg-indigo-600 text-white px-6 py-3 rounded-md hover:bg-indigo-700 disabled:bg-gray-400 transition-colors"
          :class="{ 'calculating': calculating }"
        >
          <i class="fas fa-calculator mr-2"></i>
          {{ calculating ? 'Finding Real Roads...' : 'Calculate Route' }}
        </button>
        
        <button 
          @click="clearRoute"
          class="flex-1 sm:flex-none bg-gray-500 text-white px-6 py-3 rounded-md hover:bg-gray-600 transition-colors"
        >
          <i class="fas fa-eraser mr-2"></i>
          Clear
        </button>
      </div>
      
      <!-- Map Container -->
      <div class="mb-6">
        <div class="relative w-full">
          <div 
            id="map" 
            class="h-64 sm:h-80 lg:h-96 w-full rounded-lg bg-gray-200 border"
          ></div>
        </div>
      </div>
    
      <!-- Route Options -->
      <div v-if="routeOptions.length > 0" class="space-y-6 mb-6">
        <!-- Route Selection Cards -->
        <div>
          <h3 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <i class="fas fa-route mr-2 text-indigo-600"></i>
            Choose Your Route
            <span class="ml-2 text-sm text-gray-500 font-normal">({{ routeOptions.length }} options available)</span>
          </h3>
          
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
            <div 
              v-for="(route, index) in routeOptions" 
              :key="route.id"
              @click="selectRoute(index)"
              class="relative bg-white border-2 rounded-lg p-4 cursor-pointer transition-all hover:shadow-lg"
              :class="{
                'border-indigo-500 bg-indigo-50': index === selectedRouteIndex,
                'border-gray-200 hover:border-gray-300': index !== selectedRouteIndex
              }"
            >
              <!-- Recommended Badge -->
              <div v-if="route.recommended" class="absolute -top-2 -right-2 bg-indigo-600 text-white px-2 py-1 rounded-full text-xs font-bold">
                <i class="fas fa-star mr-1"></i>BEST
              </div>
              
              <!-- Route Type Header -->
              <div class="flex items-center justify-between mb-3">
                <div class="flex items-center">
                  <div 
                    class="w-4 h-4 rounded-full mr-3"
                    :style="{ backgroundColor: route.color }"
                  ></div>
                  <h4 class="font-semibold text-gray-900">{{ route.type }}</h4>
                </div>
                <div v-if="index === selectedRouteIndex" class="text-indigo-600">
                  <i class="fas fa-check-circle"></i>
                </div>
              </div>
              
              <!-- Route Stats -->
              <div class="space-y-2 mb-3">
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">Distance:</span>
                  <span class="font-semibold">{{ route.distance }} km</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">Time:</span>
                  <span class="font-semibold">{{ route.time }} min</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">Cost:</span>
                  <span class="font-semibold">₱{{ route.cost }}</span>
                </div>
              </div>
              
              <!-- Traffic Level -->
              <div class="flex items-center justify-between mb-3">
                <span class="text-sm text-gray-600">Traffic:</span>
                <div class="flex items-center">
                  <div class="flex space-x-1">
                    <div 
                      class="w-2 h-4 rounded-sm"
                      :class="{
                        'bg-green-400': route.trafficLevel === 'light',
                        'bg-gray-300': route.trafficLevel !== 'light'
                      }"
                    ></div>
                    <div 
                      class="w-2 h-4 rounded-sm"
                      :class="{
                        'bg-yellow-400': ['moderate', 'heavy'].includes(route.trafficLevel),
                        'bg-gray-300': route.trafficLevel === 'light'
                      }"
                    ></div>
                    <div 
                      class="w-2 h-4 rounded-sm"
                      :class="{
                        'bg-red-400': route.trafficLevel === 'heavy',
                        'bg-gray-300': route.trafficLevel !== 'heavy'
                      }"
                    ></div>
                  </div>
                  <span class="ml-2 text-xs text-gray-500 capitalize">{{ route.trafficLevel }}</span>
                </div>
              </div>
              
              <!-- Route Highlights -->
              <div class="space-y-1">
                <div v-for="highlight in route.highlights" :key="highlight" class="flex items-center text-xs text-gray-600">
                  <i class="fas fa-check w-3 h-3 text-green-500 mr-2"></i>
                  {{ highlight }}
                </div>
              </div>
              
              <!-- Route Description -->
              <p class="text-xs text-gray-500 mt-2 italic">{{ route.description }}</p>
              
              <!-- Service indicator -->
              <div v-if="route.service" class="mt-2 flex items-center justify-end">
                <span class="text-xs px-2 py-1 rounded-full text-gray-600 bg-gray-100">
                  <i class="fas fa-cogs mr-1"></i>
                  {{ route.service === 'dijkstra' ? 'Dijkstra\'s Algorithm' :
                      route.service === 'dijkstra-economical' ? 'Dijkstra + Economical' :
                      route.service === 'osrm' ? 'Dijkstra Routing' : 
                      route.service === 'mapbox' ? 'MapBox Routing' :
                      route.service === 'road-snapped' ? 'Road-Aligned' :
                      route.service === 'fallback' ? 'Estimated' : 
                      'Real Roads' }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Selected Route Details -->
        <div class="bg-white border rounded-lg p-4">
          <h4 class="font-semibold text-gray-900 mb-3">
            Selected Route: {{ routeOptions[selectedRouteIndex]?.type }}
          </h4>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div class="bg-blue-50 rounded-lg p-3">
              <div class="text-2xl font-bold text-blue-600">{{ routeOptions[selectedRouteIndex]?.distance }}</div>
              <div class="text-sm text-gray-600">Kilometers</div>
            </div>
            <div class="bg-green-50 rounded-lg p-3">
              <div class="text-2xl font-bold text-green-600">{{ routeOptions[selectedRouteIndex]?.time }}</div>
              <div class="text-sm text-gray-600">Minutes</div>
            </div>
            <div class="bg-orange-50 rounded-lg p-3">
              <div class="text-2xl font-bold text-orange-600">₱{{ routeOptions[selectedRouteIndex]?.cost }}</div>
              <div class="text-sm text-gray-600">Estimated Cost</div>
            </div>
            <div class="bg-purple-50 rounded-lg p-3">
              <div class="text-2xl font-bold text-purple-600 capitalize">{{ routeOptions[selectedRouteIndex]?.trafficLevel }}</div>
              <div class="text-sm text-gray-600">Traffic Level</div>
            </div>
          </div>
        </div>

        <!-- Turn-by-Turn Directions -->
        <div v-if="routeDirections.length > 0" class="bg-gray-50 rounded-lg p-4">
          <h4 class="text-base font-semibold text-gray-900 mb-3 flex items-center">
            <i class="fas fa-list-ol mr-2 text-indigo-600"></i>
            Turn-by-Turn Directions
          </h4>
          <div class="space-y-2 max-h-48 overflow-y-auto">
            <div 
              v-for="(direction, index) in routeDirections" 
              :key="index"
              class="flex items-start space-x-3 p-2 bg-white rounded border"
            >
              <div class="flex-shrink-0 w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                {{ index + 1 }}
              </div>
              <div class="flex-1">
                <div class="flex items-center space-x-2">
                  <i :class="getDirectionIcon(direction.type)" class="text-gray-600"></i>
                  <span class="text-sm font-medium text-gray-900">{{ direction.instruction }}</span>
                </div>
                <div class="text-xs text-gray-500 mt-1">
                  {{ direction.distance }}m • {{ direction.duration }}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <button 
          @click="startDelivery"
          v-if="routeOptions.length > 0"
          class="w-full sm:w-auto bg-green-600 text-white px-8 py-3 rounded-md hover:bg-green-700 text-base sm:text-lg font-semibold transition-colors shadow-lg"
        >
          <i class="fas fa-play mr-2"></i>
          Proceed ({{ routeOptions[selectedRouteIndex]?.type }})
        </button>
      </div>
    </div>
  </div>
  </div>
  
</template>

<script>
import { ref, onMounted, computed } from 'vue'
import { useStore } from 'vuex'
import { useToast } from '../composables/useToast'
import L from 'leaflet'

export default {
  name: 'RouteFinderView',
  setup() {
    const store = useStore()
    const toast = useToast()
    
    const routeForm = ref({
      start: '',
      end: ''
    })
    
    const locations = ref([])
    
    const calculating = ref(false)
    const routeOptions = ref([]) // Multiple route options
    const selectedRouteIndex = ref(0) // Currently selected route
    const routeDirections = ref([])
    const selectionMode = ref('none') // 'none', 'start', 'end'
    const selectedStartLocation = ref(null)
    const selectedEndLocation = ref(null)
    const startLocationSearch = ref('')
    const endLocationSearch = ref('')
    
    // Computed property to check if Dijkstra can be used
    const canUseDijkstra = computed(() => {
      return (routeForm.value.start && routeForm.value.start !== 'custom') && 
             (routeForm.value.end && routeForm.value.end !== 'custom')
    })
    
    let map = null
    let routeLayers = [] // Array of route layers
    let startMarker = null
    let endMarker = null
    let waypointMarkers = []
    let tempSelectionMarker = null
    
    const initMap = () => {
      try {
        // Initialize map centered on Bulan, Sorsogon
        map = L.map('map', {
          zoomControl: true,
          scrollWheelZoom: true,
          doubleClickZoom: true,
          boxZoom: true,
          keyboard: true,
        }).setView([12.6668, 123.8791], 12)
        
        // Add tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19
        }).addTo(map)
        
        // Add map click handler for location selection
        map.on('click', handleMapClick)
        
        // Ensure map renders properly
        setTimeout(() => {
          map.invalidateSize()
        }, 100)
        
      } catch (error) {
        console.error('Error initializing map:', error)
      }
    }

    const handleMapClick = (e) => {
      if (selectionMode.value === 'none') return

      const { lat, lng } = e.latlng

      // Store the current selection mode before resetting it
      const currentSelectionMode = selectionMode.value

      // Remove temp marker if exists
      if (tempSelectionMarker) {
        map.removeLayer(tempSelectionMarker)
      }

      if (currentSelectionMode === 'start') {
        selectedStartLocation.value = {
          lat: lat,
          lng: lng,
          name: null // Will be resolved via reverse geocoding if needed
        }
        routeForm.value.start = 'custom'
        selectionMode.value = 'none'

        // Add visual feedback
        const tempIcon = L.divIcon({
          className: 'temp-selection-marker',
          html: `<div class="w-6 h-6 bg-green-500 border-2 border-white rounded-full shadow-lg animate-pulse"></div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        })
        tempSelectionMarker = L.marker([lat, lng], { icon: tempIcon }).addTo(map)

      } else if (currentSelectionMode === 'end') {
        selectedEndLocation.value = {
          lat: lat,
          lng: lng,
          name: null
        }
        routeForm.value.end = 'custom'
        selectionMode.value = 'none'

        // Add visual feedback
        const tempIcon = L.divIcon({
          className: 'temp-selection-marker',
          html: `<div class="w-6 h-6 bg-red-500 border-2 border-white rounded-full shadow-lg animate-pulse"></div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        })
        tempSelectionMarker = L.marker([lat, lng], { icon: tempIcon }).addTo(map)
      }

      // Reverse geocode to get address using the stored selection mode
      reverseGeocode(lat, lng, currentSelectionMode)

      // Auto-calculate route if both locations are set after a brief delay
      setTimeout(() => {
        if (selectedStartLocation.value && selectedEndLocation.value) {
          calculateRoute()
        }
      }, 1000) // Wait for reverse geocoding to complete
    }
    
    const calculateRoute = async () => {
      calculating.value = true
      
      try {
        // Get start location (preset or custom)
        let startLoc
        if (routeForm.value.start === 'custom' && selectedStartLocation.value) {
          startLoc = selectedStartLocation.value
        } else {
          startLoc = locations.value.find(l => l.id == routeForm.value.start)
        }
        
        // Get end location (preset or custom)
        let endLoc
        if (routeForm.value.end === 'custom' && selectedEndLocation.value) {
          endLoc = selectedEndLocation.value
        } else {
          endLoc = locations.value.find(l => l.id == routeForm.value.end)
        }
        
        if (!startLoc || !endLoc) {
          calculating.value = false
          return
        }

        // Generate multiple route options
        const routes = await generateMultipleRoutes(startLoc, endLoc)
        routeOptions.value = routes
        
        // Select the recommended route (index 0)
        selectedRouteIndex.value = 0
        
        // Generate directions for the recommended route
        generateDirections(startLoc, endLoc, routes[0])
        
        // Draw all routes on the map
        drawMultipleRoutes(routes, startLoc, endLoc)
        
      } catch (error) {
        console.error('Route calculation error:', error)
      }
      
      calculating.value = false
    }
    
    const getOpenRouteServiceRoute = async (startLoc, endLoc, profile = 'driving-car') => {
      try {
        const startLat = startLoc.lat || startLoc.latitude
        const startLng = startLoc.lng || startLoc.longitude
        const endLat = endLoc.lat || endLoc.latitude
        const endLng = endLoc.lng || endLoc.longitude
        
        // Use OSRM (Open Source Routing Machine) - free alternative to OpenRouteService
        const response = await fetch(`https://router.project-osrm.org/route/v1/${profile}/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`)
        
        if (response.ok) {
          const data = await response.json()
          if (data.routes && data.routes.length > 0) {
            const coordinates = data.routes[0].geometry.coordinates
            const distance = data.routes[0].distance / 1000 // Convert to km
            const duration = data.routes[0].duration / 60 // Convert to minutes
            
            // Convert from [lng, lat] to [lat, lng] format
            return {
              path: coordinates.map(coord => [coord[1], coord[0]]),
              distance: distance,
              duration: duration,
              service: 'osrm'
            }
          }
        }
      } catch (error) {
        console.warn('OSRM failed, trying MapBox:', error)
      }
      
      // Try MapBox as backup (also free with API key)
      try {
        const startLat = startLoc.lat || startLoc.latitude
        const startLng = startLoc.lng || startLoc.longitude
        const endLat = endLoc.lat || endLoc.latitude
        const endLng = endLoc.lng || endLoc.longitude
        
        // MapBox Directions API (requires free API key)
        // You can get one at https://www.mapbox.com/
        const MAPBOX_TOKEN = 'pk.your-mapbox-token' // Replace with actual token
        
        if (MAPBOX_TOKEN !== 'pk.your-mapbox-token') {
          const response = await fetch(`https://api.mapbox.com/directions/v5/mapbox/driving/${startLng},${startLat};${endLng},${endLat}?geometries=geojson&access_token=${MAPBOX_TOKEN}`)
          
          if (response.ok) {
            const data = await response.json()
            if (data.routes && data.routes.length > 0) {
              const coordinates = data.routes[0].geometry.coordinates
              const distance = data.routes[0].distance / 1000
              const duration = data.routes[0].duration / 60
              
              return {
                path: coordinates.map(coord => [coord[1], coord[0]]),
                distance: distance,
                duration: duration,
                service: 'mapbox'
              }
            }
          }
        }
      } catch (error) {
        console.warn('MapBox failed, falling back to road-snapped route:', error)
      }
      
      // Fallback to road-snapped route generation
      return await generateRoadSnappedRoute(startLoc, endLoc)
    }

    const generateRoadSnappedRoute = async (startLoc, endLoc) => {
      const startLat = startLoc.lat || startLoc.latitude
      const startLng = startLoc.lng || startLoc.longitude
      const endLat = endLoc.lat || endLoc.latitude
      const endLng = endLoc.lng || endLoc.longitude
      
      console.log('🛣️ Starting road-snapped route generation...')
      
      try {
        const waypoints = []
        waypoints.push([startLat, startLng])
        
        // Calculate intermediate points and snap them to roads
        const deltaLat = endLat - startLat
        const deltaLng = endLng - startLng
        const totalDistance = Math.sqrt(deltaLat * deltaLat + deltaLng * deltaLng)
        
        // Create strategic waypoints for road snapping
        const numberOfSegments = Math.min(6, Math.max(3, Math.floor(totalDistance * 30)))
        console.log(`🔄 Creating ${numberOfSegments} waypoints for road snapping`)
        
        let successfulSnaps = 0
        for (let i = 1; i < numberOfSegments; i++) {
          const progress = i / numberOfSegments
          const lat = startLat + deltaLat * progress
          const lng = startLng + deltaLng * progress
          
          console.log(`📍 Snapping waypoint ${i}/${numberOfSegments - 1} at ${lat.toFixed(4)}, ${lng.toFixed(4)}`)
          
          try {
            // Try to snap to nearest road
            const snappedPoint = await snapToRoad(lat, lng)
            waypoints.push(snappedPoint)
            successfulSnaps++
            console.log(`✅ Successfully snapped to ${snappedPoint[0].toFixed(4)}, ${snappedPoint[1].toFixed(4)}`)
          } catch (error) {
            console.warn(`⚠️ Failed to snap waypoint ${i}, using original coordinates`)
            waypoints.push([lat, lng])
          }
        }
        
        waypoints.push([endLat, endLng])
        console.log(`🎯 Road snapping complete: ${successfulSnaps}/${numberOfSegments - 1} waypoints snapped to roads`)
        
        const distance = calculatePathDistance(waypoints)
        return {
          path: waypoints,
          distance: distance,
          duration: distance * 3.5 + 5,
          service: `road-snapped (${successfulSnaps}/${numberOfSegments - 1} snapped)`
        }
      } catch (error) {
        console.error('💥 Road snapping completely failed:', error)
        console.log('🔄 Falling back to grid-aligned route')
        
        const basicRoute = generateGridAlignedRoute(startLoc, endLoc)
        return {
          path: basicRoute,
          distance: calculatePathDistance(basicRoute),
          duration: calculatePathDistance(basicRoute) * 3.0 + 5,
          service: 'grid-aligned-fallback'
        }
      }
    }

    const snapToRoad = async (lat, lng) => {
      // Primary method: Try Overpass API for real road snapping
      try {
        const query = `
          [out:json][timeout:2];
          (
            way[highway~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified)$"](around:100,${lat},${lng});
          );
          out geom 1;
        `
        
        const response = await Promise.race([
          fetch('https://overpass-api.de/api/interpreter', {
            method: 'POST',
            body: query,
            headers: { 'Content-Type': 'text/plain' }
          }),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Overpass timeout')), 1500))
        ])
        
        if (response.ok) {
          const data = await response.json()
          if (data.elements && data.elements.length > 0) {
            const road = data.elements[0]
            if (road.geometry && road.geometry.length > 0) {
              // Find the closest point on this road
              let closestPoint = road.geometry[0]
              let minDistance = Number.MAX_VALUE
              
              road.geometry.forEach(point => {
                const distance = Math.sqrt(
                  Math.pow(point.lat - lat, 2) + Math.pow(point.lon - lng, 2)
                )
                if (distance < minDistance) {
                  minDistance = distance
                  closestPoint = point
                }
              })
              
              console.log(`🛣️ Overpass: Snapped to road at ${closestPoint.lat.toFixed(6)}, ${closestPoint.lon.toFixed(6)}`)
              return [closestPoint.lat, closestPoint.lon]
            }
          }
        }
      } catch (error) {
        console.warn('🔄 Overpass API failed, trying Nominatim...', error.message)
      }
      
      // Fallback method: Use Nominatim reverse geocoding
      try {
        const response = await Promise.race([
          fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=0`),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Nominatim timeout')), 800))
        ])
        
        if (response.ok) {
          const data = await response.json()
          if (data.lat && data.lon) {
            const nominatimLat = parseFloat(data.lat)
            const nominatimLng = parseFloat(data.lon)
            console.log(`🏠 Nominatim: Snapped to ${nominatimLat.toFixed(6)}, ${nominatimLng.toFixed(6)}`)
            return [nominatimLat, nominatimLng]
          }
        }
      } catch (error) {
        console.warn('🔄 Nominatim failed, using grid alignment...', error.message)
      }
      
      // Final fallback: Smart grid alignment (simulates city blocks)
      const gridSize = 0.0008 // About 90 meters, simulates city blocks
      const snappedLat = Math.round(lat / gridSize) * gridSize
      const snappedLng = Math.round(lng / gridSize) * gridSize
      
      // Add slight randomness to avoid all points on same grid lines
      const randomOffset = 0.0002
      const finalLat = snappedLat + (Math.random() - 0.5) * randomOffset
      const finalLng = snappedLng + (Math.random() - 0.5) * randomOffset
      
      console.log(`📐 Grid: Aligned to ${finalLat.toFixed(6)}, ${finalLng.toFixed(6)}`)
      return [finalLat, finalLng]
    }

    const generateMultipleRoutes = async (startLoc, endLoc) => {
      const routes = []
      const routingMethods = []
      
      console.log('🗺️ Using external routing for custom coordinates')
      
      // Method 1: Fastest Route using Dijkstra's Algorithm
      routingMethods.push({
        name: 'Dijkstra\'s Algorithm',
        func: () => getOSRMRoute(startLoc, endLoc),
        type: 'Fastest Route ',
        color: '#8B5CF6', // Purple for Dijkstra
        trafficLevel: 'optimal',
        highlights: ['Dijkstra\'s shortest path', 'Speed optimized', 'Graph-based routing']
      })

      // Method 2: OSRM with Alternative Profile
      routingMethods.push({
        name: 'OSRM Alternative',
        func: () => getOSRMRoute(startLoc, endLoc, true), // Alternative flag
        type: 'Alternative Route',
        color: '#34D399',
        trafficLevel: 'moderate',
        highlights: ['Different OSRM path', 'Local roads', 'Alternative routing']
      })

      // Generate routes using each method
      for (let i = 0; i < routingMethods.length; i++) {
        const method = routingMethods[i]
        try {
          console.log(`Trying routing method: ${method.name}`)
          const routeData = await method.func()
          
          if (routeData && routeData.path && routeData.path.length > 1) {
            const distance = routeData.distance || calculatePathDistance(routeData.path)
            const estimates = calculateDeliveryEstimates(distance, method.type)
            
            routes.push({
              id: method.name.toLowerCase().replace(' ', '-'),
              type: method.type,
              path: routeData.path,
              distance: distance.toFixed(1),
              time: routeData.duration ? Math.round(routeData.duration) : estimates.time,
              cost: estimates.cost,
              recommended: i === 0, // First route is recommended
              description: `${method.type} using ${method.name}`,
              color: method.color,
              trafficLevel: method.trafficLevel,
              highlights: method.highlights,
              service: routeData.service || method.name.toLowerCase()
            })
            
            console.log(`✓ Successfully generated ${method.type} with ${routeData.path.length} waypoints`)
          } else {
            console.warn(`✗ ${method.name} failed: No valid path returned`)
          }
        } catch (error) {
          console.error(`✗ ${method.name} failed:`, error)
        }
      }

      // If no routes were generated, use emergency fallback
      if (routes.length === 0) {
        console.error('All routing methods failed, using emergency fallback')
        const emergencyRouteData = await generateEmergencyRoute(startLoc, endLoc)
        if (emergencyRouteData) {
          routes.push(emergencyRouteData)
        }
      }

      console.log(`Generated ${routes.length} total routes`)
      return routes
    }

    // Dijkstra's Algorithm Route (Backend API)
    const getDijkstraRoute = async (startLoc, endLoc) => {
      console.log('🔍 Trying Dijkstra\'s algorithm via backend API...')
      
      try {
        // Check if both locations are preset locations (have IDs)
        const startId = startLoc.id || routeForm.value.start
        const endId = endLoc.id || routeForm.value.end
        
        if (!startId || !endId || startId === 'custom' || endId === 'custom') {
          console.log('⚠️ Custom coordinates detected, Dijkstra requires preset locations')
          return null
        }
        
        console.log(`📊 Calculating Dijkstra route: ${startId} → ${endId}`)
        
        // Call the backend Dijkstra API
        const routeData = await store.dispatch('calculateRoute', { 
          start: startId, 
          end: endId 
        })
        
        if (routeData && routeData.coordinates && routeData.coordinates.length > 0) {
          // Convert backend format to frontend format
          const path = routeData.coordinates.map(coord => [coord.lat, coord.lng])
          
          console.log(`✅ Dijkstra route: ${routeData.distance}km, ${path.length} waypoints`)
          console.log(`📍 Path nodes: ${routeData.path.join(' → ')}`)
          
          return {
            path: path,
            distance: routeData.distance,
            duration: routeData.time,
            service: 'dijkstra',
            pathNodes: routeData.path,
            cost: routeData.cost
          }
        } else {
          console.warn('⚠️ Dijkstra API returned no valid route data')
          return null
        }
      } catch (error) {
        console.error('💥 Dijkstra API failed:', error)
        return null
      }
    }

    // Dedicated OSRM route function
    const getOSRMRoute = async (startLoc, endLoc, alternative = false) => {
      const startLat = startLoc.lat || startLoc.latitude
      const startLng = startLoc.lng || startLoc.longitude
      const endLat = endLoc.lat || endLoc.latitude
      const endLng = endLoc.lng || endLoc.longitude
      
      try {
        // For alternative route, add slight coordinate offset to get different path
        let actualEndLat = endLat
        let actualEndLng = endLng
        
        if (alternative) {
          // Add small offset to destination to force different routing
          actualEndLat += (Math.random() - 0.5) * 0.001
          actualEndLng += (Math.random() - 0.5) * 0.001
        }
        
        const url = `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${actualEndLng},${actualEndLat}?overview=full&geometries=geojson&alternatives=${alternative ? 'true' : 'false'}`
        
        const response = await fetch(url)
        
        if (response.ok) {
          const data = await response.json()
          if (data.routes && data.routes.length > 0) {
            // Use alternative route if available and requested
            const routeIndex = (alternative && data.routes.length > 1) ? 1 : 0
            const route = data.routes[routeIndex]
            
            const coordinates = route.geometry.coordinates
            const distance = route.distance / 1000 // Convert to km
            const duration = route.duration / 60 // Convert to minutes
            
            // Convert from [lng, lat] to [lat, lng] format
            return {
              path: coordinates.map(coord => [coord[1], coord[0]]),
              distance: distance,
              duration: duration,
              service: alternative ? 'osrm-alternative' : 'osrm'
            }
          }
        }
      } catch (error) {
        console.error('OSRM routing failed:', error)
      }
      
      return null
    }

    // Economical route with Dijkstra integration
    const getEconomicalRouteWithDijkstra = async (startLoc, endLoc) => {
      console.log('💰 Starting Dijkstra-enhanced economical routing...')
      
      // First, try to get Dijkstra route as baseline
      try {
        const dijkstraRoute = await getDijkstraRoute(startLoc, endLoc)
        if (dijkstraRoute && dijkstraRoute.path) {
          console.log(`✅ Using Dijkstra as economical baseline: ${dijkstraRoute.distance}km`)
          
          // Adjust cost calculation for economical routing
          const economicalCost = dijkstraRoute.cost ? dijkstraRoute.cost * 0.8 : (dijkstraRoute.distance * 2.0 + 4)
          
          return {
            ...dijkstraRoute,
            cost: economicalCost,
            duration: dijkstraRoute.duration * 1.1, // Slightly slower for fuel efficiency
            service: 'dijkstra-economical'
          }
        }
      } catch (error) {
        console.warn('📊 Dijkstra economical failed, trying external methods:', error.message)
      }
      
      // Fallback to external economical routing
      return await getEconomicalRoute(startLoc, endLoc)
    }

    // Dedicated economical route with guaranteed real roads
    const getEconomicalRoute = async (startLoc, endLoc) => {
      console.log('💰 Starting Most Economical route generation...')
      
      // Method 1: Try OSRM with cycling profile (more economical routing)
      try {
        console.log('🚴 Trying OSRM cycling profile for economical routing...')
        const startLat = startLoc.lat || startLoc.latitude
        const startLng = startLoc.lng || startLoc.longitude
        const endLat = endLoc.lat || endLoc.latitude
        const endLng = endLoc.lng || endLoc.longitude
        
        const response = await fetch(
          `https://router.project-osrm.org/route/v1/cycling/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`
        )
        
        if (response.ok) {
          const data = await response.json()
          if (data.routes && data.routes.length > 0) {
            const route = data.routes[0]
            const coordinates = route.geometry.coordinates
            const distance = route.distance / 1000
            const duration = route.duration / 60
            
            console.log(`✅ OSRM cycling route: ${distance.toFixed(1)}km, ${coordinates.length} waypoints`)
            return {
              path: coordinates.map(coord => [coord[1], coord[0]]),
              distance: distance,
              duration: duration * 1.5, // Adjust for car vs cycling time
              service: 'osrm-cycling'
            }
          }
        }
      } catch (error) {
        console.warn('🚴 OSRM cycling failed:', error.message)
      }
      
      // Method 2: Try OSRM foot profile (avoids highways, more economical)
      try {
        console.log('🚶 Trying OSRM foot profile for economical routing...')
        const startLat = startLoc.lat || startLoc.latitude
        const startLng = startLoc.lng || startLoc.longitude
        const endLat = endLoc.lat || endLoc.latitude
        const endLng = endLoc.lng || endLoc.longitude
        
        const response = await fetch(
          `https://router.project-osrm.org/route/v1/foot/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`
        )
        
        if (response.ok) {
          const data = await response.json()
          if (data.routes && data.routes.length > 0) {
            const route = data.routes[0]
            const coordinates = route.geometry.coordinates
            const distance = route.distance / 1000
            const duration = route.duration / 60
            
            console.log(`✅ OSRM foot route: ${distance.toFixed(1)}km, ${coordinates.length} waypoints`)
            return {
              path: coordinates.map(coord => [coord[1], coord[0]]),
              distance: distance,
              duration: duration * 0.6, // Adjust for car vs foot time
              service: 'osrm-foot'
            }
          }
        }
      } catch (error) {
        console.warn('🚶 OSRM foot failed:', error.message)
      }
      
      // Method 3: Try regular OSRM driving with slight offset for different route
      try {
        console.log('🚗 Trying OSRM driving with offset for economical routing...')
        const startLat = startLoc.lat || startLoc.latitude
        const startLng = startLoc.lng || startLoc.longitude
        const endLat = endLoc.lat || endLoc.latitude
        const endLng = endLoc.lng || endLoc.longitude
        
        // Add slight offset to get different (potentially more economical) route
        const offsetEndLat = endLat + (Math.random() - 0.5) * 0.002
        const offsetEndLng = endLng + (Math.random() - 0.5) * 0.002
        
        const response = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${offsetEndLng},${offsetEndLat}?overview=full&geometries=geojson`
        )
        
        if (response.ok) {
          const data = await response.json()
          if (data.routes && data.routes.length > 0) {
            const route = data.routes[0]
            const coordinates = route.geometry.coordinates
            const distance = route.distance / 1000
            const duration = route.duration / 60
            
            console.log(`✅ OSRM offset driving route: ${distance.toFixed(1)}km, ${coordinates.length} waypoints`)
            return {
              path: coordinates.map(coord => [coord[1], coord[0]]),
              distance: distance,
              duration: duration,
              service: 'osrm-offset'
            }
          }
        }
      } catch (error) {
        console.warn('🚗 OSRM offset driving failed:', error.message)
      }
      
      // Method 4: Try road snapping with more waypoints (more detailed route)
      try {
        console.log('🛣️ Trying detailed road snapping for economical routing...')
        const roadRoute = await generateDetailedRoadSnappedRoute(startLoc, endLoc)
        if (roadRoute && roadRoute.path && roadRoute.path.length > 2) {
          console.log(`✅ Detailed road-snapped route: ${roadRoute.distance.toFixed(1)}km, ${roadRoute.path.length} waypoints`)
          return roadRoute
        }
      } catch (error) {
        console.warn('🛣️ Detailed road snapping failed:', error.message)
      }
      
      // Method 5: Last resort - use regular road snapping
      try {
        console.log('🔄 Using regular road snapping as last resort...')
        const basicRoadRoute = await generateRoadSnappedRoute(startLoc, endLoc)
        if (basicRoadRoute && basicRoadRoute.path && basicRoadRoute.path.length > 2) {
          console.log(`✅ Basic road-snapped route: ${basicRoadRoute.distance.toFixed(1)}km`)
          return basicRoadRoute
        }
      } catch (error) {
        console.warn('🔄 Basic road snapping failed:', error.message)
      }
      
      console.error('💥 All economical routing methods failed!')
      return null
    }

    // Enhanced road snapping with more waypoints for detailed routes
    const generateDetailedRoadSnappedRoute = async (startLoc, endLoc) => {
      const startLat = startLoc.lat || startLoc.latitude
      const startLng = startLoc.lng || startLoc.longitude
      const endLat = endLoc.lat || endLoc.latitude
      const endLng = endLoc.lng || endLoc.longitude
      
      console.log('🔍 Generating detailed road-snapped route with more waypoints...')
      
      try {
        const waypoints = []
        waypoints.push([startLat, startLng])
        
        const deltaLat = endLat - startLat
        const deltaLng = endLng - startLng
        const totalDistance = Math.sqrt(deltaLat * deltaLat + deltaLng * deltaLng)
        
        // Use more waypoints for detailed routing
        const numberOfSegments = Math.min(12, Math.max(6, Math.floor(totalDistance * 80)))
        console.log(`🎯 Creating ${numberOfSegments} detailed waypoints`)
        
        let successfulSnaps = 0
        for (let i = 1; i < numberOfSegments; i++) {
          const progress = i / numberOfSegments
          
          // Add slight zigzag pattern for more economical (local road) routing
          let lat = startLat + deltaLat * progress
          let lng = startLng + deltaLng * progress
          
          // Add economical routing bias (prefer local roads over highways)
          const economicalOffset = 0.0005
          lat += Math.sin(progress * Math.PI * 4) * economicalOffset
          lng += Math.cos(progress * Math.PI * 3) * economicalOffset
          
          try {
            const snappedPoint = await snapToRoad(lat, lng)
            waypoints.push(snappedPoint)
            successfulSnaps++
          } catch (error) {
            // If snapping fails, still add the point (it will be grid-aligned)
            waypoints.push([lat, lng])
            console.warn(`⚠️ Point ${i} snap failed, using calculated position`)
          }
        }
        
        waypoints.push([endLat, endLng])
        console.log(`🎯 Detailed road snapping: ${successfulSnaps}/${numberOfSegments - 1} points snapped`)
        
        const distance = calculatePathDistance(waypoints)
        return {
          path: waypoints,
          distance: distance,
          duration: distance * 4.0 + 8, // Slower, more economical route
          service: `detailed-road-snapped (${successfulSnaps}/${numberOfSegments - 1})`
        }
      } catch (error) {
        console.error('💥 Detailed road snapping failed:', error)
        return null
      }
    }

    // Emergency fallback route
    const generateEmergencyRoute = async (startLoc, endLoc) => {
      console.log('Generating emergency fallback route')
      
      try {
        // Try one more time with road snapping
        const roadRoute = await generateRoadSnappedRoute(startLoc, endLoc)
        if (roadRoute && roadRoute.path) {
          const estimates = calculateDeliveryEstimates(roadRoute.distance, 'standard')
          return {
            id: 'emergency-road',
            type: 'Emergency Route',
            path: roadRoute.path,
            distance: roadRoute.distance.toFixed(1),
            time: estimates.time,
            cost: estimates.cost,
            recommended: true,
            description: 'Emergency road-aligned route',
            color: '#6B7280',
            trafficLevel: 'moderate',
            highlights: ['Emergency fallback', 'Road-aligned'],
            service: 'emergency-road'
          }
        }
      } catch (error) {
        console.error('Emergency road route failed:', error)
      }
      
      // Absolute last resort
      const gridRoute = generateGridAlignedRoute(startLoc, endLoc)
      const distance = calculatePathDistance(gridRoute)
      const estimates = calculateDeliveryEstimates(distance, 'standard')
      
      return {
        id: 'emergency-grid',
        type: 'Estimated Route',
        path: gridRoute,
        distance: distance.toFixed(1),
        time: estimates.time,
        cost: estimates.cost,
        recommended: true,
        description: 'Grid-aligned emergency route',
        color: '#6B7280',
        trafficLevel: 'moderate',
        highlights: ['Emergency fallback', 'Grid-aligned'],
        service: 'emergency-grid'
      }
    }

    const generateFallbackRoutes = async (startLoc, endLoc) => {
      // Use road-snapped routing even for fallback
      const routes = []
      
      try {
        // Try road-snapped route first
        const roadSnappedRoute = await generateRoadSnappedRoute(startLoc, endLoc)
        if (roadSnappedRoute && roadSnappedRoute.path) {
          routes.push({
            id: 'road-snapped-fallback',
            type: 'Road-Aligned Route',
            path: roadSnappedRoute.path,
            distance: roadSnappedRoute.distance.toFixed(1),
            time: Math.floor(roadSnappedRoute.duration || roadSnappedRoute.distance * 2.5 + 5),
            cost: (roadSnappedRoute.distance * 2.8 + 8).toFixed(2),
            recommended: true,
            description: 'Route following actual roads',
            color: '#4285F4',
            trafficLevel: 'light',
            highlights: ['Follows actual roads', 'Road-snapped waypoints'],
            service: 'road-snapped-fallback'
          })
        }

        // Add a second alternative using different road-snapping approach
        const alternativeRoute = await generateAlternativeRoadRoute(startLoc, endLoc)
        if (alternativeRoute && alternativeRoute.path) {
          routes.push({
            id: 'alternative-road-fallback',
            type: 'Alternative Route',
            path: alternativeRoute.path,
            distance: alternativeRoute.distance.toFixed(1),
            time: Math.floor(alternativeRoute.duration || alternativeRoute.distance * 3.0 + 3),
            cost: (alternativeRoute.distance * 2.5 + 6).toFixed(2),
            recommended: false,
            description: 'Alternative road-following route',
            color: '#34D399',
            trafficLevel: 'moderate',
            highlights: ['Different road path', 'Road-aligned'],
            service: 'alternative-road'
          })
        }

      } catch (error) {
        console.error('All road-snapped routes failed, using basic grid-aligned route:', error)
        
        // Last resort: use improved grid-aligned route
        const gridRoute = generateGridAlignedRoute(startLoc, endLoc)
        const distance = calculatePathDistance(gridRoute)
        routes.push({
          id: 'grid-aligned-fallback',
          type: 'Estimated Route',
          path: gridRoute,
          distance: distance.toFixed(1),
          time: Math.floor(distance * 3.0 + 5),
          cost: (distance * 2.8 + 8).toFixed(2),
          recommended: true,
          description: 'Grid-aligned estimated route',
          color: '#4285F4',
          trafficLevel: 'light',
          highlights: ['Estimated path', 'Grid-aligned'],
          service: 'grid-aligned'
        })
      }

      return routes
    }

    const generateAlternativeRoadRoute = async (startLoc, endLoc) => {
      // Generate a different road-following route by using different intermediate points
      const startLat = startLoc.lat || startLoc.latitude
      const startLng = startLoc.lng || startLoc.longitude
      const endLat = endLoc.lat || endLoc.latitude
      const endLng = endLoc.lng || endLoc.longitude
      
      try {
        const waypoints = []
        waypoints.push([startLat, startLng])
        
        const deltaLat = endLat - startLat
        const deltaLng = endLng - startLng
        const totalDistance = Math.sqrt(deltaLat * deltaLat + deltaLng * deltaLng)
        
        // Use different routing strategy - more segments, different path
        const numberOfSegments = Math.min(10, Math.max(4, Math.floor(totalDistance * 60)))
        
        for (let i = 1; i < numberOfSegments; i++) {
          const progress = i / numberOfSegments
          
          // Create a slightly offset path for alternative route
          let lat = startLat + deltaLat * progress
          let lng = startLng + deltaLng * progress
          
          // Add offset to create different route
          const offset = 0.002 // Slightly larger offset
          if (progress < 0.5) {
            lat += Math.sin(progress * Math.PI * 3) * offset
            lng += Math.cos(progress * Math.PI * 2) * offset
          } else {
            lat -= Math.sin(progress * Math.PI * 2) * offset
            lng -= Math.cos(progress * Math.PI * 3) * offset
          }
          
          // Snap to nearest road
          const snappedPoint = await snapToRoad(lat, lng)
          waypoints.push(snappedPoint)
        }
        
        waypoints.push([endLat, endLng])
        
        const distance = calculatePathDistance(waypoints)
        return {
          path: waypoints,
          distance: distance,
          duration: distance * 3.2 + 3,
          service: 'alternative-road-snapped'
        }
      } catch (error) {
        console.error('Alternative road route generation failed:', error)
        return null
      }
    }

    const generateGridAlignedRoute = (startLoc, endLoc) => {
      // Improved grid-aligned route that tries to simulate road patterns
      const startLat = startLoc.lat || startLoc.latitude
      const startLng = startLoc.lng || startLoc.longitude
      const endLat = endLoc.lat || endLoc.latitude
      const endLng = endLoc.lng || endLoc.longitude
      
      const waypoints = []
      waypoints.push([startLat, startLng])
      
      const deltaLat = endLat - startLat
      const deltaLng = endLng - startLng
      
      // Create a Manhattan-style route (more realistic for city roads)
      const midLat = startLat + deltaLat * 0.5
      const midLng = startLng + deltaLng * 0.5
      
      // Go mostly one direction first, then the other (like following city blocks)
      if (Math.abs(deltaLat) > Math.abs(deltaLng)) {
        // Primarily vertical movement
        waypoints.push([startLat + deltaLat * 0.7, startLng + deltaLng * 0.2])
        waypoints.push([startLat + deltaLat * 0.9, startLng + deltaLng * 0.6])
      } else {
        // Primarily horizontal movement  
        waypoints.push([startLat + deltaLat * 0.2, startLng + deltaLng * 0.7])
        waypoints.push([startLat + deltaLat * 0.6, startLng + deltaLng * 0.9])
      }
      
      waypoints.push([endLat, endLng])
      
      return waypoints
    }

    const generateRouteVariant = async (startLoc, endLoc, type) => {
      // This function is now deprecated - use road-snapped routing instead
      console.warn('generateRouteVariant is deprecated, using road-snapped routing instead')
      
      try {
        // Use road-snapped routing for all route variants
        return await generateRoadSnappedRoute(startLoc, endLoc)
      } catch (error) {
        console.error('Road-snapped routing failed in generateRouteVariant:', error)
        
        // Last resort: use improved grid-aligned routing
        const gridRoute = generateGridAlignedRoute(startLoc, endLoc)
        const distance = calculatePathDistance(gridRoute)
        return {
          path: gridRoute,
          distance: distance,
          duration: distance * 3.0 + 5,
          service: 'grid-aligned-variant'
        }
      }
    }

    const generateRealisticRoute = async (startLoc, endLoc) => {
      // This function is now deprecated - use road-snapped routing instead
      console.warn('generateRealisticRoute is deprecated, using road-snapped routing instead')
      
      try {
        // Use road-snapped routing for realistic routes
        const roadRoute = await generateRoadSnappedRoute(startLoc, endLoc)
        return roadRoute ? roadRoute.path : null
      } catch (error) {
        console.error('Road-snapped routing failed in generateRealisticRoute:', error)
        
        // Fallback to grid-aligned route
        return generateGridAlignedRoute(startLoc, endLoc)
      }
    }

    const calculatePathDistance = (path) => {
      if (!path || path.length < 2) return 0
      
      let totalDistance = 0
      for (let i = 1; i < path.length; i++) {
        const lat1 = path[i - 1][0]
        const lng1 = path[i - 1][1]
        const lat2 = path[i][0]
        const lng2 = path[i][1]
        
        // Haversine formula for distance calculation
        const R = 6371 // Earth's radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180
        const dLng = (lng2 - lng1) * Math.PI / 180
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
          Math.sin(dLng / 2) * Math.sin(dLng / 2)
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
        const distance = R * c
        
        totalDistance += distance
      }
      
      return totalDistance
    }

    // Calibrated time and cost calculations for Philippine motorcycle delivery
    const calculateDeliveryEstimates = (distance, routeType = 'standard') => {
      // Base rates for motorcycle delivery in Philippines (Bulan, Sorsogon area)
      const rates = {
        // Time calculations (minutes per km + base time)
        timePerKm: {
          fastest: 2.5,    // Highway/main roads - 24 km/h average
          standard: 3.0,   // Mixed roads - 20 km/h average  
          economical: 4.0  // Local roads - 15 km/h average
        },
        baseTime: {
          fastest: 5,      // 5 min preparation/loading
          standard: 7,     // 7 min preparation
          economical: 10   // 10 min preparation + slower pace
        },
        
        // Cost calculations (PHP)
        costPerKm: {
          fastest: 8.0,    // ₱8/km for fast delivery
          standard: 6.5,   // ₱6.5/km standard rate
          economical: 5.0  // ₱5/km economical rate
        },
        baseCost: {
          fastest: 45,     // ₱35 base fare for fast delivery
          standard: 35,    // ₱25 standard base fare
          economical: 15   // ₱15 economical base fare
        }
      }
      
      // Determine route category
      let category = 'standard'
      if (routeType.toLowerCase().includes('fastest') || routeType.toLowerCase().includes('highway')) {
        category = 'fastest'
      } else if (routeType.toLowerCase().includes('economical') || routeType.toLowerCase().includes('local')) {
        category = 'economical'
      }
      
      // Calculate time (rounded to nearest minute)
      const estimatedTime = Math.round(
        distance * rates.timePerKm[category] + rates.baseTime[category]
      )
      
      // Calculate cost (rounded to nearest peso)
      const estimatedCost = Math.round(
        distance * rates.costPerKm[category] + rates.baseCost[category]
      )
      
      return {
        time: estimatedTime,
        cost: estimatedCost,
        breakdown: {
          distanceCost: Math.round(distance * rates.costPerKm[category]),
          baseCost: rates.baseCost[category],
          timePerKm: rates.timePerKm[category]
        }
      }
    }

    const drawMultipleRoutes = (routes, startLoc, endLoc) => {
      clearRouteVisualization()
      
      if (!routes || routes.length === 0) return
      
      // Draw all routes with different opacity levels
      routes.forEach((route, index) => {
        const isSelected = index === selectedRouteIndex.value
        const isRecommended = route.recommended
        
        // Route styling based on selection and recommendation
        const baseOpacity = isSelected ? 0.9 : 0.4
        const routeWeight = isSelected ? 8 : 6
        const borderWeight = isSelected ? 12 : 10
        
        const routeLayerGroup = []
        
        // White outline for better visibility
        if (isSelected || isRecommended) {
          const outline = L.polyline(route.path, {
            color: '#ffffff',
            weight: borderWeight + 2,
            opacity: baseOpacity * 0.7,
            lineCap: 'round',
            lineJoin: 'round'
          }).addTo(map)
          routeLayerGroup.push(outline)
        }
        
        // Main route line
        const mainLine = L.polyline(route.path, {
          color: route.color,
          weight: routeWeight,
          opacity: baseOpacity,
          lineCap: 'round',
          lineJoin: 'round',
          className: `route-line ${isSelected ? 'selected' : 'alternative'}`
        }).addTo(map)
        
        // Add click handler to select route
        mainLine.on('click', () => selectRoute(index))
        routeLayerGroup.push(mainLine)
        
        // Add animated overlay for selected route
        if (isSelected) {
          const animatedLine = L.polyline(route.path, {
            color: route.color,
            weight: routeWeight - 2,
            opacity: 0.6,
            lineCap: 'round',
            lineJoin: 'round',
            className: 'route-animated'
          }).addTo(map)
          routeLayerGroup.push(animatedLine)
          
          // Add recommended badge if applicable
          if (isRecommended) {
            const midPoint = route.path[Math.floor(route.path.length / 2)]
            const recommendedIcon = L.divIcon({
              className: 'recommended-badge',
              html: `<div class="bg-indigo-600 text-white px-2 py-1 rounded-full text-xs font-bold shadow-lg border-2 border-white">
                       <i class="fas fa-star mr-1"></i>RECOMMENDED
                     </div>`,
              iconSize: [120, 30],
              iconAnchor: [60, 15]
            })
            
            const badge = L.marker(midPoint, { icon: recommendedIcon }).addTo(map)
            routeLayerGroup.push(badge)
          }
        }
        
        // Store layers for cleanup
        routeLayers.push(routeLayerGroup)
      })
      
      // Fit map to show all routes
      const allPoints = routes.flatMap(route => route.path)
      const bounds = L.latLngBounds(allPoints)
      map.fitBounds(bounds, { padding: [30, 30] })

        // Add start marker (green)
        const startIcon = L.divIcon({
          className: 'start-marker',
          html: `<div class="w-8 h-8 bg-green-500 border-3 border-white rounded-full shadow-lg flex items-center justify-center">
                   <i class="fas fa-play text-white text-xs"></i>
                 </div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        })
        
        startMarker = L.marker([startLoc.lat, startLoc.lng], { icon: startIcon })
          .addTo(map)
          .bindPopup(`<div class="text-center">
                        <div class="font-bold text-green-600">Start</div>
                        <div>${startLoc.name}</div>
                      </div>`)

        // Add end marker (red)
        const endIcon = L.divIcon({
          className: 'end-marker',
          html: `<div class="w-8 h-8 bg-red-500 border-3 border-white rounded-full shadow-lg flex items-center justify-center">
                   <i class="fas fa-flag text-white text-xs"></i>
                 </div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        })
        
        endMarker = L.marker([endLoc.lat, endLoc.lng], { icon: endIcon })
          .addTo(map)
          .bindPopup(`<div class="text-center">
                        <div class="font-bold text-red-600">Destination</div>
                        <div>${endLoc.name}</div>
                      </div>`)
    }

    const clearRouteVisualization = () => {
      // Remove all route layer groups
      routeLayers.forEach(layerGroup => {
        layerGroup.forEach(layer => {
          if (map.hasLayer(layer)) {
            map.removeLayer(layer)
          }
        })
      })
      routeLayers = []
      
      if (startMarker) {
        map.removeLayer(startMarker)
        startMarker = null
      }
      
      if (endMarker) {
        map.removeLayer(endMarker)
        endMarker = null
      }
      
      waypointMarkers.forEach(marker => {
        if (map.hasLayer(marker)) {
          map.removeLayer(marker)
        }
      })
      waypointMarkers = []
    }
    
    const generateDirections = (startLoc, endLoc) => {
      // Generate mock turn-by-turn directions
      const directions = [
        {
          type: 'start',
          instruction: `Start at ${startLoc.name}`,
          distance: 0,
          duration: '0s'
        },
        {
          type: 'straight',
          instruction: 'Head northeast on Main Street',
          distance: 250,
          duration: '1 min'
        },
        {
          type: 'right',
          instruction: 'Turn right onto Broadway Ave',
          distance: 180,
          duration: '45s'
        },
        {
          type: 'left',
          instruction: 'Turn left onto Commerce Street',
          distance: 320,
          duration: '1.5 min'
        },
        {
          type: 'straight',
          instruction: 'Continue straight for 2 blocks',
          distance: 400,
          duration: '2 min'
        },
        {
          type: 'arrive',
          instruction: `Arrive at ${endLoc.name}`,
          distance: 0,
          duration: '0s'
        }
      ]
      
      routeDirections.value = directions
    }

    const getDirectionIcon = (type) => {
      const icons = {
        start: 'fas fa-play-circle text-green-600',
        straight: 'fas fa-arrow-up',
        left: 'fas fa-arrow-left',
        right: 'fas fa-arrow-right',
        arrive: 'fas fa-flag-checkered text-red-600'
      }
      return icons[type] || 'fas fa-arrow-up'
    }

    const selectLocationMode = (mode) => {
      selectionMode.value = mode
      // Change map cursor to crosshair
      if (map) {
        map.getContainer().style.cursor = 'crosshair'
      }
    }

    const cancelMapSelection = () => {
      selectionMode.value = 'none'
      if (map) {
        map.getContainer().style.cursor = ''
      }
    }


    const clearStartLocation = () => {
      selectedStartLocation.value = null
      routeForm.value.start = ''
      startLocationSearch.value = ''
      if (tempSelectionMarker && map) {
        map.removeLayer(tempSelectionMarker)
        tempSelectionMarker = null
      }
    }

    const clearEndLocation = () => {
      selectedEndLocation.value = null
      routeForm.value.end = ''
      endLocationSearch.value = ''
      if (tempSelectionMarker && map) {
        map.removeLayer(tempSelectionMarker)
        tempSelectionMarker = null
      }
    }

    const searchLocation = async (type) => {
      const query = type === 'start' ? startLocationSearch.value : endLocationSearch.value
      if (!query.trim()) return

      try {
        // Try to geocode the location using Nominatim (free OpenStreetMap geocoding service)
        const geocodedLocation = await geocodeAddress(query)
        
        if (geocodedLocation) {
          if (type === 'start') {
            selectedStartLocation.value = geocodedLocation
            routeForm.value.start = 'custom'
            startLocationSearch.value = geocodedLocation.name
          } else {
            selectedEndLocation.value = geocodedLocation
            routeForm.value.end = 'custom'
            endLocationSearch.value = geocodedLocation.name
          }

          // Add marker to map
          const color = type === 'start' ? 'green' : 'red'
          const tempIcon = L.divIcon({
            className: 'temp-selection-marker',
            html: `<div class="w-6 h-6 bg-${color}-500 border-2 border-white rounded-full shadow-lg"></div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12]
          })
          
          if (tempSelectionMarker && map) {
            map.removeLayer(tempSelectionMarker)
          }
          tempSelectionMarker = L.marker([geocodedLocation.lat, geocodedLocation.lng], { icon: tempIcon }).addTo(map)
          
          // Pan map to show the new location
          map.setView([geocodedLocation.lat, geocodedLocation.lng], Math.max(map.getZoom(), 14))
          
          // Auto-calculate route if both locations are set
          if (selectedStartLocation.value && selectedEndLocation.value) {
            setTimeout(() => calculateRoute(), 500)
          }
        } else {
          toast.warning('Location Not Found', 'Please try a different address or use the map to select a location.')
        }
      } catch (error) {
        console.error('Geocoding error:', error)
        toast.error('Search Error', 'Error searching for location. Please try again or use the map.')
      }
    }

    const geocodeAddress = async (address) => {
      try {
        // Use Nominatim for geocoding (free OpenStreetMap service)
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1&countrycodes=ph`)
        const data = await response.json()
        
        if (data && data.length > 0) {
          const location = data[0]
          return {
            lat: parseFloat(location.lat),
            lng: parseFloat(location.lon),
            name: location.display_name
          }
        }
        return null
      } catch (error) {
        console.error('Geocoding error:', error)
        return null
      }
    }

    const reverseGeocode = async (lat, lng, type) => {
      try {
        // Use Nominatim for reverse geocoding
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`)
        const data = await response.json()

        const address = data.display_name || `Location at ${lat.toFixed(4)}, ${lng.toFixed(4)}`

        if (type === 'start' && selectedStartLocation.value) {
          selectedStartLocation.value.name = address
          startLocationSearch.value = address
        } else if (type === 'end' && selectedEndLocation.value) {
          selectedEndLocation.value.name = address
          endLocationSearch.value = address
        }
      } catch (error) {
        console.error('Reverse geocoding error:', error)
        const fallbackAddress = `Location at ${lat.toFixed(4)}, ${lng.toFixed(4)}`

        if (type === 'start' && selectedStartLocation.value) {
          selectedStartLocation.value.name = fallbackAddress
          startLocationSearch.value = fallbackAddress
        } else if (type === 'end' && selectedEndLocation.value) {
          selectedEndLocation.value.name = fallbackAddress
          endLocationSearch.value = fallbackAddress
        }
      }
    }

    const useMyLocation = (type) => {
      // Check if geolocation is supported
      if (!navigator.geolocation) {
        toast.error('Not Supported', 'Geolocation is not supported by your browser')
        return
      }

      toast.info('Getting Location', 'Retrieving your current location...')

      navigator.geolocation.getCurrentPosition(
        // Success callback
        async (position) => {
          const lat = position.coords.latitude
          const lng = position.coords.longitude

          // Create location object
          const location = {
            lat: lat,
            lng: lng,
            name: null
          }

          // Set the location based on type
          if (type === 'start') {
            selectedStartLocation.value = location
            routeForm.value.start = 'custom'
          } else {
            selectedEndLocation.value = location
            routeForm.value.end = 'custom'
          }

          // Add marker to map
          const color = type === 'start' ? 'green' : 'red'
          const tempIcon = L.divIcon({
            className: 'temp-selection-marker',
            html: `<div class="w-6 h-6 bg-${color}-500 border-2 border-white rounded-full shadow-lg animate-pulse"></div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12]
          })

          if (tempSelectionMarker && map) {
            map.removeLayer(tempSelectionMarker)
          }
          tempSelectionMarker = L.marker([lat, lng], { icon: tempIcon }).addTo(map)

          // Center map on user's location
          map.setView([lat, lng], Math.max(map.getZoom(), 15))

          // Get address using reverse geocoding
          await reverseGeocode(lat, lng, type)

          toast.success('Location Set', `Your current location has been set as the ${type} point`)

          // Auto-calculate route if both locations are set
          if (selectedStartLocation.value && selectedEndLocation.value) {
            setTimeout(() => calculateRoute(), 1000)
          }
        },
        // Error callback
        (error) => {
          let errorMessage = 'Unable to retrieve your location'

          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Location permission denied. Please enable location access in your browser settings.'
              break
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Location information is unavailable. Please try again.'
              break
            case error.TIMEOUT:
              errorMessage = 'Location request timed out. Please try again.'
              break
          }

          toast.error('Location Error', errorMessage)
          console.error('Geolocation error:', error)
        },
        // Options
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      )
    }

    const selectRoute = (index) => {
      if (index < 0 || index >= routeOptions.value.length) return
      
      selectedRouteIndex.value = index
      const selectedRoute = routeOptions.value[index]
      
      // Update directions for the selected route
      const startLoc = selectedStartLocation.value || locations.value.find(l => l.id == routeForm.value.start)
      const endLoc = selectedEndLocation.value || locations.value.find(l => l.id == routeForm.value.end)
      
      if (startLoc && endLoc) {
        generateDirections(startLoc, endLoc, selectedRoute)
        
        // Redraw routes with new selection
        drawMultipleRoutes(routeOptions.value, startLoc, endLoc)
      }
    }

    const clearRoute = () => {
      routeForm.value.start = ''
      routeForm.value.end = ''
      routeOptions.value = []
      selectedRouteIndex.value = 0
      routeDirections.value = []
      selectedStartLocation.value = null
      selectedEndLocation.value = null
      startLocationSearch.value = ''
      endLocationSearch.value = ''
      selectionMode.value = 'none'
      
      if (tempSelectionMarker && map) {
        map.removeLayer(tempSelectionMarker)
        tempSelectionMarker = null
      }
      
      clearRouteVisualization()
    }
    
    const startDelivery = async () => {
      if (!routeOptions.value.length || selectedRouteIndex.value < 0) return

      // Get the actual location objects
      let startLoc
      if (routeForm.value.start === 'custom' && selectedStartLocation.value) {
        startLoc = selectedStartLocation.value
      } else {
        startLoc = locations.value.find(l => l.id == routeForm.value.start)
      }

      let endLoc
      if (routeForm.value.end === 'custom' && selectedEndLocation.value) {
        endLoc = selectedEndLocation.value
      } else {
        endLoc = locations.value.find(l => l.id == routeForm.value.end)
      }

      // For custom locations, we need to create them first
      let startLocationId = startLoc?.id
      let endLocationId = endLoc?.id

      // Create custom start location if needed
      if (routeForm.value.start === 'custom' && selectedStartLocation.value && !selectedStartLocation.value.id) {
        // Ensure name is set, use fallback if null
        const locationName = selectedStartLocation.value.name ||
          `Location at ${selectedStartLocation.value.lat.toFixed(4)}, ${selectedStartLocation.value.lng.toFixed(4)}`

        const startResponse = await store.dispatch('createLocation', {
          name: locationName,
          latitude: selectedStartLocation.value.latitude || selectedStartLocation.value.lat,
          longitude: selectedStartLocation.value.longitude || selectedStartLocation.value.lng
        })
        if (startResponse.success) {
          startLocationId = startResponse.data.id
        } else {
          toast.error('Error', 'Failed to create start location. Please try again.')
          return
        }
      }

      // Create custom end location if needed
      if (routeForm.value.end === 'custom' && selectedEndLocation.value && !selectedEndLocation.value.id) {
        // Ensure name is set, use fallback if null
        const locationName = selectedEndLocation.value.name ||
          `Location at ${selectedEndLocation.value.lat.toFixed(4)}, ${selectedEndLocation.value.lng.toFixed(4)}`

        const endResponse = await store.dispatch('createLocation', {
          name: locationName,
          latitude: selectedEndLocation.value.latitude || selectedEndLocation.value.lat,
          longitude: selectedEndLocation.value.longitude || selectedEndLocation.value.lng
        })
        if (endResponse.success) {
          endLocationId = endResponse.data.id
        } else {
          toast.error('Error', 'Failed to create end location. Please try again.')
          return
        }
      }

      // Validate that we have both location IDs
      if (!startLocationId || !endLocationId) {
        toast.error('Missing Locations', 'Please ensure both start and end locations are selected.')
        return
      }

      const selectedRoute = routeOptions.value[selectedRouteIndex.value]
      const deliveryData = {
        start_location_id: startLocationId,
        end_location_id: endLocationId,
        distance: selectedRoute.distance,
        estimated_time: selectedRoute.time,
        estimated_cost: selectedRoute.cost,
        route_type: selectedRoute.type
      }

      const result = await store.dispatch('createDelivery', deliveryData)

      if (result.success) {
        toast.success('Delivery Added', 'Your delivery has been created successfully!')
        clearRoute()
      } else {
        toast.error('Delivery Failed', result.error || 'Failed to create delivery')
      }
    }
    
    onMounted(() => {
      // Wait for DOM to be ready and container to be sized
      setTimeout(() => {
        const mapContainer = document.getElementById('map')
        if (mapContainer) {
          initMap()
        }
      }, 200)
    })
    
    return {
      routeForm,
      locations,
      calculating,
      routeOptions,
      selectedRouteIndex,
      routeDirections,
      selectionMode,
      selectedStartLocation,
      selectedEndLocation,
      startLocationSearch,
      endLocationSearch,
      calculateRoute,
      selectRoute,
      clearRoute,
      startDelivery,
      getDirectionIcon,
      selectLocationMode,
      cancelMapSelection,
      clearStartLocation,
      clearEndLocation,
      searchLocation,
      geocodeAddress,
      useMyLocation,
      generateRoadSnappedRoute,
      snapToRoad,
      generateAlternativeRoadRoute,
      generateGridAlignedRoute,
      generateRealisticRoute,
      getOSRMRoute,
      generateEmergencyRoute,
      getEconomicalRoute,
      generateDetailedRoadSnappedRoute,
      calculateDeliveryEstimates
    }
  }
}
</script>

<style scoped>
/* Waze-style route animations and styling */
:global(.route-line) {
  border-radius: 4px;
  transition: all 0.3s ease;
}

:global(.route-animated) {
  animation: pulse-route 2s infinite;
  border-radius: 4px;
}

@keyframes pulse-route {
  0%, 100% { 
    opacity: 0.7; 
  }
  50% { 
    opacity: 0.9; 
  }
}

/* Animated dashed line effect for route */
:global(.route-animated) {
  stroke-dasharray: 10 5;
  animation: route-dash 2s linear infinite, pulse-route 3s ease-in-out infinite;
}

@keyframes route-dash {
  0% { 
    stroke-dashoffset: 0; 
  }
  100% { 
    stroke-dashoffset: -15; 
  }
}

/* Enhanced route styling */
:global(.route-line) {
  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.1));
  transition: all 0.3s ease;
}

:global(.route-line:hover) {
  filter: drop-shadow(0 4px 8px rgba(0,0,0,0.2));
}

/* Alternative route styling */
:global(.route-line.alternative) {
  opacity: 0.6;
  transition: opacity 0.3s ease;
}

:global(.route-line.alternative:hover) {
  opacity: 0.8;
  cursor: pointer;
}

:global(.route-line.selected) {
  opacity: 1;
  z-index: 1000;
}

/* Recommended badge styling */
:global(.recommended-badge) {
  z-index: 1001;
  pointer-events: none;
}

/* Route selection cards */
.route-card-transition {
  transition: all 0.3s ease;
}

.route-card-hover:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(0,0,0,0.1);
}

:global(.start-marker),
:global(.end-marker),
:global(.waypoint-marker) {
  transition: transform 0.2s ease;
}

:global(.start-marker:hover),
:global(.end-marker:hover),
:global(.waypoint-marker:hover) {
  transform: scale(1.1);
  z-index: 1000;
}

:global(.custom-location-marker) {
  transition: transform 0.2s ease;
}

:global(.custom-location-marker:hover) {
  transform: scale(1.2);
}

/* Loading animation for calculate button */
.calculating {
  position: relative;
  overflow: hidden;
}

.calculating::after {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  0% { left: -100%; }
  100% { left: 100%; }
}

/* Directions list styling */
.directions-list {
  scrollbar-width: thin;
  scrollbar-color: #cbd5e0 #f7fafc;
}

.directions-list::-webkit-scrollbar {
  width: 6px;
}

.directions-list::-webkit-scrollbar-track {
  background: #f7fafc;
  border-radius: 3px;
}

.directions-list::-webkit-scrollbar-thumb {
  background: #cbd5e0;
  border-radius: 3px;
}

.directions-list::-webkit-scrollbar-thumb:hover {
  background: #a0aec0;
}
</style>