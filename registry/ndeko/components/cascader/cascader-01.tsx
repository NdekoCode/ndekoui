'use client';

import { useId, useState, type KeyboardEvent } from 'react';

import {
  CheckIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  MapPinIcon,
} from '@/registry/ndeko/lib/icons';
import { revealIn } from '@/registry/ndeko/ui/page-moves';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/registry/ndeko/ui/popover';

import { COLUMN, OPTION, POPUP, TRIGGER, presentIf } from './_parts/looks';
import {
  childOf,
  childrenOf,
  columnsOf,
  isLeaf,
  isSamePath,
  keyOf,
  movedPath,
  nameAt,
  startsWith,
  textOf,
  type Path,
} from './_parts/places';

type Choice = {
  chosen: Path | null;
  lit: Path;
  isOpen: boolean;
};

const NO_CHOICE: Choice = { chosen: null, lit: [], isOpen: false };

const FIRST_PLACE: Path = [0];

function triggerTextOf(chosen: Path | null) {
  if (!chosen) {
    return 'Choose a place';
  }
  return textOf(chosen);
}

function optionIdOf(base: string, path: Path) {
  return `${base}-${keyOf(path)}`;
}

function openChangedOf(choice: Choice, isOpen: boolean): Choice {
  if (!isOpen) {
    return { ...choice, isOpen };
  }
  return { ...choice, isOpen, lit: choice.chosen ?? FIRST_PLACE };
}

function steppedOf(choice: Choice, path: Path): Choice {
  if (!isLeaf(path)) {
    return { ...choice, lit: path };
  }
  return { chosen: path, lit: path, isOpen: false };
}

function enteredOf(choice: Choice): Choice {
  if (isLeaf(choice.lit)) {
    return steppedOf(choice, choice.lit);
  }
  return { ...choice, lit: childOf(choice.lit, 0) };
}

function pressedOf(choice: Choice, key: string): Choice | null {
  const isEntering = key === 'Enter' || key === ' ';
  if (isEntering) {
    return enteredOf(choice);
  }
  const lit = movedPath(choice.lit, key);
  if (!lit) {
    return null;
  }
  return { ...choice, lit };
}

type PlaceOptionProps = {
  id: string;
  path: Path;
  choice: Choice;
  onStep: (path: Path) => void;
};

function PlaceOption({ id, path, choice, onStep }: PlaceOptionProps) {
  const isChosen = choice.chosen !== null && isSamePath(choice.chosen, path);

  return (
    <div
      id={id}
      role='treeitem'
      aria-selected={isChosen}
      data-on={presentIf(startsWith(choice.lit, path))}
      data-lit={presentIf(isSamePath(choice.lit, path))}
      className={OPTION}
      onClick={() => onStep(path)}
    >
      <span className='min-w-0 flex-1 truncate'>{nameAt(path)}</span>
      {!isLeaf(path) && <ChevronRightIcon className='text-muted-foreground' />}
      {isChosen && <CheckIcon className='text-primary-ink' />}
    </div>
  );
}

export default function Cascader01() {
  const base = useId();
  const [choice, setChoice] = useState(NO_CHOICE);
  const chosenText = triggerTextOf(choice.chosen);

  function pressKey(event: KeyboardEvent) {
    const next = pressedOf(choice, event.key);
    if (!next) {
      return;
    }
    event.preventDefault();
    setChoice(next);
    revealIn(base, optionIdOf(base, next.lit), 8);
  }

  return (
    <div className='flex w-full max-w-sm flex-col gap-1.5'>
      <span id={`${base}-label`} className='text-[13px] font-medium'>
        Pickup place
      </span>
      <Popover
        open={choice.isOpen}
        onOpenChange={(isOpen) => setChoice(openChangedOf(choice, isOpen))}
      >
        <PopoverTrigger
          className={TRIGGER}
          aria-label={`Pickup place, ${chosenText}`}
        >
          <MapPinIcon />
          <span className='min-w-0 flex-1 truncate'>{chosenText}</span>
          <ChevronsUpDownIcon />
        </PopoverTrigger>
        <PopoverContent align='start' className={POPUP}>
          <div
            id={base}
            role='tree'
            tabIndex={0}
            aria-label='Places'
            aria-activedescendant={optionIdOf(base, choice.lit)}
            className='flex h-56 overflow-x-auto outline-none'
            onKeyDown={pressKey}
          >
            {columnsOf(choice.lit).map((parent) => (
              <div key={keyOf(parent)} role='group' className={COLUMN}>
                {childrenOf(parent).map((path) => (
                  <PlaceOption
                    key={keyOf(path)}
                    id={optionIdOf(base, path)}
                    path={path}
                    choice={choice}
                    onStep={(next) => setChoice(steppedOf(choice, next))}
                  />
                ))}
              </div>
            ))}
          </div>
        </PopoverContent>
      </Popover>
      <p className='text-muted-foreground text-xs'>
        The van stops there between eight and nine.
      </p>
    </div>
  );
}
