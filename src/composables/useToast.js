import { ref } from 'vue'

const toasts = ref([])
let toastId = 0

export function useToast() {
  const showToast = (options) => {
    const id = toastId++
    const toast = {
      id,
      title: options.title || 'Notification',
      message: options.message || '',
      type: options.type || 'info',
      duration: options.duration ?? 3000,
      showProgress: options.showProgress ?? true
    }

    toasts.value.push(toast)

    return id
  }

  const success = (title, message, duration) => {
    return showToast({ title, message, type: 'success', duration })
  }

  const error = (title, message, duration) => {
    return showToast({ title, message, type: 'error', duration })
  }

  const warning = (title, message, duration) => {
    return showToast({ title, message, type: 'warning', duration })
  }

  const info = (title, message, duration) => {
    return showToast({ title, message, type: 'info', duration })
  }

  const removeToast = (id) => {
    const index = toasts.value.findIndex(t => t.id === id)
    if (index !== -1) {
      toasts.value.splice(index, 1)
    }
  }

  return {
    toasts,
    showToast,
    success,
    error,
    warning,
    info,
    removeToast
  }
}
