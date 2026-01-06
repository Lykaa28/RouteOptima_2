import { ref } from 'vue'

const confirmations = ref([])
let confirmId = 0

export function useConfirm() {
  const showConfirm = (options) => {
    return new Promise((resolve) => {
      const id = confirmId++
      const confirmation = {
        id,
        title: options.title || 'Confirm Action',
        message: options.message || 'Are you sure?',
        confirmText: options.confirmText || 'Confirm',
        cancelText: options.cancelText || 'Cancel',
        type: options.type || 'info',
        resolve
      }

      confirmations.value.push(confirmation)
    })
  }

  const removeConfirmation = (id) => {
    const index = confirmations.value.findIndex(c => c.id === id)
    if (index !== -1) {
      confirmations.value.splice(index, 1)
    }
  }

  const confirm = (options) => {
    return showConfirm({ ...options, type: 'success' })
  }

  const danger = (options) => {
    return showConfirm({ ...options, type: 'danger' })
  }

  const warning = (options) => {
    return showConfirm({ ...options, type: 'warning' })
  }

  const info = (options) => {
    return showConfirm({ ...options, type: 'info' })
  }

  return {
    confirmations,
    showConfirm,
    confirm,
    danger,
    warning,
    info,
    removeConfirmation
  }
}
