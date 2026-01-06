<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600">
    <div class="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
      <div class="text-center mb-8">
        <i class="fas fa-lock text-5xl text-indigo-600 mb-4"></i>
        <h1 class="text-3xl font-bold text-gray-800">Reset Password</h1>
        <p class="text-gray-600">Enter your new password</p>
      </div>

      <form @submit.prevent="handleResetPassword">
        <div class="mb-4">
          <label class="block text-gray-700 text-sm font-bold mb-2">Email</label>
          <input
            v-model="formData.email"
            type="email"
            required
            readonly
            class="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 focus:outline-none"
            placeholder="your@email.com"
          />
        </div>

        <div class="mb-4">
          <label class="block text-gray-700 text-sm font-bold mb-2">New Password</label>
          <input
            v-model="formData.password"
            type="password"
            required
            minlength="8"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Minimum 8 characters"
          />
        </div>

        <div class="mb-6">
          <label class="block text-gray-700 text-sm font-bold mb-2">Confirm Password</label>
          <input
            v-model="formData.password_confirmation"
            type="password"
            required
            minlength="8"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Re-enter your password"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-indigo-600 text-white font-bold py-2 px-4 rounded-md hover:bg-indigo-700 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <i v-if="loading" class="fas fa-spinner fa-spin mr-2"></i>
          <span v-if="loading">Resetting Password...</span>
          <span v-else>Reset Password</span>
        </button>

        <div v-if="success" class="mt-4 p-4 rounded-lg bg-green-100 border border-green-400">
          <div class="flex items-start">
            <i class="fas fa-check-circle text-2xl text-green-600 mr-3"></i>
            <div>
              <h3 class="font-bold text-green-800 mb-1">Success!</h3>
              <p class="text-sm text-green-700">{{ success }}</p>
              <button
                @click="goToLogin"
                class="mt-3 text-sm text-indigo-600 hover:text-indigo-800 font-medium"
              >
                Click here to login
              </button>
            </div>
          </div>
        </div>

        <div v-if="error" class="mt-4 p-4 rounded-lg bg-red-100 border border-red-400">
          <div class="flex items-start">
            <i class="fas fa-exclamation-triangle text-2xl text-red-600 mr-3"></i>
            <div>
              <h3 class="font-bold text-red-800 mb-1">Error</h3>
              <p class="text-sm text-red-700">{{ error }}</p>
            </div>
          </div>
        </div>

        <div class="text-center mt-6">
          <button
            type="button"
            @click="goToLogin"
            class="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
          >
            Back to Login
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import axios from 'axios'

export default {
  name: 'ResetPasswordView',
  setup() {
    const router = useRouter()
    const route = useRoute()

    const formData = ref({
      email: '',
      token: '',
      password: '',
      password_confirmation: ''
    })

    const loading = ref(false)
    const success = ref('')
    const error = ref('')

    onMounted(() => {
      // Get token and email from URL query params
      formData.value.token = route.query.token || ''
      formData.value.email = route.query.email || ''

      if (!formData.value.token || !formData.value.email) {
        error.value = 'Invalid reset link. Please request a new password reset.'
      }
    })

    const handleResetPassword = async () => {
      loading.value = true
      success.value = ''
      error.value = ''

      // Validate passwords match
      if (formData.value.password !== formData.value.password_confirmation) {
        error.value = 'Passwords do not match'
        loading.value = false
        return
      }

      try {
        const response = await axios.post('http://localhost:8000/api/auth/reset-password', formData.value)

        success.value = response.data.message

        // Clear form
        formData.value.password = ''
        formData.value.password_confirmation = ''

        // Redirect to login after 3 seconds
        setTimeout(() => {
          goToLogin()
        }, 3000)
      } catch (err) {
        if (err.response?.data?.errors) {
          // Laravel validation errors
          const errors = err.response.data.errors
          error.value = Object.values(errors).flat().join(', ')
        } else {
          error.value = err.response?.data?.error || 'Failed to reset password. Please try again.'
        }
      } finally {
        loading.value = false
      }
    }

    const goToLogin = () => {
      router.push('/')
    }

    return {
      formData,
      loading,
      success,
      error,
      handleResetPassword,
      goToLogin
    }
  }
}
</script>
