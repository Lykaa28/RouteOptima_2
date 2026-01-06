<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600">
    <div class="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
      <div class="text-center mb-8">
        <img src="/LODS.png" alt="LODS Logo" class="w-24 h-24 mx-auto mb-4 object-contain">
        <h1 class="text-3xl font-bold text-gray-800">LODS</h1>
        <p class="text-gray-600">Lean on Delivery Services</p>
      </div>
      
      <form @submit.prevent="handleLogin">
        <div class="mb-4">
          <label class="block text-gray-700 text-sm font-bold mb-2">Email</label>
          <input 
            v-model="credentials.email" 
            type="email" 
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="juan@gmail.com"
          />
        </div>
        
        <div class="mb-6">
          <label class="block text-gray-700 text-sm font-bold mb-2">Password</label>
          <input
            v-model="credentials.password"
            type="password"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Enter password"
          />
          <div class="text-right mt-2">
            <button
              type="button"
              @click="showForgotPassword = true"
              class="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
            >
              Forgot Password?
            </button>
          </div>
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-indigo-600 text-white font-bold py-2 px-4 rounded-md hover:bg-indigo-700 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <i v-if="loading" class="fas fa-spinner fa-spin mr-2"></i>
          <span v-if="loading">Logging in...</span>
          <span v-else>Login</span>
        </button>

        <div v-if="error" class="mt-4 p-4 rounded-lg" :class="errorType === 'Account Suspended' || errorType === 'Account Inactive' ? 'bg-yellow-100 border border-yellow-400' : 'bg-red-100 border border-red-400'">
          <div class="flex items-start">
            <i class="fas fa-exclamation-triangle text-2xl mr-3" :class="errorType === 'Account Suspended' || errorType === 'Account Inactive' ? 'text-yellow-600' : 'text-red-600'"></i>
            <div>
              <h3 v-if="errorType" class="font-bold mb-1" :class="errorType === 'Account Suspended' || errorType === 'Account Inactive' ? 'text-yellow-800' : 'text-red-800'">
                {{ errorType }}
              </h3>
              <p class="text-sm" :class="errorType === 'Account Suspended' || errorType === 'Account Inactive' ? 'text-yellow-700' : 'text-red-700'">
                {{ error }}
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>

    <!-- Forgot Password Modal -->
    <ForgotPasswordModal
      v-if="showForgotPassword"
      @close="showForgotPassword = false"
    />
  </div>
</template>

<script>
import { ref } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { usePostHog } from '../composables/usePostHog'
import ForgotPasswordModal from './ForgotPasswordModal.vue'

export default {
  name: 'LoginView',
  components: {
    ForgotPasswordModal
  },
  setup() {
    const store = useStore()
    const router = useRouter()
    const { identify, track } = usePostHog()

    const credentials = ref({
      email: '',
      password: ''
    })

    const loading = ref(false)
    const error = ref('')
    const errorType = ref('')
    const showForgotPassword = ref(false)

    const handleLogin = async () => {
      loading.value = true
      error.value = ''
      errorType.value = ''

      const result = await store.dispatch('login', credentials.value)

      if (result.success) {
        // Track successful login and identify user
        identify(result.user.id, {
          email: result.user.email,
          name: result.user.name,
          role: result.user.role,
          status: result.user.status
        })

        track('user_logged_in', {
          role: result.user.role,
          login_method: 'email'
        })

        if (result.user.role === 'admin') {
          router.push('/admin/dashboard')
        } else {
          router.push('/rider/route')
        }
      } else {
        // Track failed login attempt
        track('login_failed', {
          error_type: result.errorType || 'unknown',
          email: credentials.value.email
        })

        error.value = result.error
        errorType.value = result.errorType || ''
      }

      loading.value = false
    }

    return {
      credentials,
      loading,
      error,
      errorType,
      showForgotPassword,
      handleLogin
    }
  }
}
</script>