<template>
  <Transition name="toast">
    <div
      v-if="visible"
      class="fixed top-4 right-4 z-50 max-w-md w-full bg-white shadow-lg rounded-lg pointer-events-auto overflow-hidden"
      :class="typeClasses"
    >
      <div class="p-4">
        <div class="flex items-start">
          <div class="flex-shrink-0">
            <i :class="iconClass" class="text-xl"></i>
          </div>
          <div class="ml-3 flex-1 pt-0.5">
            <p class="text-sm font-medium" :class="textColor">
              {{ title }}
            </p>
            <p v-if="message" class="mt-1 text-sm text-gray-600">
              {{ message }}
            </p>
          </div>
          <div class="ml-4 flex-shrink-0 flex">
            <button
              @click="close"
              class="rounded-md inline-flex text-gray-400 hover:text-gray-500 focus:outline-none"
            >
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>
      </div>
      <div v-if="showProgress" class="h-1 bg-gray-200">
        <div
          class="h-full transition-all ease-linear"
          :class="progressColor"
          :style="{ width: progress + '%' }"
        ></div>
      </div>
    </div>
  </Transition>
</template>

<script>
import { ref, computed, watch, onMounted } from 'vue'

export default {
  name: 'Toast',
  props: {
    title: {
      type: String,
      required: true
    },
    message: {
      type: String,
      default: ''
    },
    type: {
      type: String,
      default: 'info',
      validator: (value) => ['success', 'error', 'warning', 'info'].includes(value)
    },
    duration: {
      type: Number,
      default: 3000
    },
    showProgress: {
      type: Boolean,
      default: true
    }
  },
  emits: ['close'],
  setup(props, { emit }) {
    const visible = ref(false)
    const progress = ref(100)
    let timer = null
    let progressTimer = null

    const typeClasses = computed(() => {
      const classes = {
        success: 'border-l-4 border-green-500',
        error: 'border-l-4 border-red-500',
        warning: 'border-l-4 border-yellow-500',
        info: 'border-l-4 border-blue-500'
      }
      return classes[props.type]
    })

    const iconClass = computed(() => {
      const icons = {
        success: 'fas fa-check-circle text-green-500',
        error: 'fas fa-exclamation-circle text-red-500',
        warning: 'fas fa-exclamation-triangle text-yellow-500',
        info: 'fas fa-info-circle text-blue-500'
      }
      return icons[props.type]
    })

    const textColor = computed(() => {
      const colors = {
        success: 'text-green-800',
        error: 'text-red-800',
        warning: 'text-yellow-800',
        info: 'text-blue-800'
      }
      return colors[props.type]
    })

    const progressColor = computed(() => {
      const colors = {
        success: 'bg-green-500',
        error: 'bg-red-500',
        warning: 'bg-yellow-500',
        info: 'bg-blue-500'
      }
      return colors[props.type]
    })

    const close = () => {
      visible.value = false
      if (timer) clearTimeout(timer)
      if (progressTimer) clearInterval(progressTimer)
      setTimeout(() => {
        emit('close')
      }, 300)
    }

    const show = () => {
      visible.value = true

      if (props.duration > 0) {
        // Auto close after duration
        timer = setTimeout(() => {
          close()
        }, props.duration)

        // Update progress bar
        if (props.showProgress) {
          const updateInterval = 50
          const decrementAmount = (100 / props.duration) * updateInterval
          progressTimer = setInterval(() => {
            progress.value -= decrementAmount
            if (progress.value <= 0) {
              clearInterval(progressTimer)
            }
          }, updateInterval)
        }
      }
    }

    onMounted(() => {
      show()
    })

    return {
      visible,
      progress,
      typeClasses,
      iconClass,
      textColor,
      progressColor,
      close
    }
  }
}
</script>

<style scoped>
.toast-enter-active {
  transition: all 0.3s ease-out;
}

.toast-leave-active {
  transition: all 0.3s ease-in;
}

.toast-enter-from {
  transform: translateX(100%);
  opacity: 0;
}

.toast-leave-to {
  transform: translateX(100%);
  opacity: 0;
}
</style>
