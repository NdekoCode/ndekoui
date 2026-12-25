'use client';

import { useState } from 'react';

import { firstPlayer, type Player } from './model';

export type Store = {
  player: Player;
  act: (change: (player: Player) => Player) => void;
};

export function useStore(): Store {
  const [player, act] = useState(firstPlayer);
  return { player, act };
}
