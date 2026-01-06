<template>
  <div class="bg-white rounded-lg shadow">
    <div class="p-6 border-b">
      <h2 class="text-xl font-semibold text-gray-900">
        <i class="fas fa-history mr-2"></i>
        Delivery History
      </h2>
    </div>
    
    <div class="p-6">
      <!-- Filters -->
      <div class="mb-6 flex flex-wrap gap-4">
        <div class="flex-1 min-w-64">
          <label class="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
          <div class="flex gap-2">
            <input 
              v-model="filters.startDate"
              type="date" 
              class="border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
            <span class="self-center text-gray-500">to</span>
            <input 
              v-model="filters.endDate"
              type="date" 
              class="border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
        </div>
        
        <div class="flex-1 min-w-48">
          <label class="block text-sm font-medium text-gray-700 mb-2">Status</label>
          <select
            v-model="filters.status"
            class="border border-gray-300 rounded-md px-3 py-2 text-sm w-full"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        
        <div class="self-end">
          <button 
            @click="applyFilters"
            class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm"
          >
            Apply Filters
          </button>
        </div>
      </div>
      
      <!-- Loading State -->
      <div v-if="loading" class="text-center py-8">
        <i class="fas fa-spinner fa-spin text-2xl text-gray-400"></i>
        <p class="text-gray-600 mt-2">Loading deliveries...</p>
      </div>
      
      <!-- Deliveries Table -->
      <div v-else-if="filteredDeliveries.length > 0" class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Delivery ID
              </th>
              <th v-if="isAdmin" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rider
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Route
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Distance
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Cost
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="delivery in paginatedDeliveries" :key="delivery.id">
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                #{{ delivery.id }}
              </td>
              <td v-if="isAdmin" class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                <div class="flex items-center">
                  <div class="flex-shrink-0 h-8 w-8">
                    <div class="h-8 w-8 rounded-full bg-indigo-500 flex items-center justify-center">
                      <span class="text-white text-xs font-medium">
                        {{ getRiderInitials(delivery.rider?.name) }}
                      </span>
                    </div>
                  </div>
                  <div class="ml-3">
                    <div class="text-sm font-medium text-gray-900">
                      {{ delivery.rider?.name || 'Unknown' }}
                    </div>
                    <div class="text-xs text-gray-500">
                      {{ delivery.rider?.email || 'N/A' }}
                    </div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 text-sm text-gray-900">
                <div>{{ delivery.start_location?.name || 'Unknown' }}</div>
                <div class="text-gray-500 text-xs">to</div>
                <div>{{ delivery.end_location?.name || 'Unknown' }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ delivery.distance }} km
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                ₱{{ delivery.estimated_cost }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  class="inline-flex px-2 py-1 text-xs font-semibold rounded-full"
                  :class="getStatusColor(delivery.status)"
                >
                  {{ formatStatus(delivery.status) }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ formatDate(delivery.created_at) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                <button
                  @click="viewDelivery(delivery)"
                  class="text-indigo-600 hover:text-indigo-900"
                >
                  View
                </button>
                <button
                  v-if="delivery.status === 'pending' && !isAdmin"
                  @click="handleStartDelivery(delivery)"
                  class="text-green-600 hover:text-green-900"
                >
                  Start
                </button>
                <button
                  v-if="delivery.status === 'in_progress'"
                  @click="handleCompleteDelivery(delivery)"
                  class="text-blue-600 hover:text-blue-900"
                >
                  Complete
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <!-- Empty State -->
      <div v-else class="text-center py-8">
        <i class="fas fa-box-open text-4xl text-gray-400 mb-4"></i>
        <h3 class="text-lg font-medium text-gray-900 mb-2">No deliveries found</h3>
        <p class="text-gray-600">No deliveries match your current filters.</p>
      </div>
      
      <!-- Pagination -->
      <div v-if="filteredDeliveries.length > itemsPerPage" class="mt-6 flex justify-between items-center">
        <div class="text-sm text-gray-700">
          Showing {{ (currentPage - 1) * itemsPerPage + 1 }} to 
          {{ Math.min(currentPage * itemsPerPage, filteredDeliveries.length) }} of 
          {{ filteredDeliveries.length }} results
        </div>
        <div class="flex space-x-2">
          <button 
            @click="currentPage--"
            :disabled="currentPage === 1"
            class="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <button 
            @click="currentPage++"
            :disabled="currentPage === totalPages"
            class="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </div>
    </div>
    
    <!-- Delivery Detail Modal -->
    <div v-if="selectedDelivery" class="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-medium">Delivery Details</h3>
          <button @click="selectedDelivery = null" class="text-gray-400 hover:text-gray-600">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="space-y-3">
          <div v-if="isAdmin">
            <label class="block text-sm font-medium text-gray-700">Rider</label>
            <p class="text-sm text-gray-900">{{ selectedDelivery.rider?.name || 'Unknown' }}</p>
            <p class="text-xs text-gray-500">{{ selectedDelivery.rider?.email || 'N/A' }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">From</label>
            <p class="text-sm text-gray-900">{{ selectedDelivery.start_location?.name || 'Unknown' }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">To</label>
            <p class="text-sm text-gray-900">{{ selectedDelivery.end_location?.name || 'Unknown' }}</p>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700">Distance</label>
              <p class="text-sm text-gray-900">{{ selectedDelivery.distance }} km</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Estimated Time</label>
              <p class="text-sm text-gray-900">{{ selectedDelivery.estimated_time }} min</p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700">Actual Cost</label>
              <p class="text-sm text-gray-900">₱{{ selectedDelivery.actual_cost || 'N/A' }}</p>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">Status</label>
            <span
              class="inline-flex px-2 py-1 text-xs font-semibold rounded-full mt-1"
              :class="getStatusColor(selectedDelivery.status)"
            >
              {{ formatStatus(selectedDelivery.status) }}
            </span>
          </div>

          <div v-if="selectedDelivery.started_at">
            <label class="block text-sm font-medium text-gray-700">Started At</label>
            <p class="text-sm text-gray-900">{{ formatDate(selectedDelivery.started_at) }}</p>
          </div>

          <div v-if="selectedDelivery.completed_at">
            <label class="block text-sm font-medium text-gray-700">Completed At</label>
            <p class="text-sm text-gray-900">{{ formatDate(selectedDelivery.completed_at) }}</p>
          </div>
        </div>
        
        <div class="mt-6 flex justify-end">
          <button 
            @click="selectedDelivery = null"
            class="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-md"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useToast } from '../composables/useToast'
import { useConfirm } from '../composables/useConfirm'

export default {
  name: 'DeliveryHistoryView',
  setup() {
    const store = useStore()
    const toast = useToast()
    const confirm = useConfirm()

    const loading = ref(false)
    const selectedDelivery = ref(null)
    const currentPage = ref(1)
    const itemsPerPage = ref(10)

    // Check if current user is admin
    const isAdmin = computed(() => store.getters.userRole === 'admin')
    
    const filters = ref({
      startDate: '',
      endDate: '',
      status: ''
    })
    
    const deliveries = computed(() => store.getters.allDeliveries)
    
    const filteredDeliveries = computed(() => {
      let filtered = [...deliveries.value]
      
      if (filters.value.status) {
        filtered = filtered.filter(d => d.status === filters.value.status)
      }
      
      if (filters.value.startDate) {
        filtered = filtered.filter(d => d.created_at >= filters.value.startDate)
      }
      
      if (filters.value.endDate) {
        filtered = filtered.filter(d => d.created_at <= filters.value.endDate)
      }
      
      return filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    })
    
    const paginatedDeliveries = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage.value
      const end = start + itemsPerPage.value
      return filteredDeliveries.value.slice(start, end)
    })
    
    const totalPages = computed(() => {
      return Math.ceil(filteredDeliveries.value.length / itemsPerPage.value)
    })
    
    const fetchDeliveries = async () => {
      loading.value = true
      try {
        await store.dispatch('fetchDeliveries')
      } catch (error) {
        console.error('Error fetching deliveries:', error)
      } finally {
        loading.value = false
      }
    }
    
    const applyFilters = () => {
      currentPage.value = 1
      // Filters are reactive, so they'll automatically apply
    }
    
    const viewDelivery = (delivery) => {
      selectedDelivery.value = delivery
    }

    const handleStartDelivery = async (delivery) => {
      const confirmed = await confirm.info({
        title: 'Start Delivery',
        message: `Are you sure you want to start delivery #${delivery.id}? This will change the status to "In Progress".`,
        confirmText: 'Start Delivery',
        cancelText: 'Cancel'
      })

      if (!confirmed) {
        return
      }

      loading.value = true
      try {
        const result = await store.dispatch('startDelivery', delivery.id)
        if (result.success) {
          toast.success('Success', `Delivery #${delivery.id} started successfully!`)
          await fetchDeliveries()
        } else {
          toast.error('Error', result.error || 'Failed to start delivery')
        }
      } catch (error) {
        console.error('Error starting delivery:', error)
        toast.error('Error', 'Failed to start delivery. Please try again.')
      } finally {
        loading.value = false
      }
    }

    const handleCompleteDelivery = async (delivery) => {
      const confirmed = await confirm.confirm({
        title: 'Complete Delivery',
        message: `Are you sure you want to mark delivery #${delivery.id} as completed? This action will finalize the delivery.`,
        confirmText: 'Complete Delivery',
        cancelText: 'Cancel'
      })

      if (!confirmed) {
        return
      }

      loading.value = true
      try {
        const result = await store.dispatch('completeDelivery', delivery.id)
        if (result.success) {
          toast.success('Success', `Delivery #${delivery.id} completed successfully!`)
          await fetchDeliveries()
        } else {
          toast.error('Error', result.error || 'Failed to complete delivery')
        }
      } catch (error) {
        console.error('Error completing delivery:', error)
        toast.error('Error', 'Failed to complete delivery. Please try again.')
      } finally {
        loading.value = false
      }
    }

    const getStatusColor = (status) => {
      const colors = {
        pending: 'bg-yellow-100 text-yellow-800',
        in_progress: 'bg-blue-100 text-blue-800',
        completed: 'bg-green-100 text-green-800',
        cancelled: 'bg-red-100 text-red-800'
      }
      return colors[status] || 'bg-gray-100 text-gray-800'
    }
    
    const formatStatus = (status) => {
      return status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
    }
    
    const formatDate = (dateString) => {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    const getRiderInitials = (name) => {
      if (!name) return '?'
      return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
    }

    onMounted(() => {
      fetchDeliveries()
    })
    
    return {
      loading,
      selectedDelivery,
      currentPage,
      itemsPerPage,
      filters,
      filteredDeliveries,
      paginatedDeliveries,
      totalPages,
      isAdmin,
      applyFilters,
      viewDelivery,
      handleStartDelivery,
      handleCompleteDelivery,
      getStatusColor,
      formatStatus,
      formatDate,
      getRiderInitials
    }
  }
}
</script>