<script>
  import { onMount } from 'svelte';
  import { api } from '../lib/api.js';
  import confetti from 'canvas-confetti';

  let results = null;
  let error = null;
  let activeTab = 'winner';

  onMount(async () => {
    try {
      results = await api.getResults();
      // Fire confetti!
      setTimeout(() => {
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.5 },
          colors: ['#C0392B', '#F39C12', '#FFF8F0', '#ffffff'],
        });
        setTimeout(() => {
          confetti({
            particleCount: 80,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: ['#C0392B', '#F39C12'],
          });
          confetti({
            particleCount: 80,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: ['#C0392B', '#F39C12'],
          });
        }, 400);
      }, 300);
    } catch (err) {
      error = err.message;
    }
  });

  const tabs = [
    { id: 'winner', label: '🏆 Winner' },
    { id: 'borda', label: '📊 Borda Scores' },
    { id: 'irv', label: '🗳️ IRV Breakdown' },
    { id: 'ballots', label: '📋 Both Ballots' },
  ];
</script>

<div class="result-page">
  {#if error}
    <div class="error">{error}</div>
  {:else if !results}
    <div class="loading">
      <div class="spinner"></div>
      <p>Loading results...</p>
    </div>
  {:else}
    <div class="winner-hero">
      <div class="crown">🏆</div>
      <p class="winner-label">The winner is...</p>
      <div class="winner-name">{results.irv_winner || results.borda_winner}</div>
      <p class="method-note">Chosen by Instant Runoff Voting</p>
      {#if results.borda_winner !== results.irv_winner}
        <p class="borda-note">Borda winner: <strong>{results.borda_winner}</strong></p>
      {/if}
    </div>

    <div class="tabs">
      {#each tabs as tab}
        <button class="tab" class:active={activeTab === tab.id} on:click={() => activeTab = tab.id}>
          {tab.label}
        </button>
      {/each}
    </div>

    <div class="tab-content">
      {#if activeTab === 'winner'}
        <div class="winner-detail">
          <h3>IRV Winner: {results.irv_winner}</h3>
          {#if results.borda_winner === results.irv_winner}
            <p>Both Borda count and Instant Runoff Voting agree! <strong>{results.irv_winner}</strong> is the winner.</p>
          {:else}
            <p>IRV winner: <strong>{results.irv_winner}</strong></p>
            <p>Borda winner: <strong>{results.borda_winner}</strong></p>
          {/if}
          {#if results.tie_seed}
            <p class="seed-note">Tie-breaking seed: {results.tie_seed}</p>
          {/if}
        </div>

      {:else if activeTab === 'borda'}
        <div class="borda-scores">
          <h3>Borda Count Scores</h3>
          <table>
            <thead>
              <tr><th>Rank</th><th>Name</th><th>Score</th></tr>
            </thead>
            <tbody>
              {#each results.borda_scores as entry, i}
                <tr class:winner-row={entry.name === results.borda_winner}>
                  <td>{i + 1}</td>
                  <td>{entry.name} {entry.name === results.borda_winner ? '🏆' : ''}</td>
                  <td>{entry.score}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>

      {:else if activeTab === 'irv'}
        <div class="irv-breakdown">
          <h3>Instant Runoff Voting Rounds</h3>
          {#each results.irv_rounds as round, i}
            <div class="irv-round">
              <h4>Round {i + 1}</h4>
              {#if round.eliminated}
                <p class="eliminated">Eliminated: <strong>{round.eliminated}</strong></p>
              {:else}
                <p class="winner-round">🏆 Winner determined!</p>
              {/if}
              <div class="vote-counts">
                {#each Object.entries(round.votes).sort((a,b) => b[1]-a[1]) as [name, count]}
                  <div class="vote-row">
                    <span class="vote-name">{name}</span>
                    <div class="vote-bar-wrap">
                      <div class="vote-bar" style="width: {Math.max(5, count * 50)}px"></div>
                    </div>
                    <span class="vote-count">{count}</span>
                  </div>
                {/each}
              </div>
            </div>
          {/each}
        </div>

      {:else if activeTab === 'ballots'}
        <div class="ballots">
          <h3>Both Ballots</h3>
          <div class="ballot-grid">
            <div class="ballot">
              <h4>Jeremy's Ballot</h4>
              <ol>
                {#each results.ballots.user1 as name, i}
                  <li>{name}</li>
                {/each}
              </ol>
            </div>
            <div class="ballot">
              <h4>Sarah's Ballot</h4>
              <ol>
                {#each results.ballots.user2 as name, i}
                  <li>{name}</li>
                {/each}
              </ol>
            </div>
          </div>
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .result-page {
    padding: 1.5rem;
    max-width: 800px;
    margin: 0 auto;
  }

  .loading {
    text-align: center;
    padding: 4rem;
    color: #888;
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

  @keyframes spin { to { transform: rotate(360deg); } }

  .error {
    background: rgba(192, 57, 43, 0.1);
    color: var(--primary);
    padding: 1rem;
    border-radius: 8px;
  }

  .winner-hero {
    text-align: center;
    padding: 3rem 1rem 2rem;
    animation: fadeIn 0.6s ease;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .crown {
    font-size: 4rem;
    margin-bottom: 0.5rem;
  }

  .winner-label {
    color: #888;
    font-size: 1.1rem;
    margin-bottom: 0.5rem;
  }

  .winner-name {
    font-family: var(--font-heading);
    font-size: 4rem;
    color: var(--primary);
    font-weight: 700;
    line-height: 1;
    margin-bottom: 0.5rem;
    text-shadow: 0 2px 4px rgba(192, 57, 43, 0.2);
  }

  .method-note {
    color: #aaa;
    font-size: 0.85rem;
    margin-bottom: 0.25rem;
  }

  .borda-note {
    color: #888;
    font-size: 0.9rem;
  }

  .tabs {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    margin-bottom: 1.5rem;
    border-bottom: 2px solid #e8d5c4;
    padding-bottom: 0;
  }

  .tab {
    background: none;
    border: none;
    padding: 0.65rem 1rem;
    cursor: pointer;
    color: #888;
    font-size: 0.9rem;
    font-weight: 500;
    border-bottom: 3px solid transparent;
    margin-bottom: -2px;
    transition: all 0.2s;
    font-family: var(--font-body);
  }

  .tab:hover { color: var(--primary); }

  .tab.active {
    color: var(--primary);
    border-bottom-color: var(--primary);
    font-weight: 700;
  }

  .tab-content {
    background: white;
    border-radius: 12px;
    padding: 1.5rem;
    box-shadow: 0 2px 12px rgba(0,0,0,0.06);
  }

  h3 {
    font-family: var(--font-heading);
    color: var(--text);
    margin: 0 0 1rem;
    font-size: 1.3rem;
  }

  h4 {
    font-family: var(--font-heading);
    color: var(--primary);
    margin: 0 0 0.5rem;
  }

  table {
    width: 100%;
    border-collapse: collapse;
  }

  th {
    text-align: left;
    padding: 0.5rem 0.75rem;
    background: #f5f0eb;
    font-weight: 600;
    color: var(--text);
    font-size: 0.85rem;
  }

  td {
    padding: 0.6rem 0.75rem;
    border-bottom: 1px solid #f0e8e0;
  }

  .winner-row td {
    font-weight: 700;
    color: var(--primary);
    background: rgba(192, 57, 43, 0.04);
  }

  .irv-round {
    margin-bottom: 1.5rem;
    padding-bottom: 1.5rem;
    border-bottom: 1px solid #f0e8e0;
  }

  .irv-round:last-child { border-bottom: none; }

  .eliminated { color: #c0392b; font-size: 0.9rem; }
  .winner-round { color: #27ae60; font-size: 0.9rem; }

  .vote-counts {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    margin-top: 0.75rem;
  }

  .vote-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .vote-name {
    min-width: 80px;
    font-size: 0.9rem;
    color: var(--text);
  }

  .vote-bar-wrap {
    flex: 1;
  }

  .vote-bar {
    height: 12px;
    background: var(--primary);
    border-radius: 6px;
    min-width: 5px;
    transition: width 0.3s;
    opacity: 0.7;
  }

  .vote-count {
    font-size: 0.85rem;
    color: #888;
    min-width: 20px;
  }

  .ballot-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
  }

  @media (max-width: 500px) {
    .ballot-grid { grid-template-columns: 1fr; }
    .winner-name { font-size: 3rem; }
  }

  .ballot ol {
    padding-left: 1.5rem;
    margin: 0;
  }

  .ballot li {
    padding: 0.3rem 0;
    font-family: var(--font-heading);
    color: var(--text);
  }

  .seed-note {
    font-size: 0.75rem;
    color: #ccc;
    margin-top: 0.5rem;
  }
</style>
