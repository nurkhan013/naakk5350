function createButton(text, onClick) {
  const button = document.createElement('button');
  button.textContent = text;
  button.addEventListener('click', onClick);
  return button;
}

export function renderMelodies(list, melodies, onPlay, onDelete) {
  list.replaceChildren();
  for (const melody of melodies) {
    const item = document.createElement('li');
    const title = document.createElement('span');
    title.textContent = `${melody.name} (нот: ${melody.notes.length})`;
    item.append(title, createButton('Играть', () => onPlay(melody)), createButton('Удалить', () => onDelete(melody.name)));
    list.append(item);
  }
}
