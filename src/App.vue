<template>
  <div class="d-flex flex-column min-vh-100">
    <nav class="topbar">
      <div class="container d-flex align-items-center gap-3">
        <router-link to="/" class="brand me-auto"><span>Geno</span>Quiz</router-link>
        <router-link to="/game/daily">Daily</router-link>
        <router-link to="/atlas">Atlas</router-link>
        <router-link to="/stats">Stats</router-link>
      </div>
    </nav>

    <main class="flex-grow-1 py-4">
      <router-view />
    </main>

    <footer class="text-center text-secondary small py-3">
      Country data from
      <a href="https://github.com/mledoze/countries" target="_blank" rel="noopener">world-countries</a>
      (ODbL)
    </footer>
  </div>
</template>

<style scoped>
.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  padding: 0.75rem 0;
  background: rgba(10, 14, 20, 0.92);
  border-bottom: 1px solid var(--line);
  backdrop-filter: blur(8px);
}

.topbar a {
  color: var(--text);
  text-decoration: none;
}

.topbar a:hover,
.topbar a.router-link-active:not(.brand) {
  color: var(--accent);
}

.brand {
  font-size: 1.35rem;
  font-weight: 800;
}

.brand span {
  color: var(--accent);
}

footer {
  border-top: 1px solid var(--line);
}
</style>
