<template>
  <LtLayoutShell>
    <div class="lt-container">
      <div class="lt-paper-panel lt-crosshair lt-default-sheet">
        <div class="lt-prose markdown-body">
          <RouterView />
        </div>
      </div>
    </div>
  </LtLayoutShell>
</template>

<style scoped>
.lt-default-sheet {
  padding: 2rem 1.75rem;
}
</style>
