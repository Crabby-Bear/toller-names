<script>
  import { onMount } from 'svelte';
  import Gallery from '../components/Gallery.svelte';
  import GeneratorCard from '../components/GeneratorCard.svelte';
  import { api } from '../lib/api.js';

  let generatorCard;

  async function handleAdd(event) {
    const { name } = event.detail;
    try {
      await api.addName(name, '');
      // Show a toast or feedback
      showToast(`"${name}" added to your list! 🎉`);
    } catch (err) {
      showToast(`Error: ${err.message}`, true);
    }
  }

  let toast = null;
  let toastError = false;
  let toastTimer;

  function showToast(msg, isError = false) {
    toast = msg;
    toastError = isError;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast = null; }, 3000);
  }
</script>

<div class="home">
  <div class="section-title">
    <h2>🐕 Our Toller Gallery</h2>
    <p>Photos of these beautiful dogs to inspire the perfect name</p>
  </div>

  <Gallery />

  <div class="section-title">
    <h2>💡 Name Generator</h2>
    <p>Ask the AI for a name suggestion — then add it to your private list or skip it</p>
  </div>

  <GeneratorCard bind:this={generatorCard} on:add={handleAdd} />

  {#if toast}
    <div class="toast" class:error={toastError}>{toast}</div>
  {/if}
</div>

<style>
  .home {
    padding: 1.5rem;
    max-width: 1000px;
    margin: 0 auto;
  }

  .section-title {
    margin-bottom: 1rem;
  }

  .section-title h2 {
    font-family: var(--font-heading);
    color: var(--primary);
    margin: 0 0 0.25rem;
    font-size: 1.6rem;
  }

  .section-title p {
    color: #888;
    margin: 0 0 1rem;
    font-size: 0.9rem;
  }

  .toast {
    position: fixed;
    bottom: 2rem;
    left: 50%;
    transform: translateX(-50%);
    background: var(--primary);
    color: white;
    padding: 0.75rem 1.5rem;
    border-radius: 25px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.2);
    font-weight: 600;
    animation: slideUp 0.3s ease;
    z-index: 200;
  }

  .toast.error {
    background: #c0392b;
  }

  @keyframes slideUp {
    from { transform: translateX(-50%) translateY(20px); opacity: 0; }
    to { transform: translateX(-50%) translateY(0); opacity: 1; }
  }
</style>
