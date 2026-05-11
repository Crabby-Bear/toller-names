<script>
  import { onMount } from 'svelte';
  import { api } from '../lib/api.js';
  import Lightbox from './Lightbox.svelte';

  let images = [];
  let lightboxSrc = null;

  onMount(async () => {
    try {
      const data = await api.getGallery();
      images = data.images || [];
    } catch {}
  });

  function openLightbox(img) {
    lightboxSrc = `/images/${img}`;
  }
  function closeLightbox() {
    lightboxSrc = null;
  }
</script>

<section class="gallery">
  {#if images.length === 0}
    <div class="empty-gallery">
      <p>🐶 No photos yet! Run <code>node scripts/fetch-images.js</code> to populate the gallery.</p>
    </div>
  {:else}
    <div class="grid">
      {#each images as img}
        <button class="thumb" on:click={() => openLightbox(img)}>
          <img src="/images/{img}" alt="Toller photo" loading="lazy" />
        </button>
      {/each}
    </div>
  {/if}
</section>

{#if lightboxSrc}
  <Lightbox src={lightboxSrc} on:close={closeLightbox} />
{/if}

<style>
  .gallery {
    margin-bottom: 2rem;
  }

  .empty-gallery {
    background: #fff;
    border: 2px dashed #ddd;
    border-radius: 12px;
    padding: 2rem;
    text-align: center;
    color: #888;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 0.75rem;
  }

  .thumb {
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
    border-radius: 8px;
    overflow: hidden;
    aspect-ratio: 4/3;
    transition: transform 0.2s, box-shadow 0.2s;
  }

  .thumb:hover {
    transform: scale(1.03);
    box-shadow: 0 4px 16px rgba(0,0,0,0.2);
  }

  .thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
</style>
