<template>
  <LtLayoutShell>
    <div class="lt-container">
      <section class="lt-404 lt-console-panel lt-crosshair">
        <LtMissionStripe thickness="4px" />
        <div class="lt-404__inner">
          <div class="lt-404__badge">
            <span class="lt-404__led lt-led-blink" />
            <span>TELEMETRY ALERT // SIGNAL LOST</span>
          </div>

          <div class="lt-404__num">
            404
          </div>

          <h1 class="lt-404__title">
            ORBITAL SECTOR NOT FOUND // 未检索到目标轨道坐标
          </h1>

          <p class="lt-404__desc">
            您访问的档案可能已被迁移、封存或坐标输入有误。请返回主终端或通过检索指令重新定位文献。
          </p>

          <div class="lt-404__actions">
            <RouterLink to="/" class="lt-mech-btn lt-mech-btn--accent">
              ← RETURN TO TERMINAL // 返回主终端
            </RouterLink>
            <RouterLink to="/archives/" class="lt-404__ghost-btn">
              OPEN ARCHIVES // 浏览档案库
            </RouterLink>
          </div>
        </div>
      </section>
    </div>
  </LtLayoutShell>
</template>

<style scoped>
.lt-404 {
  max-width: 760px;
  margin: 1.5rem auto;
  overflow: hidden;
}

.lt-404__inner {
  padding: 2.5rem 2rem;
  text-align: center;
}

.lt-404__badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.3rem 0.7rem;
  border: 1px solid var(--lt-accent-vermilion);
  font-family: var(--lt-font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.14em;
  color: var(--lt-accent-amber);
}

.lt-404__led {
  width: 7px;
  height: 7px;
  background-color: var(--lt-accent-vermilion);
}

.lt-404__num {
  margin-top: 1.25rem;
  font-family: var(--lt-font-display);
  font-size: clamp(4.5rem, 12vw, 7.5rem);
  font-weight: 700;
  line-height: 0.9;
  letter-spacing: -0.04em;
  color: var(--lt-accent-vermilion);
}

.lt-404__title {
  margin: 1rem 0 0;
  font-family: var(--lt-font-display);
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--lt-text-on-console);
}

.lt-404__desc {
  margin: 0.75rem auto 0;
  max-width: 48ch;
  font-size: 0.9rem;
  color: var(--lt-text-on-console-muted);
}

.lt-404__actions {
  margin-top: 2rem;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
}

.lt-404__ghost-btn {
  display: inline-flex;
  align-items: center;
  padding: 0.45rem 0.85rem;
  border: 1px solid rgba(236, 229, 214, 0.35);
  color: var(--lt-text-on-console);
  font-family: var(--lt-font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.1em;
}

.lt-404__ghost-btn:hover {
  border-color: var(--lt-accent-amber);
  color: var(--lt-accent-amber);
}
</style>
