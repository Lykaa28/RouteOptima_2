// main.js - Vue Application Entry Point
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import axios from 'axios'
import PostHogPlugin from './plugins/posthog'
import './style.css'
import 'leaflet/dist/leaflet.css'

// Configure Axios defaults
axios.defaults.baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
axios.defaults.headers.common['Accept'] = 'application/json'

// Add token to requests if available
const token = localStorage.getItem('token')
if (token) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
}

// Add axios interceptor to handle 401 (Unauthorized) errors
// This handles when a user is logged out from another session
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear local storage and redirect to login
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      delete axios.defaults.headers.common['Authorization']

      // Only redirect if not already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'

        // Show a message (you can enhance this with a toast notification)
        setTimeout(() => {
          alert('Your session has expired or you have been logged in from another device. Please login again.')
        }, 100)
      }
    }
    return Promise.reject(error)
  }
)

// Create Vue app
const app = createApp(App)

// Use plugins
app.use(store)
app.use(router)
app.use(PostHogPlugin)

app.mount('#app')