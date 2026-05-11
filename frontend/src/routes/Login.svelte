<script>
  import { api } from '../lib/api.js';
  import { currentUser, settings } from '../lib/stores.js';

  let email = '';
  let password = '';
  let loading = false;
  let error = null;

  async function login() {
    loading = true;
    error = null;
    try {
      const user = await api.login(email, password);
      currentUser.set(user);
      // Load settings
      const s = await api.getSettings();
      settings.set(s);
      window.location.hash = '#/home';
    } catch (err) {
      error = err.message;
    } finally {
      loading = false;
    }
  }

  function onKeydown(e) {
    if (e.key === 'Enter') login();
  }
</script>

<div class="login-page">
  <div class="login-card">
    <div class="logo">🐾</div>
    <h1>Toller Names</h1>
    <p class="tagline">Name your Nova Scotia Duck Tolling Retriever together</p>

    {#if error}
      <div class="error">{error}</div>
    {/if}

    <div class="form">
      <div class="field">
        <label for="email">Email</label>
        <input
          id="email"
          type="email"
          bind:value={email}
          placeholder="you@example.com"
          on:keydown={onKeydown}
          disabled={loading}
        />
      </div>
      <div class="field">
        <label for="password">Password</label>
        <input
          id="password"
          type="password"
          bind:value={password}
          placeholder="••••••••"
          on:keydown={onKeydown}
          disabled={loading}
        />
      </div>
      <button class="login-btn" on:click={login} disabled={loading || !email || !password}>
        {#if loading}
          <span class="spinner-sm"></span> Signing in...
        {:else}
          Sign In
        {/if}
      </button>
    </div>
  </div>
</div>

<style>
  .login-page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--bg);
    padding: 1rem;
  }

  .login-card {
    background: white;
    border-radius: 20px;
    padding: 2.5rem 2rem;
    max-width: 400px;
    width: 100%;
    box-shadow: 0 8px 40px rgba(0,0,0,0.1);
    text-align: center;
  }

  .logo {
    font-size: 3rem;
    margin-bottom: 0.5rem;
  }

  h1 {
    font-family: var(--font-heading);
    color: var(--primary);
    margin: 0 0 0.5rem;
    font-size: 2rem;
  }

  .tagline {
    color: #888;
    font-size: 0.9rem;
    margin-bottom: 2rem;
  }

  .error {
    background: rgba(192, 57, 43, 0.1);
    color: var(--primary);
    padding: 0.75rem 1rem;
    border-radius: 8px;
    margin-bottom: 1rem;
    font-size: 0.9rem;
  }

  .form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    text-align: left;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  label {
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--text);
  }

  input {
    padding: 0.75rem 1rem;
    border: 2px solid #e8d5c4;
    border-radius: 10px;
    font-size: 1rem;
    outline: none;
    transition: border-color 0.2s;
    font-family: var(--font-body);
  }

  input:focus {
    border-color: var(--primary);
  }

  .login-btn {
    background: var(--primary);
    color: white;
    border: none;
    padding: 0.85rem;
    border-radius: 10px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    margin-top: 0.5rem;
  }

  .login-btn:hover:not(:disabled) {
    background: #a93226;
    transform: translateY(-1px);
  }

  .login-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .spinner-sm {
    width: 16px;
    height: 16px;
    border: 2px solid rgba(255,255,255,0.4);
    border-top-color: white;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
    display: inline-block;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
</style>
