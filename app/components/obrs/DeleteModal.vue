<script setup lang="ts">
const props = withDefaults(defineProps<{
  count?: number
  ids?: number[]
}>(), {
  count: 0,
  ids: () => []
})

const emit = defineEmits<{
  deleted: []
}>()

const open = ref(false)
const toast = useToast()

async function onSubmit() {
  try {
    const api = useApiClient()
    
    // Удаляем все выбранные образцы параллельно
    await Promise.all(props.ids.map(id => api.obrs.delete(id)))
    
    toast.add({
      title: 'Успешно',
      description: `Удалено ${props.count} образец${props.count > 4 ? 'ов' : 'а'}`
    })
    
    // Уведомляем родительский компонент об успешном удалении
    emit('deleted')
    
    open.value = false
  } catch (error) {
    toast.add({
      title: 'Ошибка',
      description: 'Ошибка при удалении образцов',
      color: 'error'
    })
  }
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="`Удалить ${count} образц${count > 4 ? 'ов' : 'а'}`"
    :description="`Вы уверены? Это действие нельзя будет отменить.`"
  >
    <slot />

    <template #body>
      <div class="flex justify-end gap-2">
        <UButton
          label="Cancel"
          color="neutral"
          variant="subtle"
          @click="open = false"
        />
        <UButton
          label="Delete"
          color="error"
          variant="solid"
          loading-auto
          @click="onSubmit"
        />
      </div>
    </template>
  </UModal>
</template>
