<script>
  import { onMount } from 'svelte';
  import { currentUser, settings, appMode } from './lib/stores.js';
  import { api } from './lib/api.js';

  import Header from './components/Header.svelte';
  import Login from './routes/Login.svelte';
  import Home from './routes/Home.svelte';
  import MyList from './routes/MyList.svelte';
  import Ranking from './routes/Ranking.svelte';
  import Result from './routes/Result.svelte';
  import Admin from './routes/Admin.svelte';

  let route = '';
  let loading = true;

  function getRoute() {
    const hash = window.location.hash;
    if (!hash || hash === '#' || hash === '#/') return '/home';
    return hash.replace('#', '');
  }

  $: route = '';

  onMount(async () => {
    // Try to restore session
    try {
      const user = await api.me();
      currentUser.set(user);
      const s = await api.getSettings();
      settings.set(s);
    } catch {
      currentUser.set(null);
    }
    loading = false;

    route = getRoute();
    window.addEventListener('hashchange', () => {
      route = getRoute();
    });
  });

  // Redirect logic
  $: if (!loading) {
    if (!$currentUser && route !== '/login') {
      window.location.hash = '#/login';
    } else if ($currentUser && route === '/login') {
      window.location.hash = '#/home';
    }
  }
</script>

{#if loading}
  <div class="app-loading">
    <div class="spinner"></div>
    <p>Loading Toller Names...</p>
  </div>
{:else if !$currentUser}
  <Login />
{:else}
  <Header />
  <main>
    {#if route === '/home'}
      <Home />
    {:else if route === '/mylist'}
      <MyList />
    {:else if route === '/ranking'}
      <Ranking />
    {:else if route === '/result'}
      <Result />
    {:else if route === '/admin'}
      <Admin />
    {:else}
      <Home />
    {/if}
  </main>
{/if}

<style>
  :global(*) {
    box-sizing: border-box;
  }

  :global(:root) {
    --bg: #FFF8F0;
    --primary: #C0392B;
    --accent: #F39C12;
    --text: #2C1810;
    --font-heading: 'Playfair Display', Georgia, serif;
    --font-body: 'Inter', system-ui, sans-serif;
  }

  :global(body) {
    margin: 0;
    padding: 0;
    background: var(--bg);
    color: var(--text);
    font-family: var(--font-body);
    min-height: 100vh;
  }

  :global(h1, h2, h3, h4) {
    font-family: var(--font-heading);
  }

  main {
    min-height: calc(100vh - 60px);
  }

  .app-loading {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    color: #888;
    gap: 1rem;
  }

  .spinner {
    width: 40px;
    height: 40px;
    border: 3px solid #f0d5c8;
    border-top-color: #C0392B;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
</style>
