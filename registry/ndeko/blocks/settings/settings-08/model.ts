import type { Dispatch, SetStateAction } from 'react';

import {
  FACE_FEATURE_CHOICES,
  FACE_FEATURES,
  faceChoiceOf,
  type ArtOptions,
  type ArtStyle,
  type FaceChoices,
  type FaceFeature,
} from '@/registry/ndeko/ui/avatar-art';

import type { Choice } from './choice-menu';

export const BIO_LIMIT = 160;

export const ZONES: readonly Choice<string>[] = [
  { id: 'lisbon', label: 'Lisbon, UTC' },
  { id: 'berlin', label: 'Berlin, UTC plus 1' },
  { id: 'nairobi', label: 'Nairobi, UTC plus 3' },
  { id: 'montreal', label: 'Montreal, UTC minus 5' },
  { id: 'tokyo', label: 'Tokyo, UTC plus 9' },
];

const SEEDS = [
  'marlow',
  'cedar',
  'pepper',
  'wren',
  'atlas',
  'juniper',
  'otter',
  'saffron',
];

export type Profile = {
  name: string;
  role: string;
  bio: string;
  zone: string;
  style: ArtStyle;
  palette: number;
  seed: number;
  face: FaceChoices;
};

const PLAIN_FIELDS = [
  'name',
  'role',
  'bio',
  'zone',
  'style',
  'palette',
  'seed',
] as const;

export type Editor = {
  saved: Profile;
  draft: Profile;
  nameError: string | null;
  bioError: string | null;
  spoken: string;
};

export type EditorProps = {
  editor: Editor;
  setEditor: Dispatch<SetStateAction<Editor>>;
};

const FIRST_PROFILE: Profile = {
  name: 'Marlow Finch',
  role: 'Product designer',
  bio: 'Draws maps at work and gardens at home. Ask me about type.',
  zone: 'lisbon',
  style: 'face',
  palette: 1,
  seed: 0,
  face: {},
};

export const FIRST_EDITOR: Editor = {
  saved: FIRST_PROFILE,
  draft: FIRST_PROFILE,
  nameError: null,
  bioError: null,
  spoken: '',
};

function artSeedOf(profile: Profile) {
  if (profile.style === 'initials') {
    return profile.name;
  }
  return SEEDS[profile.seed];
}

export function artOf(profile: Profile): ArtOptions {
  const { style, palette, face } = profile;
  return { seed: artSeedOf(profile), style, palette, face };
}

export function zoneLabelOf(profile: Profile) {
  const found = ZONES.find((zone) => zone.id === profile.zone);
  return found?.label ?? '';
}

export function bioLengthOf(profile: Profile) {
  return Array.from(profile.bio).length;
}

export function isChanged({ saved, draft }: Editor) {
  const hasNewField = PLAIN_FIELDS.some(
    (field) => saved[field] !== draft[field]
  );
  const hasNewFace = FACE_FEATURES.some(
    (feature) => saved.face[feature] !== draft.face[feature]
  );
  return hasNewField || hasNewFace;
}

export function changeDraft(editor: Editor, change: Partial<Profile>): Editor {
  return { ...editor, draft: { ...editor.draft, ...change } };
}

export function changeName(editor: Editor, name: string): Editor {
  return { ...changeDraft(editor, { name }), nameError: null };
}

export function changeBio(editor: Editor, bio: string): Editor {
  return { ...changeDraft(editor, { bio }), bioError: null };
}

export function shuffle(editor: Editor): Editor {
  const seed = (editor.draft.seed + 1) % SEEDS.length;
  const shuffled = changeDraft(editor, { seed, face: {} });
  return { ...shuffled, spoken: 'Another picture is shown' };
}

function choiceOf(profile: Profile, feature: FaceFeature) {
  return faceChoiceOf(profile.face, feature, artSeedOf(profile));
}

export function choiceLabelOf(profile: Profile, feature: FaceFeature) {
  return FACE_FEATURE_CHOICES[feature][choiceOf(profile, feature)];
}

export function nextChoice(editor: Editor, feature: FaceFeature): Editor {
  const count = FACE_FEATURE_CHOICES[feature].length;
  const next = (choiceOf(editor.draft, feature) + 1) % count;
  const face = { ...editor.draft.face, [feature]: next };
  return changeDraft(editor, { face });
}

function nameErrorOf(profile: Profile) {
  if (profile.name.trim() === '') {
    return 'Write the name people should see';
  }
  return null;
}

function bioErrorOf(profile: Profile) {
  if (bioLengthOf(profile) > BIO_LIMIT) {
    return `Keep it under ${BIO_LIMIT} characters`;
  }
  return null;
}

export function save(editor: Editor): Editor {
  const nameError = nameErrorOf(editor.draft);
  const bioError = bioErrorOf(editor.draft);
  if (nameError || bioError) {
    return { ...editor, nameError, bioError };
  }
  return {
    ...editor,
    saved: editor.draft,
    nameError,
    bioError,
    spoken: 'Profile saved',
  };
}

export function discard(editor: Editor): Editor {
  return {
    saved: editor.saved,
    draft: editor.saved,
    nameError: null,
    bioError: null,
    spoken: 'Changes discarded',
  };
}
