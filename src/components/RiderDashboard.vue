<template>
  <div class="min-h-screen bg-gray-100">
    <nav class="bg-indigo-600 text-white shadow-lg">
      <div class="container mx-auto px-4">
        <div class="flex justify-between items-center py-4">
          <h1 class="text-2xl font-bold">
            <i class="fas fa-motorcycle mr-2"></i>
            Rider Dashboard
          </h1>

          <!-- User Menu Dropdown -->
          <div class="relative">
            <button
              @click="toggleDropdown"
              class="flex items-center space-x-3 bg-white bg-opacity-10 hover:bg-opacity-20 px-4 py-2 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
            >
              <div class="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center font-bold">
                {{ getInitials() }}
              </div>
              <div class="text-left hidden sm:block">
                <div class="text-sm font-medium">{{ user?.name }}</div>
                <div class="text-xs text-indigo-200">{{ formatRole(user?.role) }}</div>
              </div>
              <i class="fas fa-chevron-down text-sm transition-transform" :class="{ 'rotate-180': showDropdown }"></i>
            </button>

            <!-- Dropdown Menu -->
            <div
              v-show="showDropdown"
              @click="showDropdown = false"
              class="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl overflow-hidden z-50 border border-gray-200"
            >
              <!-- User Info Header -->
              <div class="px-4 py-3 bg-gray-50 border-b border-gray-200">
                <div class="flex items-center space-x-3">
                  <div class="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center text-white font-bold">
                    {{ getInitials() }}
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-gray-900">{{ user?.name }}</p>
                    <p class="text-xs text-gray-500">{{ user?.email }}</p>
                  </div>
                </div>
              </div>

              <!-- Menu Items -->
              <div class="py-1">
                <router-link
                  to="/rider/profile"
                  class="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                >
                  <i class="fas fa-user-circle w-5 mr-3 text-gray-400"></i>
                  <span class="font-medium">My Profile</span>
                </router-link>

                <div class="border-t border-gray-100"></div>

                <button
                  @click="logout"
                  class="w-full flex items-center px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <i class="fas fa-sign-out-alt w-5 mr-3 text-red-400"></i>
                  <span class="font-medium">Logout</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
    
    <div class="container mx-auto px-4 py-6">
      <div class="bg-white rounded-lg shadow mb-6">
        <div class="flex border-b">
          <router-link
            to="/rider/dashboard"
            class="px-6 py-3 hover:bg-gray-100 font-medium"
            :class="{ 'bg-indigo-100 text-indigo-600': $route.name === 'RiderDashboardHome' }"
          >
            <i class="fas fa-tachometer-alt mr-2"></i>
            Dashboard
          </router-link>
          <router-link
            to="/rider/route"
            class="px-6 py-3 hover:bg-gray-100 font-medium"
            :class="{ 'bg-indigo-100 text-indigo-600': $route.name === 'RouteFinder' }"
          >
            <i class="fas fa-map-marked-alt mr-2"></i>
            Route Finder
          </router-link>
          <router-link
            to="/rider/history"
            class="px-6 py-3 hover:bg-gray-100 font-medium"
            :class="{ 'bg-indigo-100 text-indigo-600': $route.name === 'DeliveryHistory' }"
          >
            <i class="fas fa-history mr-2"></i>
            Delivery History
          </router-link>
        </div>
      </div>
      
      <router-view />
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'

export default {
  name: 'RiderDashboard',
  setup() {
    const store = useStore()
    const router = useRouter()

    const user = computed(() => store.getters.currentUser)
    const showDropdown = ref(false)

    const toggleDropdown = () => {
      showDropdown.value = !showDropdown.value
    }

    const getInitials = () => {
      if (!user.value?.name) return '??'
      return user.value.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
    }

    const formatRole = (role) => {
      if (!role) return ''
      return role.charAt(0).toUpperCase() + role.slice(1)
    }

    const logout = () => {
      showDropdown.value = false
      store.dispatch('logout')
      router.push('/login')
    }

    // Close dropdown when clicking outside
    const handleClickOutside = (event) => {
      const dropdown = event.target.closest('.relative')
      if (!dropdown) {
        showDropdown.value = false
      }
    }

    onMounted(() => {
      document.addEventListener('click', handleClickOutside)
    })

    onUnmounted(() => {
      document.removeEventListener('click', handleClickOutside)
    })

    return {
      user,
      showDropdown,
      toggleDropdown,
      getInitials,
      formatRole,
      logout
    }
  }
}
</script>