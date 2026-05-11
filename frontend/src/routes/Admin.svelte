<script>
  import { onMount } from 'svelte';
  import { api } from '../lib/api.js';
  import { settings } from '../lib/stores.js';

  let localSettings = {};
  let loading = false;
  let saved = false;
  let error = null;

  onMount(async () => {
    try {
      localSettings = { ...(await api.getSettings()) };
    } catch (err) {
      error = err.message;
    }
  });

  async function save() {
    loading = true;
    error = null;
    try {
      const updated = await api.updateSettings({
        mode: localSettings.mode,
        ranking_opens_at: localSettings.ranking_opens_at || '',
        show_partner_count: localSettings.show_partner_count === 'true' || localSettings.show_partner_count === true,
      });
      settings.set(updated);
      localSettings = { ...updated };
      saved = true;
      setTimeout(() => { saved = false; }, 2500);
    } catch (err) {
      error = err.message;
    } finally {
      loading = false;
    }
  }
</script>

<div class="admin">
  <div class="page-header">
    <h2>⚙️ Admin Settings</h2>
    <p>Control the app mode and configure options</p>
  </div>

  {#if error}
    <div class="error">{error}</div>
  {/if}

  <div class="settings-card">
    <div class="setting-group">
      <label class="setting-label">App Mode</label>
      <p class="setting-desc">Control which phase the app is in</p>
      <div class="mode-buttons">
        {#each ['ideation', 'ranking', 'complete'] as mode}
          <button
            class="mode-btn"
            class:active={localSettings.mode === mode}
            on:click={() => localSettings.mode = mode}
          >
            {#if mode === 'ideation'}🧠 Ideation
            {:else if mode === 'ranking'}🗳️ Ranking
            {:else}🏆 Complete
            {/if}
          </button>
        {/each}
      </div>
      <div class="mode-desc">
        {#if localSettings.mode === 'ideation'}
          <p>Users can add names and use the generator. Names are private.</p>
        {:else if localSettings.mode === 'ranking'}
          <p>All names are revealed. Users rank them and submit ballots.</p>
        {:else}
          <p>Voting closed. Results are visible to all users.</p>
        {/if}
      </div>
    </div>

    <div class="setting-group">
      <label class="setting-label" for="ranking_opens_at">Schedule Ranking Start</label>
      <p class="setting-desc">Optionally auto-switch to ranking mode at a specific time</p>
      <input
        id="ranking_opens_at"
        type="datetime-local"
        bind:value={localSettings.ranking_opens_at}
      />
    </div>

    <div class="setting-group">
      <label class="setting-label">Show Partner Count</label>
      <p class="setting-desc">Show users how many names their partner has (not the names themselves)</p>
      <div class="toggle-wrap">
        <label class="toggle">
          <input
            type="checkbox"
            checked={localSettings.show_partner_count === 'true' || localSettings.show_partner_count === true}
            on:change={(e) => localSettings.show_partner_count = e.target.checked ? 'true' : 'false'}
          />
          <span class="slider"></span>
        </label>
        <span class="toggle-label">
          {localSettings.show_partner_count === 'true' || localSettings.show_partner_count === true ? 'Enabled' : 'Disabled'}
        </span>
      </div>
    </div>

    <button class="save-btn" on:click={save} disabled={loading}>
      {#if loading}
        Saving...
      {:else if saved}
        ✅ Saved!
      {:else}
        Save Settings
      {/if}
    </button>
  </div>
</div>

<style>
  .admin {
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

  .settings-card {
    background: white;
    border-radius: 16px;
    padding: 2rem;
    box-shadow: 0 2px 12px rgba(0,0,0,0.06);
    display: flex;
    flex-direction: column;
    gap: 2rem;
  }

  .setting-group {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .setting-label {
    font-weight: 700;
    color: var(--text);
    font-size: 1rem;
  }

  .setting-desc {
    color: #888;
    font-size: 0.85rem;
    margin: 0;
  }

  .mode-buttons {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    margin-top: 0.5rem;
  }

  .mode-btn {
    padding: 0.6rem 1rem;
    border: 2px solid #e8d5c4;
    border-radius: 25px;
    background: white;
    cursor: pointer;
    font-size: 0.9rem;
    font-family: var(--font-body);
    transition: all 0.2s;
    color: #888;
  }

  .mode-btn.active {
    border-color: var(--primary);
    background: var(--primary);
    color: white;
    font-weight: 600;
  }

  .mode-btn:hover:not(.active) {
    border-color: var(--primary);
    color: var(--primary);
  }

  .mode-desc {
    margin-top: 0.25rem;
  }

  .mode-desc p {
    color: #666;
    font-size: 0.85rem;
    margin: 0;
    font-style: italic;
  }

  input[type="datetime-local"] {
    padding: 0.65rem 0.9rem;
    border: 2px solid #e8d5c4;
    border-radius: 8px;
    font-size: 0.95rem;
    font-family: var(--font-body);
    outline: none;
    transition: border-color 0.2s;
    margin-top: 0.25rem;
  }

  input[type="datetime-local"]:focus {
    border-color: var(--primary);
  }

  .toggle-wrap {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-top: 0.5rem;
  }

  .toggle {
    position: relative;
    display: inline-block;
    width: 48px;
    height: 26px;
  }

  .toggle input {
    opacity: 0;
    width: 0;
    height: 0;
  }

  .slider {
    position: absolute;
    inset: 0;
    background: #ccc;
    border-radius: 26px;
    cursor: pointer;
    transition: background 0.2s;
  }

  .slider::before {
    content: '';
    position: absolute;
    width: 20px;
    height: 20px;
    left: 3px;
    bottom: 3px;
    background: white;
    border-radius: 50%;
    transition: transform 0.2s;
  }

  .toggle input:checked + .slider {
    background: var(--primary);
  }

  .toggle input:checked + .slider::before {
    transform: translateX(22px);
  }

  .toggle-label {
    font-size: 0.9rem;
    color: #666;
  }

  .save-btn {
    background: var(--primary);
    color: white;
    border: none;
    padding: 0.85rem;
    border-radius: 10px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
  }

  .save-btn:hover:not(:disabled) {
    background: #a93226;
  }

  .save-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
</style>
