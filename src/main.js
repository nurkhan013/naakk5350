import './style.css';
import { playNote } from './audio.js';
import { createPiano, highlightKey } from './piano.js';
import { loadMelodies, saveMelodies } from './storage.js';
import { validateMelody } from './validation.js';
import { renderMelodies } from './list.js';

const $ = (id) => document.getElementById(id);
let melodies = loadMelodies();
let notes = []; // текущая запись: [{ midi, time }]
let isRecording = false;
let startTime = 0;
let timers = []; // таймеры проигрывания

function sound(midi, wave = $('wave').value) {
  playNote(midi, wave);
  highlightKey(midi);
}

function press(midi) {
  sound(midi);
  if (!isRecording || notes.length >= 200) return;
  if (notes.length === 0) startTime = Date.now(); // без паузы в начале
  notes.push({ midi, time: Date.now() - startTime });
}

function setRecording(value) {
  isRecording = value;
  $('record').textContent = value ? 'Стоп' : 'Записать';
  $('message').textContent = value ? 'Идёт запись…' : `Записано нот: ${notes.length}`;
}

function play(melody) {
  timers.forEach(clearTimeout); // остановить предыдущую мелодию
  timers = melody.notes.map((note) => setTimeout(() => sound(note.midi, melody.wave), note.time));
}

function update(nextMelodies) {
  melodies = nextMelodies;
  saveMelodies(melodies);
  renderMelodies($('melodies'), melodies, play, remove);
}

function remove(name) {
  update(melodies.filter((melody) => melody.name !== name));
}

$('record').addEventListener('click', () => {
  if (!isRecording) notes = [];
  setRecording(!isRecording);
});

$('save').addEventListener('click', () => {
  const name = $('name').value.trim();
  const error = validateMelody(name, notes, melodies);
  $('message').textContent = error;
  if (error) return;
  if (isRecording) setRecording(false);
  update([...melodies, { name, notes, wave: $('wave').value }]);
  notes = [];
  $('name').value = '';
  $('message').textContent = 'Мелодия сохранена.';
});

createPiano($('piano'), press);
update(melodies);
