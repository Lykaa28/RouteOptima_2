<template>
  <div>
    <ConfirmModal
      v-for="confirmation in confirmations"
      :key="confirmation.id"
      :ref="el => setModalRef(confirmation.id, el)"
      :title="confirmation.title"
      :message="confirmation.message"
      :confirm-text="confirmation.confirmText"
      :cancel-text="confirmation.cancelText"
      :type="confirmation.type"
      @confirm="handleConfirm(confirmation)"
      @cancel="handleCancel(confirmation)"
    />
  </div>
</template>

<script>
import { onMounted, ref } from 'vue'
import ConfirmModal from './ConfirmModal.vue'
import { useConfirm } from '../composables/useConfirm'

export default {
  name: 'ConfirmContainer',
  components: {
    ConfirmModal
  },
  setup() {
    const { confirmations, removeConfirmation } = useConfirm()
    const modalRefs = ref(new Map())

    const setModalRef = (id, el) => {
      if (el) {
        modalRefs.value.set(id, el)
        // Show the modal after it's mounted
        setTimeout(() => {
          el.show()
        }, 10)
      }
    }

    const handleConfirm = (confirmation) => {
      confirmation.resolve(true)
      const modal = modalRefs.value.get(confirmation.id)
      if (modal) {
        modal.hide()
      }
      setTimeout(() => {
        removeConfirmation(confirmation.id)
        modalRefs.value.delete(confirmation.id)
      }, 300)
    }

    const handleCancel = (confirmation) => {
      confirmation.resolve(false)
      removeConfirmation(confirmation.id)
      modalRefs.value.delete(confirmation.id)
    }

    return {
      confirmations,
      setModalRef,
      handleConfirm,
      handleCancel
    }
  }
}
</script>
