let context;

// Настройки гитар: сколько звучит, как затухает струна, мягкость щипка, перегруз
const GUITARS = {
  acoustic: { seconds: 1.8, decay: 0.996, softness: 1, drive: 0 },
  classical: { seconds: 1.5, decay: 0.994, softness: 6, drive: 0 },
  electric: { seconds: 2.2, decay: 0.998, softness: 2, drive: 0 },
  distortion: { seconds: 2, decay: 0.998, softness: 1, drive: 12 },
};

export function playNote(midi, instrument) {
  context ??= new AudioContext(); // браузер разрешает звук только после действия пользователя
  context.resume();
  const frequency = 440 * 2 ** ((midi - 69) / 12); // номер ноты → герцы
  if (GUITARS[instrument]) playGuitar(frequency, GUITARS[instrument]);
  else playPiano(frequency);
}

// Пианино: основной тон плюс обертоны, резкий удар и долгое затухание
function playPiano(frequency) {
  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const harmonics = new Float32Array([0, 1, 0.5, 0.25, 0.15, 0.08, 0.05]);
  oscillator.setPeriodicWave(context.createPeriodicWave(harmonics, new Float32Array(harmonics.length)));
  oscillator.frequency.value = frequency;

  const gain = context.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.3, now + 0.01); // удар молоточка
  gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5); // затухание

  oscillator.connect(gain).connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + 1.5);
}

// Гитара: алгоритм Карплуса — Стронга (шум повторяется и постепенно сглаживается)
function createString(frequency, { seconds, decay, softness }) {
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1, rate * seconds, rate);
  const data = buffer.getChannelData(0);
  const period = Math.round(rate / frequency + 0.5);

  for (let i = 0; i < period; i++) data[i] = Math.random() * 2 - 1; // щипок
  for (let pass = 1; pass < softness; pass++) {
    for (let i = 1; i < period; i++) data[i] = (data[i] + data[i - 1]) / 2;
  }
  for (let i = period; i < data.length; i++) {
    data[i] = ((data[i - period] + data[i - period + 1]) / 2) * decay;
  }
  return buffer;
}

function createDistortion(drive) {
  const shaper = context.createWaveShaper();
  shaper.curve = Float32Array.from({ length: 1024 }, (_, i) => Math.tanh(drive * (i / 511.5 - 1)));
  return shaper;
}

function playGuitar(frequency, settings) {
  const source = context.createBufferSource();
  source.buffer = createString(frequency, settings);
  const gain = context.createGain();
  gain.gain.setValueAtTime(settings.drive ? 0.12 : 0.4, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + settings.seconds);

  const output = settings.drive ? source.connect(createDistortion(settings.drive)) : source;
  output.connect(gain).connect(context.destination);
  source.start();
}
