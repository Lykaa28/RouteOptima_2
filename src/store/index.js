// store/index.js - Vuex Store Configuration
import { createStore } from 'vuex'
import axios from 'axios'
import { posthog } from '../plugins/posthog'

export default createStore({
  state: {
    user: null,
    token: null,
    deliveries: [],
    riders: [],
    currentRoute: null,
    locations: []
  },
  
  mutations: {
    SET_USER(state, user) {
      state.user = user
    },
    
    SET_TOKEN(state, token) {
      state.token = token
      if (token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      }
    },
    
    SET_DELIVERIES(state, deliveries) {
      state.deliveries = deliveries
    },
    
    SET_RIDERS(state, riders) {
      state.riders = riders
    },
    
    SET_CURRENT_ROUTE(state, route) {
      state.currentRoute = route
    },
    
    SET_LOCATIONS(state, locations) {
      state.locations = locations
    },
    
    LOGOUT(state) {
      state.user = null
      state.token = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      delete axios.defaults.headers.common['Authorization']
    }
  },
  
  actions: {
    async login({ commit }, credentials) {
      try {
        const response = await axios.post('/auth/login', credentials)
        const { user, token } = response.data

        commit('SET_USER', user)
        commit('SET_TOKEN', token)

        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))

        return { success: true, user }
      } catch (error) {
        console.error('Login error:', error)

        // Check for suspended/inactive account error
        if (error.response?.status === 403) {
          return {
            success: false,
            error: error.response?.data?.message || 'Access denied',
            errorType: error.response?.data?.error
          }
        }

        return {
          success: false,
          error: error.response?.data?.message || 'Login failed'
        }
      }
    },
    
    async fetchDeliveries({ commit }) {
      try {
        const response = await axios.get('/deliveries')
        commit('SET_DELIVERIES', response.data.data)
      } catch (error) {
        console.error('Error fetching deliveries:', error)
      }
    },

    async fetchDeliveryHistory({ commit }) {
      try {
        const response = await axios.get('/deliveries/my-history')
        commit('SET_DELIVERIES', response.data.data)
        return { success: true, data: response.data.data }
      } catch (error) {
        console.error('Error fetching delivery history:', error)
        return { success: false, error: error.response?.data?.message, data: [] }
      }
    },
    
    async fetchRiders({ commit }) {
      try {
        const response = await axios.get('/riders')
        commit('SET_RIDERS', response.data.data)
      } catch (error) {
        console.error('Error fetching riders:', error)
      }
    },
    
    async calculateRoute({ commit }, { start, end }) {
      try {
        const response = await axios.post('/routes/calculate', { start, end })
        const routeData = response.data.data

        // Track route calculation
        if (posthog?.__loaded) {
          posthog.capture('route_calculated', {
            has_route: !!routeData,
            distance: routeData?.distance,
            duration: routeData?.duration
          })
        }

        commit('SET_CURRENT_ROUTE', routeData)
        return routeData
      } catch (error) {
        console.error('Error calculating route:', error)
        return null
      }
    },
    
    async createDelivery({ dispatch }, deliveryData) {
      try {
        console.log('Creating delivery with data:', deliveryData)
        await axios.post('/deliveries', deliveryData)
        await dispatch('fetchDeliveries')

        // Track delivery creation
        if (posthog?.__loaded) {
          posthog.capture('delivery_created', {
            has_pickup: !!deliveryData.pickup_address,
            has_delivery: !!deliveryData.delivery_address
          })
        }

        return { success: true }
      } catch (error) {
        console.error('Error creating delivery:', error)
        console.error('Validation errors:', error.response?.data?.errors)
        console.error('Full response:', error.response?.data)
        return { success: false, error: error.response?.data?.message }
      }
    },
    
    async createRider({ dispatch }, riderData) {
      try {
        const response = await axios.post('/riders', riderData)
        await dispatch('fetchRiders')
        return { success: true, data: response.data.data }
      } catch (error) {
        console.error('Error creating rider:', error)
        return { success: false, error: error.response?.data?.message }
      }
    },
    
    async updateRider({ dispatch }, { id, data }) {
      try {
        const response = await axios.put(`/riders/${id}`, data)
        await dispatch('fetchRiders')
        return { success: true, data: response.data.data }
      } catch (error) {
        console.error('Error updating rider:', error)
        return { success: false, error: error.response?.data?.message }
      }
    },
    
    async updateRiderStatus({ dispatch }, { id, status }) {
      try {
        const response = await axios.put(`/riders/${id}/status`, { status })
        await dispatch('fetchRiders')

        // Track rider status change
        if (posthog?.__loaded) {
          posthog.capture('rider_status_updated', {
            rider_id: id,
            new_status: status
          })
        }

        return { success: true, data: response.data.data }
      } catch (error) {
        console.error('Error updating rider status:', error)
        return { success: false, error: error.response?.data?.message }
      }
    },
    
    async updateDeliveryStatus({ dispatch }, { id, status }) {
      try {
        const response = await axios.put(`/deliveries/${id}/status`, { status })
        await dispatch('fetchDeliveries')
        return { success: true, data: response.data.data }
      } catch (error) {
        console.error('Error updating delivery status:', error)
        return { success: false, error: error.response?.data?.message }
      }
    },
    
    async startDelivery({ dispatch }, deliveryId) {
      try {
        const response = await axios.post('/deliveries/start', { delivery_id: deliveryId })
        await dispatch('fetchDeliveries')
        return { success: true, data: response.data.data }
      } catch (error) {
        console.error('Error starting delivery:', error)
        return { success: false, error: error.response?.data?.message }
      }
    },

    async completeDelivery({ dispatch }, deliveryId) {
      try {
        const response = await axios.put(`/deliveries/${deliveryId}/complete`)
        await dispatch('fetchDeliveries')

        // Track delivery completion
        if (posthog?.__loaded) {
          posthog.capture('delivery_completed', {
            delivery_id: deliveryId
          })
        }

        return { success: true, data: response.data.data }
      } catch (error) {
        console.error('Error completing delivery:', error)
        return { success: false, error: error.response?.data?.message }
      }
    },

    async createLocation({ commit }, locationData) {
      try {
        console.log('Creating location with data:', locationData)
        const response = await axios.post('/locations', locationData)
        return { success: true, data: response.data.data }
      } catch (error) {
        console.error('Error creating location:', error)
        console.error('Validation errors:', error.response?.data?.errors)
        console.error('Full response:', error.response?.data)
        return { success: false, error: error.response?.data?.message }
      }
    },

    logout({ commit }) {
      // Track logout event before clearing data
      if (posthog?.__loaded) {
        posthog.capture('user_logged_out')
        posthog.reset()
      }
      commit('LOGOUT')
    }
  },
  
  getters: {
    isAuthenticated: state => !!state.token,
    currentUser: state => state.user,
    userRole: state => state.user?.role,
    allDeliveries: state => state.deliveries,
    allRiders: state => state.riders,
    activeRoute: state => state.currentRoute
  }
})