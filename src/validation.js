export function validateMelody(name, notes, melodies) {
  if (notes.length === 0) return 'Сначала запишите мелодию.';
  if (!name) return 'Введите название.';
  if (name.length > 30) return 'Название не длиннее 30 символов.';
  if (melodies.some((melody) => melody.name === name)) return 'Такое название уже есть.';
  return '';
}
