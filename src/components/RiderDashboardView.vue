<template>
  <div>
    <!-- Welcome Section -->
    <div class="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg shadow-lg p-6 mb-6 text-white">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold mb-2">Welcome back, {{ user?.name }}!</h2>
          <p class="text-indigo-100">Here's your delivery overview for today</p>
        </div>
        <div class="hidden md:block">
          <i class="fas fa-motorcycle text-6xl opacity-20"></i>
        </div>
      </div>
    </div>

    <!-- Statistics Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      <!-- Total Deliveries -->
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <span class="text-2xl text-blue-600">📦</span>
          </div>
          <span class="text-sm font-medium text-gray-500">Total</span>
        </div>
        <h3 class="text-3xl font-bold text-gray-900 mb-1">{{ stats.total }}</h3>
        <p class="text-sm text-gray-600">All Deliveries</p>
      </div>

      <!-- Completed Deliveries -->
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
            <span class="text-2xl text-green-600">✓</span>
          </div>
          <span class="text-sm font-medium text-gray-500">Completed</span>
        </div>
        <h3 class="text-3xl font-bold text-gray-900 mb-1">{{ stats.completed }}</h3>
        <p class="text-sm text-gray-600">Successfully Delivered</p>
      </div>

      <!-- In Progress -->
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
            <span class="text-2xl text-yellow-600">🚚</span>
          </div>
          <span class="text-sm font-medium text-gray-500">Active</span>
        </div>
        <h3 class="text-3xl font-bold text-gray-900 mb-1">{{ stats.inProgress }}</h3>
        <p class="text-sm text-gray-600">Currently Delivering</p>
      </div>

      <!-- Pending Deliveries -->
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
            <span class="text-2xl text-orange-600">⏱️</span>
          </div>
          <span class="text-sm font-medium text-gray-500">Pending</span>
        </div>
        <h3 class="text-3xl font-bold text-gray-900 mb-1">{{ stats.pending }}</h3>
        <p class="text-sm text-gray-600">Awaiting Pickup</p>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="bg-white rounded-lg shadow mb-6">
      <div class="p-6 border-b">
        <h3 class="text-lg font-semibold text-gray-900">
          <i class="fas fa-bolt text-yellow-500 mr-2"></i>
          Quick Actions
        </h3>
      </div>
      <div class="p-6">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <router-link
            to="/rider/route"
            class="flex items-center justify-center p-4 border-2 border-indigo-200 rounded-lg hover:border-indigo-500 hover:bg-indigo-50 transition-all group"
          >
            <i class="fas fa-map-marked-alt text-2xl text-indigo-600 mr-3 group-hover:scale-110 transition-transform"></i>
            <div>
              <div class="font-semibold text-gray-900">Find Route</div>
              <div class="text-sm text-gray-600">Plan Optimal Delivery</div>
            </div>
          </router-link>

          <router-link
            to="/rider/history"
            class="flex items-center justify-center p-4 border-2 border-green-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-all group"
          >
            <i class="fas fa-history text-2xl text-green-600 mr-3 group-hover:scale-110 transition-transform"></i>
            <div>
              <div class="font-semibold text-gray-900">View History</div>
              <div class="text-sm text-gray-600">Past Deliveries</div>
            </div>
          </router-link>

          <router-link
            to="/rider/profile"
            class="flex items-center justify-center p-4 border-2 border-purple-200 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-all group"
          >
            <i class="fas fa-user-circle text-2xl text-purple-600 mr-3 group-hover:scale-110 transition-transform"></i>
            <div>
              <div class="font-semibold text-gray-900">My Profile</div>
              <div class="text-sm text-gray-600">Update Details</div>
            </div>
          </router-link>
        </div>
      </div>
    </div>

    <!-- Recent Deliveries -->
    <div class="bg-white rounded-lg shadow">
      <div class="p-6 border-b">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-semibold text-gray-900">
            <i class="fas fa-list text-indigo-600 mr-2"></i>
            Recent Deliveries
          </h3>
          <router-link
            to="/rider/history"
            class="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
          >
            View All →
          </router-link>
        </div>
      </div>

      <div v-if="loading" class="p-8 text-center">
        <i class="fas fa-spinner fa-spin text-3xl text-indigo-600"></i>
        <p class="mt-2 text-gray-600">Loading deliveries...</p>
      </div>

      <div v-else-if="recentDeliveries.length === 0" class="p-8 text-center">
        <i class="fas fa-inbox text-5xl text-gray-300 mb-4"></i>
        <p class="text-gray-600">No recent deliveries</p>
        <router-link
          to="/rider/route"
          class="inline-block mt-4 text-indigo-600 hover:text-indigo-800 font-medium"
        >
          <i class="fas fa-plus-circle mr-1"></i>
          Start a new delivery
        </router-link>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Route
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Distance
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Earnings
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="delivery in recentDeliveries" :key="delivery.id" class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ formatDate(delivery.created_at) }}
              </td>
              <td class="px-6 py-4 text-sm text-gray-900">
                <div class="flex items-center">
                  <i class="fas fa-map-marker-alt text-green-500 mr-2"></i>
                  <span class="truncate max-w-xs">{{ delivery.start_location?.name || 'N/A' }}</span>
                  <i class="fas fa-arrow-right mx-2 text-gray-400"></i>
                  <i class="fas fa-map-marker-alt text-red-500 mr-2"></i>
                  <span class="truncate max-w-xs">{{ delivery.end_location?.name || 'N/A' }}</span>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ delivery.distance }} km
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
                  :class="{
                    'bg-green-100 text-green-800': delivery.status === 'completed',
                    'bg-yellow-100 text-yellow-800': delivery.status === 'in_progress',
                    'bg-gray-100 text-gray-800': delivery.status === 'pending'
                  }"
                >
                  {{ formatStatus(delivery.status) }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                ₱{{ delivery.estimated_cost?.toFixed(2) || '0.00' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'

export default {
  name: 'RiderDashboardView',
  setup() {
    const store = useStore()
    const loading = ref(true)
    const recentDeliveries = ref([])

    const user = computed(() => store.getters.currentUser)

    const stats = computed(() => {
      const deliveries = recentDeliveries.value
      return {
        total: deliveries.length,
        completed: deliveries.filter(d => d.status === 'completed').length,
        inProgress: deliveries.filter(d => d.status === 'in_progress').length,
        pending: deliveries.filter(d => d.status === 'pending').length
      }
    })

    const fetchDeliveries = async () => {
      loading.value = true
      try {
        const result = await store.dispatch('fetchDeliveryHistory')
        if (result && result.success && result.data) {
          // Get last 5 deliveries
          recentDeliveries.value = result.data.slice(0, 5)
        } else {
          // No data or error, set empty array
          recentDeliveries.value = []
        }
      } catch (error) {
        console.error('Error fetching deliveries:', error)
        recentDeliveries.value = []
      } finally {
        loading.value = false
      }
    }

    const formatDate = (dateString) => {
      if (!dateString) return 'N/A'
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    }

    const formatStatus = (status) => {
      const statusMap = {
        'pending': 'Pending',
        'in_progress': 'In Progress',
        'completed': 'Completed'
      }
      return statusMap[status] || status
    }

    onMounted(() => {
      fetchDeliveries()
    })

    return {
      user,
      loading,
      recentDeliveries,
      stats,
      formatDate,
      formatStatus
    }
  }
}
</script>
