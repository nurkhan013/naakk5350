const KEY_CODES = ['KeyA', 'KeyW', 'KeyS', 'KeyE', 'KeyD', 'KeyF', 'KeyT', 'KeyG', 'KeyY',
  'KeyH', 'KeyU', 'KeyJ', 'KeyK', 'KeyO', 'KeyL', 'KeyP', 'Semicolon', 'Quote'];
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FIRST_NOTE = 48; // самая левая клавиша: До малой октавы
const KEY_COUNT = 36; // 3 октавы по 12 клавиш
const KEYBOARD_START = 60; // буква A играет До первой октавы

export function createPiano(container, onPress) {
  Array.from({ length: KEY_COUNT }).forEach((_, index) => {
    const midi = FIRST_NOTE + index;
    const name = NAMES[midi % 12];
    const key = document.createElement('button');
    key.className = name.includes('#') ? 'key black' : 'key';
    key.dataset.midi = midi;
    key.textContent = name;
    key.addEventListener('pointerdown', () => onPress(midi));
    key.addEventListener('click', (event) => { if (event.detail === 0) onPress(midi); }); // Enter и пробел
    container.append(key);
  });

  document.addEventListener('keydown', (event) => {
    const index = KEY_CODES.indexOf(event.code);
    const isTyping = event.target.matches('input, select');
    if (index === -1 || event.repeat || isTyping || event.ctrlKey || event.metaKey) return;
    onPress(KEYBOARD_START + index);
  });
}

export function highlightKey(midi) {
  const key = document.querySelector(`[data-midi="${midi}"]`);
  key.classList.add('active');
  setTimeout(() => key.classList.remove('active'), 150);
}
