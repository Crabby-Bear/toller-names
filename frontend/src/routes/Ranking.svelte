<script>
  import { onMount } from 'svelte';
  import { api } from '../lib/api.js';

  let names = [];
  let status = { user1_submitted: false, user2_submitted: false, my_ballot: [] };
  let saving = false;
  let saved = false;
  let error = null;
  let dragSrc = null;
  let dragOver = null;

  onMount(async () => {
    await loadData();
  });

  async function loadData() {
    try {
      const [namesData, statusData] = await Promise.all([
        api.getRankingNames(),
        api.getRankingStatus(),
      ]);
      status = statusData;
      // If we have a saved ballot, use its order; otherwise use combined names
      if (status.my_ballot && status.my_ballot.length > 0) {
        names = status.my_ballot;
      } else {
        names = namesData.names;
      }
    } catch (err) {
      error = err.message;
    }
  }

  async function saveBallot() {
    saving = true;
    error = null;
    try {
      await api.submitBallot(names);
      saved = true;
      // Refresh status
      status = await api.getRankingStatus();
      setTimeout(() => { saved = false; }, 2500);
    } catch (err) {
      error = err.message;
    } finally {
      saving = false;
    }
  }

  // Drag and drop
  function onDragStart(e, index) {
    dragSrc = index;
    e.dataTransfer.effectAllowed = 'move';
  }

  function onDragOver(e, index) {
    e.preventDefault();
    dragOver = index;
    e.dataTransfer.dropEffect = 'move';
  }

  function onDrop(e, index) {
    e.preventDefault();
    if (dragSrc === null || dragSrc === index) return;
    const arr = [...names];
    const [moved] = arr.splice(dragSrc, 1);
    arr.splice(index, 0, moved);
    names = arr;
    dragSrc = null;
    dragOver = null;
  }

  function onDragEnd() {
    dragSrc = null;
    dragOver = null;
  }

  // Touch drag support
  let touchSrc = null;
  let touchY = 0;

  function onTouchStart(e, index) {
    touchSrc = index;
    touchY = e.touches[0].clientY;
  }

  function onTouchMove(e) {
    e.preventDefault();
  }

  function onTouchEnd(e, index) {
    if (touchSrc === null || touchSrc === index) {
      touchSrc = null;
      return;
    }
    const arr = [...names];
    const [moved] = arr.splice(touchSrc, 1);
    arr.splice(index, 0, moved);
    names = arr;
    touchSrc = null;
  }
</script>

<div class="ranking">
  <div class="page-header">
    <h2>🗳️ Rank the Names</h2>
    <p>Drag names to rank them — 1st is your top pick!</p>
  </div>

  {#if error}
    <div class="error">{error}</div>
  {/if}

  <div class="status-bar">
    <div class="status-item" class:submitted={status.user1_submitted}>
      👤 Jeremy: {status.user1_submitted ? '✅ Submitted' : '⏳ Pending'}
    </div>
    <div class="status-item" class:submitted={status.user2_submitted}>
      👤 Sarah: {status.user2_submitted ? '✅ Submitted' : '⏳ Pending'}
    </div>
  </div>

  {#if names.length === 0}
    <div class="empty">No names to rank yet. Add names during ideation phase!</div>
  {:else}
    <div class="rank-list">
      {#each names as name, i (name)}
        <div
          class="rank-item"
          class:dragging={dragSrc === i}
          class:drag-over={dragOver === i}
          draggable="true"
          on:dragstart={(e) => onDragStart(e, i)}
          on:dragover={(e) => onDragOver(e, i)}
          on:drop={(e) => onDrop(e, i)}
          on:dragend={onDragEnd}
          on:touchstart={(e) => onTouchStart(e, i)}
          on:touchmove={onTouchMove}
          on:touchend={(e) => onTouchEnd(e, i)}
          role="listitem"
        >
          <span class="rank-num">{i + 1}</span>
          <span class="drag-handle">⠿</span>
          <span class="rank-name">{name}</span>
        </div>
      {/each}
    </div>

    <div class="actions">
      <button class="save-btn" on:click={saveBallot} disabled={saving}>
        {#if saving}
          Saving...
        {:else if saved}
          ✅ Saved!
        {:else}
          💾 Save Ballot
        {/if}
      </button>
      <p class="hint">You can update your ranking anytime until both of you have submitted.</p>
    </div>
  {/if}
</div>

<style>
  .ranking {
    padding: 1.5rem;
    max-width: 600px;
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

  .error {
    background: rgba(192, 57, 43, 0.1);
    color: var(--primary);
    padding: 0.75rem 1rem;
    border-radius: 8px;
    margin-bottom: 1rem;
  }

  .status-bar {
    display: flex;
    gap: 1rem;
    margin-bottom: 1.5rem;
    flex-wrap: wrap;
  }

  .status-item {
    background: white;
    border: 2px solid #e8d5c4;
    border-radius: 10px;
    padding: 0.65rem 1rem;
    font-size: 0.9rem;
    color: #888;
    flex: 1;
    text-align: center;
    transition: all 0.3s;
  }

  .status-item.submitted {
    border-color: #27ae60;
    color: #27ae60;
    background: rgba(39, 174, 96, 0.05);
  }

  .rank-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin-bottom: 1.5rem;
  }

  .rank-item {
    background: white;
    border: 2px solid #e8d5c4;
    border-radius: 10px;
    padding: 0.85rem 1rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    cursor: grab;
    transition: all 0.15s;
    user-select: none;
  }

  .rank-item:hover {
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    border-color: var(--primary);
  }

  .rank-item.dragging {
    opacity: 0.4;
    cursor: grabbing;
  }

  .rank-item.drag-over {
    border-color: var(--accent);
    background: #fff8f0;
    transform: scale(1.01);
  }

  .rank-num {
    background: var(--primary);
    color: white;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.85rem;
    font-weight: 700;
    flex-shrink: 0;
  }

  .drag-handle {
    color: #ccc;
    font-size: 1.2rem;
    cursor: grab;
  }

  .rank-name {
    font-family: var(--font-heading);
    font-size: 1.15rem;
    color: var(--text);
    font-weight: 600;
    flex: 1;
  }

  .actions {
    text-align: center;
  }

  .save-btn {
    background: var(--primary);
    color: white;
    border: none;
    padding: 0.85rem 2rem;
    border-radius: 25px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    min-width: 160px;
  }

  .save-btn:hover:not(:disabled) {
    background: #a93226;
    transform: translateY(-1px);
  }

  .save-btn:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }

  .hint {
    color: #aaa;
    font-size: 0.8rem;
    margin-top: 0.75rem;
  }

  .empty {
    text-align: center;
    padding: 3rem 1rem;
    color: #aaa;
    background: white;
    border-radius: 12px;
  }
</style>
