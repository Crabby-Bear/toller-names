<script>
  import { onMount } from 'svelte';
  import { api } from '../lib/api.js';
  import NameCard from '../components/NameCard.svelte';

  let names = [];
  let partnerCount = null;
  let partnerEnabled = false;
  let newName = '';
  let newNote = '';
  let loading = false;
  let error = null;

  onMount(async () => {
    await loadNames();
    await loadPartnerCount();
  });

  async function loadNames() {
    try {
      names = await api.getNames();
    } catch (err) {
      error = err.message;
    }
  }

  async function loadPartnerCount() {
    try {
      const data = await api.getPartnerCount();
      partnerEnabled = data.enabled;
      partnerCount = data.count;
    } catch {}
  }

  async function addName() {
    if (!newName.trim()) return;
    loading = true;
    error = null;
    try {
      const created = await api.addName(newName.trim(), newNote.trim() || undefined);
      names = [...names, created];
      newName = '';
      newNote = '';
    } catch (err) {
      error = err.message;
    } finally {
      loading = false;
    }
  }

  async function deleteName(id) {
    try {
      await api.deleteName(id);
      names = names.filter(n => n.id !== id);
    } catch (err) {
      error = err.message;
    }
  }

  function onKeydown(e) {
    if (e.key === 'Enter') addName();
  }
</script>

<div class="mylist">
  <div class="page-header">
    <h2>📝 My Name List</h2>
    <p>Your private collection of candidate names. Your partner can't see these during ideation!</p>
  </div>

  {#if partnerEnabled && partnerCount !== null}
    <div class="partner-count">
      <span>👫 Your partner has <strong>{partnerCount}</strong> name{partnerCount !== 1 ? 's' : ''} on their list</span>
    </div>
  {/if}

  {#if error}
    <div class="error">{error}</div>
  {/if}

  <div class="add-form">
    <h3>Add a Name</h3>
    <div class="form-row">
      <input
        type="text"
        placeholder="Name (e.g., Maple, Aurora, Cove...)"
        bind:value={newName}
        on:keydown={onKeydown}
        disabled={loading}
        class="name-input"
      />
      <input
        type="text"
        placeholder="Note (optional)"
        bind:value={newNote}
        on:keydown={onKeydown}
        disabled={loading}
        class="note-input"
      />
      <button class="add-btn" on:click={addName} disabled={loading || !newName.trim()}>
        {loading ? '...' : 'Add'}
      </button>
    </div>
  </div>

  <div class="names-section">
    <h3>My Names ({names.length})</h3>
    {#if names.length === 0}
      <div class="empty">
        <p>No names yet. Add your first candidate above!</p>
      </div>
    {:else}
      <div class="names-list">
        {#each names as n (n.id)}
          <NameCard name={n.name} note={n.note} onDelete={() => deleteName(n.id)} />
        {/each}
      </div>
    {/if}
  </div>
</div>

<style>
  .mylist {
    padding: 1.5rem;
    max-width: 700px;
    margin: 0 auto;
  }

  .page-header h2 {
    font-family: var(--font-heading);
    color: var(--primary);
    margin: 0 0 0.5rem;
    font-size: 1.8rem;
  }

  .page-header p {
    color: #888;
    margin: 0 0 1.5rem;
  }

  .partner-count {
    background: linear-gradient(135deg, #fff8f0, #ffeedd);
    border: 1px solid #f0d5c8;
    border-radius: 10px;
    padding: 0.85rem 1.25rem;
    margin-bottom: 1.5rem;
    color: var(--text);
    font-size: 0.95rem;
  }

  .error {
    background: rgba(192, 57, 43, 0.1);
    color: var(--primary);
    padding: 0.75rem 1rem;
    border-radius: 8px;
    margin-bottom: 1rem;
  }

  .add-form {
    background: white;
    border-radius: 12px;
    padding: 1.5rem;
    margin-bottom: 1.5rem;
    box-shadow: 0 2px 12px rgba(0,0,0,0.06);
  }

  .add-form h3 {
    margin: 0 0 1rem;
    font-family: var(--font-heading);
    color: var(--text);
    font-size: 1.1rem;
  }

  .form-row {
    display: flex;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .name-input {
    flex: 1;
    min-width: 150px;
  }

  .note-input {
    flex: 1;
    min-width: 120px;
  }

  input[type="text"] {
    padding: 0.65rem 0.9rem;
    border: 2px solid #e8d5c4;
    border-radius: 8px;
    font-size: 0.95rem;
    font-family: var(--font-body);
    outline: none;
    transition: border-color 0.2s;
  }

  input[type="text"]:focus {
    border-color: var(--primary);
  }

  .add-btn {
    background: var(--primary);
    color: white;
    border: none;
    padding: 0.65rem 1.25rem;
    border-radius: 8px;
    font-size: 0.95rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s;
    white-space: nowrap;
  }

  .add-btn:hover:not(:disabled) {
    background: #a93226;
  }

  .add-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .names-section h3 {
    font-family: var(--font-heading);
    color: var(--text);
    margin: 0 0 1rem;
    font-size: 1.1rem;
  }

  .names-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .empty {
    text-align: center;
    padding: 3rem 1rem;
    color: #aaa;
    background: white;
    border-radius: 12px;
  }
</style>
