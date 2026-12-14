const KEY = 'pocket-piano-melodies';

export function loadMelodies() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function saveMelodies(melodies) {
  localStorage.setItem(KEY, JSON.stringify(melodies));
}
