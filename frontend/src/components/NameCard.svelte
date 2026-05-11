<script>
  export let name;
  export let note = '';
  export let onDelete = null;
</script>

<div class="name-card">
  <div class="name-text">{name}</div>
  {#if note}
    <div class="note">{note}</div>
  {/if}
  {#if onDelete}
    <button class="delete-btn" on:click={onDelete} aria-label="Delete {name}">✕</button>
  {/if}
</div>

<style>
  .name-card {
    background: white;
    border: 1px solid #e8d5c4;
    border-radius: 10px;
    padding: 0.75rem 1rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    transition: box-shadow 0.2s;
  }

  .name-card:hover {
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  }

  .name-text {
    font-family: var(--font-heading);
    font-size: 1.1rem;
    color: var(--text);
    font-weight: 600;
    flex: 1;
  }

  .note {
    font-size: 0.85rem;
    color: #888;
    font-style: italic;
  }

  .delete-btn {
    background: none;
    border: none;
    color: #ccc;
    cursor: pointer;
    font-size: 0.9rem;
    padding: 0.2rem 0.4rem;
    border-radius: 4px;
    transition: color 0.2s, background 0.2s;
    flex-shrink: 0;
  }

  .delete-btn:hover {
    color: var(--primary);
    background: rgba(192, 57, 43, 0.1);
  }
</style>
