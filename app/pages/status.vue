<script setup lang="ts">
useHead({
  title: 'Status',
})

const { data: status, refresh: refreshStatus } = await useFetch('/api/v1/status', {
  key: 'status',
})

// This polling is not ideal, but it works for now
onNuxtReady(() => {
  setInterval(async () => {
    await refreshStatus()
  }, 3_000)
})
</script>

<template>
  <div class="p-4">
    <h1 class="font-semibold text-3xl">Status</h1>
    <div
      v-if="status"
      class="mt-4"
    >
      <p><strong>Última atualização:</strong> {{ new Date(status?.updatedAt).toLocaleString() }}</p>
      <strong class="uppercase">Database</strong>
      <div
        v-if="status.database"
        class="pl-4"
      >
        <p><strong>Version:</strong> {{ status.database.version }}</p>
        <p><strong>Maximum number of connections:</strong> {{ status.database.maxConnections }}</p>
        <p><strong>Open connections:</strong> {{ status.database.openedConnections }}</p>
      </div>
    </div>
    <div
      v-else
      class="mt-4"
    >
      <AppAlert variant="destructive">
        <Icon name="ph:warning" />
        <AppAlertDescription> Data loading failed. </AppAlertDescription>
      </AppAlert>
    </div>
  </div>
</template>
