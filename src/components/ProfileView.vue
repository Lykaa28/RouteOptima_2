<template>
  <div class="bg-white rounded-lg shadow">
    <!-- Header -->
    <div class="p-6 border-b">
      <h2 class="text-2xl font-bold">
        <i class="fas fa-user-circle mr-2"></i>
        My Profile
      </h2>
      <p class="text-gray-600 mt-1">Manage your account information</p>
    </div>

    <!-- Content -->
    <div class="p-6">
      <!-- Profile Avatar Section -->
      <div class="flex items-center space-x-6 mb-8 pb-6 border-b">
        <div class="flex-shrink-0">
          <div class="w-24 h-24 bg-indigo-500 rounded-full flex items-center justify-center text-white text-3xl font-bold">
            {{ getInitials() }}
          </div>
        </div>
        <div>
          <h3 class="text-xl font-semibold text-gray-900">{{ user?.name }}</h3>
          <p class="text-gray-600">{{ user?.email }}</p>
          <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 mt-2">
            <i class="fas fa-motorcycle mr-1"></i>
            {{ formatRole(user?.role) }}
          </span>
        </div>
      </div>

      <!-- Edit Mode Toggle -->
      <div class="mb-6 flex justify-end">
        <button
          v-if="!editMode"
          @click="enableEditMode"
          class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
        >
          <i class="fas fa-edit mr-2"></i>
          Edit Profile
        </button>
        <div v-else class="space-x-3">
          <button
            @click="cancelEdit"
            class="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
          >
            <i class="fas fa-times mr-2"></i>
            Cancel
          </button>
          <button
            @click="saveProfile"
            :disabled="saving"
            class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <i v-if="saving" class="fas fa-spinner fa-spin mr-2"></i>
            <i v-else class="fas fa-save mr-2"></i>
            {{ saving ? 'Saving...' : 'Save Changes' }}
          </button>
        </div>
      </div>

      <!-- Profile Form -->
      <form @submit.prevent="saveProfile" class="space-y-6">
        <!-- Personal Information Section -->
        <div class="bg-gray-50 rounded-lg p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">
            <i class="fas fa-user mr-2 text-indigo-600"></i>
            Personal Information
          </h3>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">First Name</label>
              <input
                v-model="profileForm.first_name"
                type="text"
                :disabled="!editMode"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="John"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Middle Name</label>
              <input
                v-model="profileForm.middle_name"
                type="text"
                :disabled="!editMode"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="Michael"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
              <input
                v-model="profileForm.last_name"
                type="text"
                :disabled="!editMode"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="Doe"
              />
            </div>
          </div>
        </div>

        <!-- Contact Information Section -->
        <div class="bg-gray-50 rounded-lg p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">
            <i class="fas fa-address-book mr-2 text-indigo-600"></i>
            Contact Information
          </h3>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                v-model="profileForm.email"
                type="email"
                :disabled="!editMode"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="john@example.com"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
              <input
                v-model="profileForm.phone"
                type="tel"
                :disabled="!editMode"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder="+63 912 345 6789"
              />
            </div>
          </div>
        </div>

        <!-- Change Password Section -->
        <div class="bg-gray-50 rounded-lg p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-900">
              <i class="fas fa-lock mr-2 text-indigo-600"></i>
              Change Password
            </h3>
          </div>

          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
              <input
                v-model="passwordForm.current_password"
                type="password"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter current password"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">New Password</label>
              <input
                v-model="passwordForm.new_password"
                type="password"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter new password (min 8 characters)"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
              <input
                v-model="passwordForm.confirm_password"
                type="password"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Confirm new password"
              />
            </div>

            <div class="flex space-x-3">
              <button
                type="button"
                @click="updatePassword"
                :disabled="!canUpdatePassword || updatingPassword"
                class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <i v-if="updatingPassword" class="fas fa-spinner fa-spin mr-2"></i>
                <i v-else class="fas fa-key mr-2"></i>
                {{ updatingPassword ? 'Updating...' : 'Update Password' }}
              </button>
              <button
                type="button"
                @click="cancelPasswordChange"
                class="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>

        <!-- Account Information (Read-only) -->
        <div class="bg-gray-50 rounded-lg p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">
            <i class="fas fa-info-circle mr-2 text-indigo-600"></i>
            Account Information
          </h3>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Account Status</label>
              <div>
                <span
                  class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium"
                  :class="{
                    'bg-green-100 text-green-800': user?.status === 'active',
                    'bg-red-100 text-red-800': user?.status === 'suspended',
                    'bg-gray-100 text-gray-800': user?.status === 'inactive'
                  }"
                >
                  <i class="fas fa-circle mr-2 text-xs"></i>
                  {{ formatStatus(user?.status) }}
                </span>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Member Since</label>
              <p class="text-gray-900">{{ formatDate(user?.created_at) }}</p>
            </div>
          </div>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useToast } from '../composables/useToast'

export default {
  name: 'ProfileView',
  setup() {
    const store = useStore()
    const toast = useToast()

    const user = computed(() => store.getters.currentUser)
    const editMode = ref(false)
    const saving = ref(false)
    const showPasswordSection = ref(false)
    const updatingPassword = ref(false)

    const profileForm = ref({
      first_name: '',
      middle_name: '',
      last_name: '',
      email: '',
      phone: ''
    })

    const passwordForm = ref({
      current_password: '',
      new_password: '',
      confirm_password: ''
    })

    const canUpdatePassword = computed(() => {
      return passwordForm.value.current_password &&
             passwordForm.value.new_password &&
             passwordForm.value.new_password.length >= 8 &&
             passwordForm.value.new_password === passwordForm.value.confirm_password
    })

    const loadProfileData = () => {
      if (user.value) {
        // Split name if separate fields don't exist
        let firstName = user.value.first_name || ''
        let middleName = user.value.middle_name || ''
        let lastName = user.value.last_name || ''

        if (!firstName && !lastName && user.value.name) {
          const nameParts = user.value.name.split(' ')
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

        profileForm.value = {
          first_name: firstName,
          middle_name: middleName,
          last_name: lastName,
          email: user.value.email || '',
          phone: user.value.phone || ''
        }
      }
    }

    const getInitials = () => {
      if (!user.value?.name) return '??'
      return user.value.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
    }

    const formatRole = (role) => {
      if (!role) return ''
      return role.charAt(0).toUpperCase() + role.slice(1)
    }

    const formatStatus = (status) => {
      if (!status) return 'Unknown'
      return status.charAt(0).toUpperCase() + status.slice(1)
    }

    const formatDate = (dateString) => {
      if (!dateString) return 'N/A'
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    }

    const enableEditMode = () => {
      editMode.value = true
    }

    const cancelEdit = () => {
      editMode.value = false
      loadProfileData()
    }

    const saveProfile = async () => {
      if (!editMode.value) return

      saving.value = true

      try {
        // TODO: Implement update profile API call
        const updateData = {
          first_name: profileForm.value.first_name,
          middle_name: profileForm.value.middle_name || '',
          last_name: profileForm.value.last_name,
          email: profileForm.value.email,
          phone: profileForm.value.phone
        }

        // Call API to update profile
        // await store.dispatch('updateProfile', updateData)

        toast.success('Profile Updated', 'Your profile has been updated successfully!')
        editMode.value = false

        // Update local user data
        const updatedUser = {
          ...user.value,
          ...updateData,
          name: [updateData.first_name, updateData.middle_name, updateData.last_name]
            .filter(Boolean)
            .join(' ')
        }
        localStorage.setItem('user', JSON.stringify(updatedUser))
        store.commit('SET_USER', updatedUser)

      } catch (error) {
        console.error('Error updating profile:', error)
        toast.error('Update Failed', 'Failed to update profile. Please try again.')
      } finally {
        saving.value = false
      }
    }

    const updatePassword = async () => {
      if (!canUpdatePassword.value) return

      updatingPassword.value = true

      try {
        // TODO: Implement change password API call
        // await store.dispatch('changePassword', passwordForm.value)

        toast.success('Password Updated', 'Your password has been changed successfully!')
        cancelPasswordChange()

      } catch (error) {
        console.error('Error updating password:', error)
        toast.error('Update Failed', 'Failed to update password. Please check your current password.')
      } finally {
        updatingPassword.value = false
      }
    }

    const cancelPasswordChange = () => {
      showPasswordSection.value = false
      passwordForm.value = {
        current_password: '',
        new_password: '',
        confirm_password: ''
      }
    }

    onMounted(() => {
      loadProfileData()
    })

    return {
      user,
      editMode,
      saving,
      showPasswordSection,
      updatingPassword,
      profileForm,
      passwordForm,
      canUpdatePassword,
      getInitials,
      formatRole,
      formatStatus,
      formatDate,
      enableEditMode,
      cancelEdit,
      saveProfile,
      updatePassword,
      cancelPasswordChange
    }
  }
}
</script>
