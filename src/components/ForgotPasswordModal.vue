<template>
  <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div class="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800">Forgot Password</h2>
        <button
          @click="$emit('close')"
          class="text-gray-500 hover:text-gray-700 text-3xl leading-none font-light w-8 h-8 flex items-center justify-center"
          aria-label="Close"
        >
          ×
        </button>
      </div>

      <p class="text-gray-600 mb-6">
        Enter your email address and we'll send you a link to reset your password.
      </p>

      <form @submit.prevent="handleSubmit">
        <div class="mb-4">
          <label class="block text-gray-700 text-sm font-bold mb-2">Email</label>
          <input
            v-model="email"
            type="email"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="your@email.com"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-indigo-600 text-white font-bold py-2 px-4 rounded-md hover:bg-indigo-700 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed mb-4"
        >
          <i v-if="loading" class="fas fa-spinner fa-spin mr-2"></i>
          <span v-if="loading">Sending...</span>
          <span v-else>Send Reset Link</span>
        </button>

        <div v-if="success" class="p-4 rounded-lg bg-green-100 border border-green-400">
          <div class="flex items-start">
            <i class="fas fa-check-circle text-2xl text-green-600 mr-3"></i>
            <div>
              <h3 class="font-bold text-green-800 mb-1">Email Sent</h3>
              <p class="text-sm text-green-700">{{ successMessage }}</p>
              <div v-if="resetUrl" class="mt-3 p-2 bg-white rounded border border-green-300">
                <p class="text-xs text-gray-600 mb-1">Development Mode - Reset Link:</p>
                <a :href="resetUrl" class="text-xs text-indigo-600 hover:text-indigo-800 break-all">{{ resetUrl }}</a>
              </div>
            </div>
          </div>
        </div>

        <div v-if="error" class="p-4 rounded-lg bg-red-100 border border-red-400">
          <div class="flex items-start">
            <i class="fas fa-exclamation-triangle text-2xl text-red-600 mr-3"></i>
            <div>
              <h3 class="font-bold text-red-800 mb-1">Error</h3>
              <p class="text-sm text-red-700">{{ error }}</p>
            </div>
          </div>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import axios from 'axios'

export default {
  name: 'ForgotPasswordModal',
  emits: ['close'],
  setup() {
    const email = ref('')
    const loading = ref(false)
    const success = ref(false)
    const successMessage = ref('')
    const resetUrl = ref('')
    const error = ref('')

    const handleSubmit = async () => {
      loading.value = true
      success.value = false
      error.value = ''
      resetUrl.value = ''

      try {
        const response = await axios.post('http://localhost:8000/api/auth/forgot-password', {
          email: email.value
        })

        success.value = true
        successMessage.value = response.data.message

        // In development, show the reset URL
        if (response.data.reset_url) {
          resetUrl.value = response.data.reset_url
        }
      } catch (err) {
        error.value = err.response?.data?.message || 'Failed to send reset link. Please try again.'
      } finally {
        loading.value = false
      }
    }

    return {
      email,
      loading,
      success,
      successMessage,
      resetUrl,
      error,
      handleSubmit
    }
  }
}
</script>
