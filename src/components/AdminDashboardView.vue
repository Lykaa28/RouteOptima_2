<template>
  <div>
    <!-- Welcome Section -->
    <div class="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg shadow-lg p-6 mb-6 text-white">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold mb-2">Admin Dashboard</h2>
          <p class="text-indigo-100">System Overview & Management</p>
        </div>
        <div class="hidden md:block">
          <i class="fas fa-tachometer-alt text-6xl opacity-20"></i>
        </div>
      </div>
    </div>

    <!-- Statistics Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      <!-- Total Riders -->
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
            <span class="text-2xl text-purple-600">👥</span>
          </div>
          <span class="text-sm font-medium text-gray-500">Total</span>
        </div>
        <h3 class="text-3xl font-bold text-gray-900 mb-1">{{ stats.totalRiders }}</h3>
        <p class="text-sm text-gray-600">Active Riders</p>
      </div>

      <!-- Total Deliveries -->
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <span class="text-2xl text-blue-600">📦</span>
          </div>
          <span class="text-sm font-medium text-gray-500">Total</span>
        </div>
        <h3 class="text-3xl font-bold text-gray-900 mb-1">{{ stats.totalDeliveries }}</h3>
        <p class="text-sm text-gray-600">All Deliveries</p>
      </div>

      <!-- Active Deliveries -->
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
            <span class="text-2xl text-yellow-600">🚚</span>
          </div>
          <span class="text-sm font-medium text-gray-500">Active</span>
        </div>
        <h3 class="text-3xl font-bold text-gray-900 mb-1">{{ stats.activeDeliveries }}</h3>
        <p class="text-sm text-gray-600">In Progress</p>
      </div>

      <!-- Completed Today -->
      <div class="bg-white rounded-lg shadow p-6">
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
            <span class="text-2xl text-green-600">✓</span>
          </div>
          <span class="text-sm font-medium text-gray-500">Completed</span>
        </div>
        <h3 class="text-3xl font-bold text-gray-900 mb-1">{{ stats.completedDeliveries }}</h3>
        <p class="text-sm text-gray-600">Successfully Delivered</p>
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
            to="/admin/riders"
            class="flex items-center justify-center p-4 border-2 border-purple-200 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-all group"
          >
            <i class="fas fa-users text-2xl text-purple-600 mr-3 group-hover:scale-110 transition-transform"></i>
            <div>
              <div class="font-semibold text-gray-900">Manage Riders</div>
              <div class="text-sm text-gray-600">Add, Edit, Suspend</div>
            </div>
          </router-link>

          <router-link
            to="/admin/deliveries"
            class="flex items-center justify-center p-4 border-2 border-blue-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all group"
          >
            <i class="fas fa-truck text-2xl text-blue-600 mr-3 group-hover:scale-110 transition-transform"></i>
            <div>
              <div class="font-semibold text-gray-900">Monitor Deliveries</div>
              <div class="text-sm text-gray-600">Track All Deliveries</div>
            </div>
          </router-link>

          <router-link
            to="/admin/profile"
            class="flex items-center justify-center p-4 border-2 border-indigo-200 rounded-lg hover:border-indigo-500 hover:bg-indigo-50 transition-all group"
          >
            <i class="fas fa-user-circle text-2xl text-indigo-600 mr-3 group-hover:scale-110 transition-transform"></i>
            <div>
              <div class="font-semibold text-gray-900">My Profile</div>
              <div class="text-sm text-gray-600">Update Details</div>
            </div>
          </router-link>
        </div>
      </div>
    </div>

    <!-- Rider Status Overview -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <!-- Active Riders -->
      <div class="bg-white rounded-lg shadow">
        <div class="p-6 border-b">
          <h3 class="text-lg font-semibold text-gray-900">
            <i class="fas fa-motorcycle text-indigo-600 mr-2"></i>
            Rider Status
          </h3>
        </div>
        <div class="p-6">
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center">
                <div class="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                <span class="text-gray-700">Active Riders</span>
              </div>
              <span class="font-semibold text-gray-900">{{ riderStats.active }}</span>
            </div>
            <div class="flex items-center justify-between">
              <div class="flex items-center">
                <div class="w-3 h-3 bg-gray-400 rounded-full mr-3"></div>
                <span class="text-gray-700">Inactive Riders</span>
              </div>
              <span class="font-semibold text-gray-900">{{ riderStats.inactive }}</span>
            </div>
            <div class="flex items-center justify-between">
              <div class="flex items-center">
                <div class="w-3 h-3 bg-red-500 rounded-full mr-3"></div>
                <span class="text-gray-700">Suspended Riders</span>
              </div>
              <span class="font-semibold text-gray-900">{{ riderStats.suspended }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Delivery Status Overview -->
      <div class="bg-white rounded-lg shadow">
        <div class="p-6 border-b">
          <h3 class="text-lg font-semibold text-gray-900">
            <i class="fas fa-chart-pie text-indigo-600 mr-2"></i>
            Delivery Status
          </h3>
        </div>
        <div class="p-6">
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center">
                <div class="w-3 h-3 bg-gray-400 rounded-full mr-3"></div>
                <span class="text-gray-700">Pending</span>
              </div>
              <span class="font-semibold text-gray-900">{{ deliveryStats.pending }}</span>
            </div>
            <div class="flex items-center justify-between">
              <div class="flex items-center">
                <div class="w-3 h-3 bg-yellow-500 rounded-full mr-3"></div>
                <span class="text-gray-700">In Progress</span>
              </div>
              <span class="font-semibold text-gray-900">{{ deliveryStats.inProgress }}</span>
            </div>
            <div class="flex items-center justify-between">
              <div class="flex items-center">
                <div class="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                <span class="text-gray-700">Completed</span>
              </div>
              <span class="font-semibold text-gray-900">{{ deliveryStats.completed }}</span>
            </div>
          </div>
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
            to="/admin/deliveries"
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
        <p class="text-gray-600">No deliveries yet</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 border-b">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rider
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
                Date
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="delivery in recentDeliveries" :key="delivery.id" class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-semibold text-sm">
                    {{ getInitials(delivery.rider?.name) }}
                  </div>
                  <div class="ml-3">
                    <div class="text-sm font-medium text-gray-900">{{ delivery.rider?.name || 'N/A' }}</div>
                    <div class="text-xs text-gray-500">{{ delivery.rider?.email || '' }}</div>
                  </div>
                </div>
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
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ formatDate(delivery.created_at) }}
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
  name: 'AdminDashboardView',
  setup() {
    const store = useStore()
    const loading = ref(true)
    const recentDeliveries = ref([])
    const riders = ref([])

    const user = computed(() => store.getters.currentUser)

    const stats = computed(() => ({
      totalRiders: riders.value.length,
      totalDeliveries: recentDeliveries.value.length,
      activeDeliveries: recentDeliveries.value.filter(d => d.status === 'in_progress').length,
      completedDeliveries: recentDeliveries.value.filter(d => d.status === 'completed').length
    }))

    const riderStats = computed(() => ({
      active: riders.value.filter(r => r.status === 'active').length,
      inactive: riders.value.filter(r => r.status === 'inactive').length,
      suspended: riders.value.filter(r => r.status === 'suspended').length
    }))

    const deliveryStats = computed(() => ({
      pending: recentDeliveries.value.filter(d => d.status === 'pending').length,
      inProgress: recentDeliveries.value.filter(d => d.status === 'in_progress').length,
      completed: recentDeliveries.value.filter(d => d.status === 'completed').length
    }))

    const fetchData = async () => {
      loading.value = true
      try {
        // Fetch deliveries
        await store.dispatch('fetchDeliveries')
        recentDeliveries.value = store.getters.allDeliveries.slice(0, 10) || []

        // Fetch riders
        await store.dispatch('fetchRiders')
        riders.value = store.getters.allRiders || []
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
        recentDeliveries.value = []
        riders.value = []
      } finally {
        loading.value = false
      }
    }

    const getInitials = (name) => {
      if (!name) return '??'
      return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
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
      fetchData()
    })

    return {
      user,
      loading,
      recentDeliveries,
      stats,
      riderStats,
      deliveryStats,
      getInitials,
      formatDate,
      formatStatus
    }
  }
}
</script>
