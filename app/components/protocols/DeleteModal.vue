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

function getProtocolsWord(count: number) {
  const mod10 = count % 10
  const mod100 = count % 100

  if (mod10 === 1 && mod100 !== 11) {
    return 'протокол'
  }

  if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) {
    return 'протокола'
  }

  return 'протоколов'
}

async function onSubmit() {
  try {
    const api = useApiClient()

    await Promise.all(props.ids.map(id => api.protocols.delete(id)))

    toast.add({
      title: 'Успешно',
      description: `Удалено ${props.count} ${getProtocolsWord(props.count)}`
    })

    emit('deleted')
    open.value = false
  } catch (error) {
    toast.add({
      title: 'Ошибка',
      description: 'Ошибка при удалении протоколов',
      color: 'error'
    })
  }
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="`Удалить ${count} ${getProtocolsWord(count)}`"
    description="Вы уверены? Это действие нельзя будет отменить."
  >
    <slot />

    <template #body>
      <div class="flex justify-end gap-2">
        <UButton
          label="Отмена"
          color="neutral"
          variant="subtle"
          @click="open = false"
        />
        <UButton
          label="Удалить"
          color="error"
          variant="solid"
          loading-auto
          @click="onSubmit"
        />
      </div>
    </template>
  </UModal>
</template>
