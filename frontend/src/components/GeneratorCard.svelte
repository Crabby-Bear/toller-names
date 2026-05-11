<script>
  import { api } from '../lib/api.js';
  import { createEventDispatcher } from 'svelte';

  const dispatch = createEventDispatcher();

  let loading = false;
  let suggestion = null;
  let error = null;

  export async function fetchSuggestion() {
    loading = true;
    error = null;
    suggestion = null;
    try {
      suggestion = await api.suggest();
    } catch (err) {
      error = err.message;
    } finally {
      loading = false;
    }
  }

  async function addToList() {
    if (!suggestion) return;
    dispatch('add', { name: suggestion.name });
    suggestion = null;
    await fetchSuggestion();
  }

  async function dismiss() {
    if (!suggestion) return;
    await api.dismiss(suggestion.name).catch(() => {});
    suggestion = null;
    await fetchSuggestion();
  }
</script>

<div class="generator-card">
  <div class="gen-header">
    <h3>✨ AI Name Generator</h3>
    <p class="subtitle">Let AI suggest a name inspired by your Toller's heritage</p>
  </div>

  {#if loading}
    <div class="loading-state">
      <div class="spinner"></div>
      <p>Thinking of the perfect name...</p>
    </div>
  {:else if error}
    <div class="error-state">
      <p>⚠️ {error}</p>
      <button class="btn btn-primary" on:click={fetchSuggestion}>Try Again</button>
    </div>
  {:else if suggestion}
    <div class="suggestion">
      <div class="name-display">{suggestion.name}</div>
      <p class="reason">{suggestion.reason}</p>
      <div class="actions">
        <button class="btn btn-primary" on:click={addToList}>❤️ Add to My List</button>
        <button class="btn btn-secondary" on:click={dismiss}>👎 Next</button>
      </div>
    </div>
  {:else}
    <button class="btn btn-primary start-btn" on:click={fetchSuggestion}>
      🐾 Get a Name Suggestion
    </button>
  {/if}
</div>

<style>
  .generator-card {
    background: white;
    border-radius: 16px;
    padding: 2rem;
    box-shadow: 0 4px 20px rgba(192, 57, 43, 0.1);
    border: 1px solid #f0d5c8;
    text-align: center;
    max-width: 600px;
    margin: 0 auto;
  }

  .gen-header h3 {
    font-family: var(--font-heading);
    color: var(--primary);
    margin: 0 0 0.5rem;
    font-size: 1.5rem;
  }

  .subtitle {
    color: #888;
    font-size: 0.9rem;
    margin: 0 0 1.5rem;
  }

  .loading-state {
    padding: 1.5rem;
  }

  .spinner {
    width: 40px;
    height: 40px;
    border: 3px solid #f0d5c8;
    border-top-color: var(--primary);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
    margin: 0 auto 1rem;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .loading-state p {
    color: #888;
    font-style: italic;
  }

  .name-display {
    font-family: var(--font-heading);
    font-size: 2.5rem;
    color: var(--primary);
    font-weight: 700;
    margin-bottom: 0.75rem;
    animation: fadeIn 0.3s ease;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .reason {
    color: #666;
    font-size: 0.95rem;
    line-height: 1.6;
    margin-bottom: 1.5rem;
    font-style: italic;
  }

  .actions {
    display: flex;
    gap: 1rem;
    justify-content: center;
    flex-wrap: wrap;
  }

  .btn {
    padding: 0.75rem 1.5rem;
    border-radius: 25px;
    border: none;
    cursor: pointer;
    font-size: 1rem;
    font-weight: 600;
    transition: all 0.2s;
  }

  .btn-primary {
    background: var(--primary);
    color: white;
  }

  .btn-primary:hover {
    background: #a93226;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(192, 57, 43, 0.3);
  }

  .btn-secondary {
    background: #f5f0eb;
    color: var(--text);
  }

  .btn-secondary:hover {
    background: #e8e0d8;
  }

  .start-btn {
    font-size: 1.1rem;
    padding: 1rem 2rem;
  }

  .error-state p {
    color: #c0392b;
    margin-bottom: 1rem;
  }
</style>
