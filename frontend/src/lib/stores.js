import { writable, derived } from 'svelte/store';

export const currentUser = writable(null);
export const settings = writable({});
export const appMode = derived(settings, $s => $s.mode || 'ideation');
