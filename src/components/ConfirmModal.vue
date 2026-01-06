<template>
  <Transition name="modal">
    <div
      v-if="visible"
      class="fixed inset-0 z-50 overflow-y-auto"
      @click.self="handleCancel"
    >
      <div class="flex min-h-screen items-center justify-center p-4">
        <!-- Backdrop -->
        <Transition name="backdrop">
          <div
            v-if="visible"
            class="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
            @click="handleCancel"
          ></div>
        </Transition>

        <!-- Modal Content -->
        <Transition name="modal-content">
          <div
            v-if="visible"
            class="relative bg-white rounded-lg shadow-xl max-w-md w-full mx-auto z-10"
          >
            <!-- Header -->
            <div class="p-6 pb-4">
              <div class="flex items-start">
                <div
                  class="flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full"
                  :class="iconBgClass"
                >
                  <i :class="iconClass" class="text-xl"></i>
                </div>
                <div class="ml-4 flex-1">
                  <h3 class="text-lg font-medium text-gray-900">
                    {{ title }}
                  </h3>
                  <p class="mt-2 text-sm text-gray-600">
                    {{ message }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Footer -->
            <div class="bg-gray-50 px-6 py-4 rounded-b-lg flex justify-end space-x-3">
              <button
                @click="handleCancel"
                class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                :disabled="loading"
              >
                {{ cancelText }}
              </button>
              <button
                @click="handleConfirm"
                class="px-4 py-2 text-sm font-medium text-white rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                :class="confirmButtonClass"
                :disabled="loading"
              >
                <i v-if="loading" class="fas fa-spinner fa-spin mr-2"></i>
                {{ loading ? 'Processing...' : confirmText }}
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  </Transition>
</template>

<script>
import { ref, computed } from 'vue'

export default {
  name: 'ConfirmModal',
  props: {
    title: {
      type: String,
      default: 'Confirm Action'
    },
    message: {
      type: String,
      required: true
    },
    confirmText: {
      type: String,
      default: 'Confirm'
    },
    cancelText: {
      type: String,
      default: 'Cancel'
    },
    type: {
      type: String,
      default: 'info',
      validator: (value) => ['success', 'danger', 'warning', 'info'].includes(value)
    }
  },
  emits: ['confirm', 'cancel'],
  setup(props, { emit }) {
    const visible = ref(false)
    const loading = ref(false)

    const iconClass = computed(() => {
      const icons = {
        success: 'fas fa-check-circle text-green-600',
        danger: 'fas fa-exclamation-circle text-red-600',
        warning: 'fas fa-exclamation-triangle text-yellow-600',
        info: 'fas fa-info-circle text-blue-600'
      }
      return icons[props.type]
    })

    const iconBgClass = computed(() => {
      const bgClasses = {
        success: 'bg-green-100',
        danger: 'bg-red-100',
        warning: 'bg-yellow-100',
        info: 'bg-blue-100'
      }
      return bgClasses[props.type]
    })

    const confirmButtonClass = computed(() => {
      const buttonClasses = {
        success: 'bg-green-600 hover:bg-green-700 focus:ring-green-500',
        danger: 'bg-red-600 hover:bg-red-700 focus:ring-red-500',
        warning: 'bg-yellow-600 hover:bg-yellow-700 focus:ring-yellow-500',
        info: 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
      }
      return buttonClasses[props.type]
    })

    const show = () => {
      visible.value = true
      loading.value = false
    }

    const hide = () => {
      visible.value = false
      loading.value = false
    }

    const handleConfirm = async () => {
      loading.value = true
      emit('confirm')
    }

    const handleCancel = () => {
      if (!loading.value) {
        hide()
        emit('cancel')
      }
    }

    return {
      visible,
      loading,
      iconClass,
      iconBgClass,
      confirmButtonClass,
      show,
      hide,
      handleConfirm,
      handleCancel
    }
  }
}
</script>

<style scoped>
/* Modal transitions */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

/* Backdrop transitions */
.backdrop-enter-active,
.backdrop-leave-active {
  transition: opacity 0.3s ease;
}

.backdrop-enter-from,
.backdrop-leave-to {
  opacity: 0;
}

/* Modal content transitions */
.modal-content-enter-active {
  transition: all 0.3s ease;
}

.modal-content-leave-active {
  transition: all 0.2s ease;
}

.modal-content-enter-from {
  opacity: 0;
  transform: scale(0.9) translateY(-20px);
}

.modal-content-leave-to {
  opacity: 0;
  transform: scale(0.9);
}
</style>
