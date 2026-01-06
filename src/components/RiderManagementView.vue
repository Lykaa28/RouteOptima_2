<template>
  <div class="bg-white rounded-lg shadow">
    <div class="p-6 border-b">
      <div class="flex justify-between items-center">
        <h2 class="text-xl font-semibold text-gray-900">
          <i class="fas fa-users mr-2"></i>
          Rider Management
        </h2>
        <button 
          @click="showAddModal = true"
          class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm"
        >
          <i class="fas fa-plus mr-2"></i>
          Add Rider
        </button>
      </div>
    </div>
    
    <div class="p-6">
      <!-- Search and Filters -->
      <div class="mb-6 flex flex-wrap gap-4">
        <div class="flex-1 min-w-64">
          <label class="block text-sm font-medium text-gray-700 mb-2">Search</label>
          <input 
            v-model="searchQuery"
            type="text" 
            placeholder="Search by name, email, or phone..."
            class="border border-gray-300 rounded-md px-3 py-2 text-sm w-full"
          />
        </div>
        
        <div class="flex-1 min-w-48">
          <label class="block text-sm font-medium text-gray-700 mb-2">Status</label>
          <select 
            v-model="statusFilter"
            class="border border-gray-300 rounded-md px-3 py-2 text-sm w-full"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>
      
      <!-- Loading State -->
      <div v-if="loading" class="text-center py-8">
        <i class="fas fa-spinner fa-spin text-2xl text-gray-400"></i>
        <p class="text-gray-600 mt-2">Loading riders...</p>
      </div>
      
      <!-- Riders Table -->
      <div v-else-if="filteredRiders.length > 0" class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rider
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Contact
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Deliveries
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="rider in paginatedRiders" :key="rider.id">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="flex-shrink-0 h-10 w-10">
                    <div class="h-10 w-10 rounded-full bg-indigo-500 flex items-center justify-center">
                      <span class="text-white font-medium">
                        {{ getInitials(rider.name) }}
                      </span>
                    </div>
                  </div>
                  <div class="ml-4">
                    <div class="text-sm font-medium text-gray-900">
                      {{ rider.name }}
                    </div>
                    <div class="text-sm text-gray-500">
                      ID: #{{ rider.id }}
                    </div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">{{ rider.email }}</div>
                <div class="text-sm text-gray-500">{{ rider.phone }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span 
                  class="inline-flex px-2 py-1 text-xs font-semibold rounded-full"
                  :class="getStatusColor(rider.status)"
                >
                  {{ formatStatus(rider.status) }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                <div>Total: {{ rider.total_deliveries || 0 }}</div>
                <div class="text-gray-500">This month: {{ rider.monthly_deliveries || 0 }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button 
                  @click="viewRider(rider)"
                  class="text-indigo-600 hover:text-indigo-900 mr-3"
                >
                  View
                </button>
                <button 
                  @click="editRider(rider)"
                  class="text-blue-600 hover:text-blue-900 mr-3"
                >
                  Edit
                </button>
                <button 
                  @click="toggleRiderStatus(rider)"
                  :class="rider.status === 'active' ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'"
                >
                  {{ rider.status === 'active' ? 'Suspend' : 'Activate' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <!-- Empty State -->
      <div v-else class="text-center py-8">
        <i class="fas fa-user-slash text-4xl text-gray-400 mb-4"></i>
        <h3 class="text-lg font-medium text-gray-900 mb-2">No riders found</h3>
        <p class="text-gray-600">No riders match your current search or filters.</p>
      </div>
      
      <!-- Pagination -->
      <div v-if="filteredRiders.length > itemsPerPage" class="mt-6 flex justify-between items-center">
        <div class="text-sm text-gray-700">
          Showing {{ (currentPage - 1) * itemsPerPage + 1 }} to 
          {{ Math.min(currentPage * itemsPerPage, filteredRiders.length) }} of 
          {{ filteredRiders.length }} results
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
    
    <!-- Add/Edit Rider Modal -->
    <div v-if="showAddModal || editingRider" class="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-medium">
            {{ editingRider ? 'Edit Rider' : 'Add New Rider' }}
          </h3>
          <button @click="closeModal" class="text-gray-400 hover:text-gray-600">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <form @submit.prevent="submitRider" class="space-y-4">
          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
              <input
                v-model="riderForm.first_name"
                type="text"
                required
                class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                placeholder="John"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Middle Name</label>
              <input
                v-model="riderForm.middle_name"
                type="text"
                class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                placeholder="Smith"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
              <input
                v-model="riderForm.last_name"
                type="text"
                required
                class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                placeholder="Doe"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input 
              v-model="riderForm.email"
              type="email" 
              required
              class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
            <div class="flex">
              <span class="inline-flex items-center px-3 text-sm text-gray-900 bg-gray-200 border border-r-0 border-gray-300 rounded-l-md">
                +63
              </span>
              <input
                v-model="riderForm.phoneNumber"
                @input="handlePhoneInput"
                type="tel"
                required
                maxlength="9"
                pattern="[0-9]{9}"
                class="flex-1 border border-gray-300 rounded-r-md px-3 py-2 text-sm"
                placeholder="912345678"
              />
            </div>
            <p class="text-xs text-gray-500 mt-1">Enter 9-digit mobile number (e.g., 912345678)</p>
          </div>
          
          <div v-if="!editingRider">
            <label class="block text-sm font-medium text-gray-700 mb-1">Password *</label>
            <input
              v-model="riderForm.password"
              type="password"
              required
              minlength="8"
              class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              placeholder="Minimum 8 characters"
            />
          </div>

          <div v-if="!editingRider">
            <label class="block text-sm font-medium text-gray-700 mb-1">Confirm Password *</label>
            <input
              v-model="riderForm.password_confirmation"
              type="password"
              required
              minlength="8"
              class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              :class="{ 'border-red-500': riderForm.password && riderForm.password_confirmation && riderForm.password !== riderForm.password_confirmation }"
              placeholder="Re-enter password"
            />
            <p v-if="riderForm.password && riderForm.password_confirmation && riderForm.password !== riderForm.password_confirmation"
               class="text-red-500 text-xs mt-1">
              Passwords do not match
            </p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select 
              v-model="riderForm.status"
              class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
          
          <div class="flex justify-end space-x-3 mt-6">
            <button
              type="button"
              @click="closeModal"
              class="px-4 py-2 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50"
              :disabled="loading"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
              :disabled="loading"
            >
              <i v-if="loading" class="fas fa-spinner fa-spin mr-2"></i>
              {{ loading ? 'Processing...' : (editingRider ? 'Update' : 'Create') }}
            </button>
          </div>
        </form>
      </div>
    </div>
    
    <!-- Rider Detail Modal -->
    <div v-if="selectedRider" class="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-medium">Rider Details</h3>
          <button @click="selectedRider = null" class="text-gray-400 hover:text-gray-600">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="space-y-3">
            <div>
              <label class="block text-sm font-medium text-gray-700">Name</label>
              <p class="text-sm text-gray-900">{{ selectedRider.name }}</p>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700">Email</label>
              <p class="text-sm text-gray-900">{{ selectedRider.email }}</p>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700">Phone</label>
              <p class="text-sm text-gray-900">{{ selectedRider.phone }}</p>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700">Status</label>
              <span 
                class="inline-flex px-2 py-1 text-xs font-semibold rounded-full"
                :class="getStatusColor(selectedRider.status)"
              >
                {{ formatStatus(selectedRider.status) }}
              </span>
            </div>
          </div>
          
          <div class="space-y-3">
            <div>
              <label class="block text-sm font-medium text-gray-700">Total Deliveries</label>
              <p class="text-sm text-gray-900">{{ selectedRider.total_deliveries || 0 }}</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700">Employment Date</label>
              <p class="text-sm text-gray-900">{{ formatDate(selectedRider.created_at) }}</p>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700">Last Active</label>
              <p class="text-sm text-gray-900">{{ formatDate(selectedRider.last_active_at) }}</p>
            </div>
          </div>
        </div>
        
        <div class="mt-6 flex justify-end">
          <button 
            @click="selectedRider = null"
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
import { ref, computed, onMounted, reactive } from 'vue'
import { useStore } from 'vuex'
import { useToast } from '../composables/useToast'

export default {
  name: 'RiderManagementView',
  setup() {
    const store = useStore()
    const toast = useToast()
    
    const loading = ref(false)
    const selectedRider = ref(null)
    const editingRider = ref(null)
    const showAddModal = ref(false)
    const currentPage = ref(1)
    const itemsPerPage = ref(10)
    const searchQuery = ref('')
    const statusFilter = ref('')
    
    const riderForm = reactive({
      first_name: '',
      middle_name: '',
      last_name: '',
      email: '',
      phone: '',
      phoneNumber: '',
      password: '',
      password_confirmation: '',
      status: 'active'
    })
    
    const riders = computed(() => store.getters.allRiders)
    
    const filteredRiders = computed(() => {
      let filtered = [...riders.value]

      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        filtered = filtered.filter(rider =>
          (rider.name && rider.name.toLowerCase().includes(query)) ||
          (rider.email && rider.email.toLowerCase().includes(query)) ||
          (rider.phone && rider.phone.includes(query))
        )
      }

      if (statusFilter.value) {
        filtered = filtered.filter(rider => rider.status === statusFilter.value)
      }

      return filtered.sort((a, b) => {
        const nameA = a.name || ''
        const nameB = b.name || ''
        return nameA.localeCompare(nameB)
      })
    })
    
    const paginatedRiders = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage.value
      const end = start + itemsPerPage.value
      return filteredRiders.value.slice(start, end)
    })
    
    const totalPages = computed(() => {
      return Math.ceil(filteredRiders.value.length / itemsPerPage.value)
    })
    
    const handlePhoneInput = (event) => {
      // Only allow digits
      riderForm.phoneNumber = event.target.value.replace(/\D/g, '').slice(0, 9)
    }

    const fetchRiders = async () => {
      loading.value = true
      try {
        await store.dispatch('fetchRiders')
      } catch (error) {
        console.error('Error fetching riders:', error)
      } finally {
        loading.value = false
      }
    }
    
    const viewRider = (rider) => {
      selectedRider.value = rider
    }
    
    const editRider = (rider) => {
      editingRider.value = rider

      // Split name if separate fields are not available
      let firstName = rider.first_name || ''
      let middleName = rider.middle_name || ''
      let lastName = rider.last_name || ''

      // If separate fields are empty but name exists, try to split it
      if (!firstName && !lastName && rider.name) {
        const nameParts = rider.name.split(' ')
        if (nameParts.length === 1) {
          firstName = nameParts[0]
        } else if (nameParts.length === 2) {
          firstName = nameParts[0]
          lastName = nameParts[1]
        } else if (nameParts.length >= 3) {
          firstName = nameParts[0]
          middleName = nameParts.slice(1, -1).join(' ')
          lastName = nameParts[nameParts.length - 1]
        }
      }

      // Strip +63 from phone number for editing
      let phoneNumber = rider.phone || ''
      if (phoneNumber.startsWith('+63')) {
        phoneNumber = phoneNumber.substring(3)
      }

      Object.assign(riderForm, {
        first_name: firstName,
        middle_name: middleName,
        last_name: lastName,
        email: rider.email,
        phone: rider.phone,
        phoneNumber: phoneNumber,
        status: rider.status,
        password: '',
        password_confirmation: ''
      })
    }
    
    const closeModal = () => {
      showAddModal.value = false
      editingRider.value = null
      Object.assign(riderForm, {
        first_name: '',
        middle_name: '',
        last_name: '',
        email: '',
        phone: '',
        phoneNumber: '',
        password: '',
        password_confirmation: '',
        status: 'active'
      })
    }
    
    const submitRider = async () => {
      // Validate passwords match for new riders
      if (!editingRider.value && riderForm.password !== riderForm.password_confirmation) {
        toast.error('Password Mismatch', 'Passwords do not match. Please try again.')
        return
      }

      loading.value = true
      try {
        // Prepend +63 to phone number
        const fullPhoneNumber = `+63${riderForm.phoneNumber}`

        if (editingRider.value) {
          // Update rider
          const updateData = {
            first_name: riderForm.first_name,
            middle_name: riderForm.middle_name || '',
            last_name: riderForm.last_name,
            email: riderForm.email,
            phone: fullPhoneNumber,
            status: riderForm.status
          }

          // Only include password if it's provided
          if (riderForm.password) {
            updateData.password = riderForm.password
          }

          const result = await store.dispatch('updateRider', {
            id: editingRider.value.id,
            data: updateData
          })

          if (result.success) {
            toast.success('Success', 'Rider updated successfully!')
            closeModal()
            await fetchRiders()
          } else {
            toast.error('Error', result.error || 'Failed to update rider')
          }
        } else {
          // Create new rider
          const result = await store.dispatch('createRider', {
            first_name: riderForm.first_name,
            middle_name: riderForm.middle_name || '',
            last_name: riderForm.last_name,
            email: riderForm.email,
            phone: fullPhoneNumber,
            password: riderForm.password,
            status: riderForm.status
          })

          if (result.success) {
            toast.success('Success', 'Rider created successfully!')
            closeModal()
            await fetchRiders()
          } else {
            toast.error('Error', result.error || 'Failed to create rider')
          }
        }
      } catch (error) {
        console.error('Error submitting rider:', error)
        toast.error('Error', 'An unexpected error occurred. Please try again.')
      } finally {
        loading.value = false
      }
    }
    
    const toggleRiderStatus = async (rider) => {
      const newStatus = rider.status === 'active' ? 'suspended' : 'active'
      const actionText = newStatus === 'active' ? 'activate' : 'suspend'

      loading.value = true
      try {
        const result = await store.dispatch('updateRiderStatus', {
          id: rider.id,
          status: newStatus
        })

        if (result.success) {
          toast.success('Success', `Rider ${actionText} successfully!`)
          await fetchRiders()
        } else {
          toast.error('Error', result.error || `Failed to ${actionText} rider`)
        }
      } catch (error) {
        console.error('Error updating rider status:', error)
        toast.error('Error', 'An unexpected error occurred. Please try again.')
      } finally {
        loading.value = false
      }
    }
    
    const getInitials = (name) => {
      if (!name) return '??'
      return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
    }
    
    const getStatusColor = (status) => {
      const colors = {
        active: 'bg-green-100 text-green-800',
        inactive: 'bg-gray-100 text-gray-800',
        suspended: 'bg-red-100 text-red-800'
      }
      return colors[status] || 'bg-gray-100 text-gray-800'
    }
    
    const formatStatus = (status) => {
      return status.charAt(0).toUpperCase() + status.slice(1)
    }
    
    const formatDate = (dateString) => {
      if (!dateString) return 'N/A'
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    }
    
    onMounted(() => {
      fetchRiders()
    })
    
    return {
      loading,
      selectedRider,
      editingRider,
      showAddModal,
      currentPage,
      itemsPerPage,
      searchQuery,
      statusFilter,
      riderForm,
      filteredRiders,
      paginatedRiders,
      totalPages,
      handlePhoneInput,
      viewRider,
      editRider,
      closeModal,
      submitRider,
      toggleRiderStatus,
      getInitials,
      getStatusColor,
      formatStatus,
      formatDate
    }
  }
}
</script>