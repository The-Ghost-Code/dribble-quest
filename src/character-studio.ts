import { customCoaches } from './content/coaches.ts';
import { element } from './ui.ts';

export type CharacterSettings = {
  model: string;
  nickname: string;
  trim?: number;
};

export function installCharacterStudio(
  load: () => CharacterSettings,
  preview: (settings: CharacterSettings) => void,
  save: (settings: CharacterSettings) => void,
) {
  const dialog = element<HTMLDialogElement>('character-studio');
  const form = element<HTMLFormElement>('character-form');
  const picker = element<HTMLSelectElement>('character-model');
  const nickname = element<HTMLInputElement>('character-nickname');
  const customTrim = element<HTMLInputElement>('character-custom-trim');
  const trim = element<HTMLInputElement>('character-trim');
  for (const label of ['Court Critters', 'Quarry Crew', 'Original characters', 'Basketball tributes', 'Portland tributes']) {
    const group = document.createElement('optgroup');
    group.label = label;
    for (const coach of customCoaches) {
      if (('group' in coach ? coach.group : 'Original characters') === label) group.append(new Option(coach.name, coach.id));
    }
    picker.append(group);
  }

  function draft() {
    return { model: picker.value, nickname: nickname.value.trim(), trim: customTrim.checked ? Number.parseInt(trim.value.slice(1), 16) : undefined };
  }
  const draw = () => {
    trim.disabled = !customTrim.checked;
    preview(draft());
  };
  element('open-character').onclick = () => {
    const settings = load();
    picker.value = settings.model;
    nickname.value = settings.nickname;
    customTrim.checked = settings.trim !== undefined;
    trim.value = '#' + (settings.trim ?? 0xffd465).toString(16).padStart(6, '0');
    dialog.showModal();
    draw();
  };
  picker.onchange = customTrim.onchange = trim.oninput = draw;
  element('character-cancel').onclick = () => dialog.close();
  form.onsubmit = event => {
    event.preventDefault();
    save(draft());
    dialog.close();
  };
}

export function readCharacter(raw: string | null): CharacterSettings {
  const defaults = { model: 'wardrobe', nickname: '' };
  try {
    const saved = raw ? JSON.parse(raw) : defaults;
    const model = customCoaches.some(coach => coach.id === saved.model) ? saved.model : defaults.model;
    const nickname = typeof saved.nickname === 'string' ? saved.nickname.trim().slice(0, 24) : '';
    const trim = Number.isInteger(saved.trim) && saved.trim >= 0 && saved.trim <= 0xffffff ? saved.trim : undefined;
    return { model, nickname, trim };
  } catch { return defaults; }
}
