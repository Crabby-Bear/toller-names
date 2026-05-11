<script>
  import { currentUser, appMode } from '../lib/stores.js';
  import { api } from '../lib/api.js';

  async function logout() {
    await api.logout().catch(() => {});
    currentUser.set(null);
    window.location.hash = '#/login';
  }

  function nav(path) {
    window.location.hash = path;
  }

  $: hash = '';
  $: {
    if (typeof window !== 'undefined') {
      hash = window.location.hash;
    }
  }
</script>

<svelte:window on:hashchange={() => hash = window.location.hash} />

<header>
  <div class="logo" on:click={() => nav('#/home')} role="button" tabindex="0">
    🐾 Toller Names
  </div>

  {#if $currentUser}
    <nav>
      <a href="#/home" class:active={hash === '#/home'}>Home</a>
      {#if $appMode === 'ideation' || $appMode === 'ranking'}
        <a href="#/mylist" class:active={hash === '#/mylist'}>My List</a>
      {/if}
      {#if $appMode === 'ranking' || $appMode === 'complete'}
        <a href="#/ranking" class:active={hash === '#/ranking'}>Ranking</a>
      {/if}
      {#if $appMode === 'complete'}
        <a href="#/result" class:active={hash === '#/result'}>Result 🎉</a>
      {/if}
      {#if $currentUser.role === 'admin'}
        <a href="#/admin" class:active={hash === '#/admin'}>Admin</a>
      {/if}
    </nav>
    <div class="user-info">
      <span class="user-name">{$currentUser.name}</span>
      <button class="logout-btn" on:click={logout}>Logout</button>
    </div>
  {/if}
</header>

<style>
  header {
    background: var(--primary);
    color: white;
    padding: 0.75rem 1.5rem;
    display: flex;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;
    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    position: sticky;
    top: 0;
    z-index: 100;
  }

  .logo {
    font-family: var(--font-heading);
    font-size: 1.4rem;
    font-weight: 700;
    cursor: pointer;
    letter-spacing: -0.5px;
    flex-shrink: 0;
  }

  nav {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    flex: 1;
  }

  nav a {
    color: rgba(255,255,255,0.85);
    text-decoration: none;
    padding: 0.4rem 0.8rem;
    border-radius: 20px;
    font-size: 0.9rem;
    transition: all 0.2s;
  }

  nav a:hover, nav a.active {
    background: rgba(255,255,255,0.2);
    color: white;
  }

  .user-info {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-left: auto;
  }

  .user-name {
    font-size: 0.9rem;
    opacity: 0.9;
  }

  .logout-btn {
    background: rgba(255,255,255,0.2);
    color: white;
    border: 1px solid rgba(255,255,255,0.4);
    padding: 0.3rem 0.8rem;
    border-radius: 20px;
    cursor: pointer;
    font-size: 0.85rem;
    transition: background 0.2s;
  }

  .logout-btn:hover {
    background: rgba(255,255,255,0.35);
  }
</style>
