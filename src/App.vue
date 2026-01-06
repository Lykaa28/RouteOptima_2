<template>
  <div id="app">
    <router-view />
    <ToastContainer />
    <ConfirmContainer />
  </div>
</template>

<script>
import { onMounted } from 'vue'
import { useStore } from 'vuex'
import ToastContainer from './components/ToastContainer.vue'
import ConfirmContainer from './components/ConfirmContainer.vue'

export default {
  name: 'App',
  components: {
    ToastContainer,
    ConfirmContainer
  },
  setup() {
    const store = useStore()

    onMounted(() => {
      // Check for existing token on app load
      const token = localStorage.getItem('token')
      const user = localStorage.getItem('user')
      
      if (token && user) {
        try {
          const userData = JSON.parse(user)
          store.commit('SET_TOKEN', token)
          store.commit('SET_USER', userData)
        } catch (error) {
          // Clear invalid data
          localStorage.removeItem('token')
          localStorage.removeItem('user')
        }
      }
    })

    return {}
  }
}
</script>
