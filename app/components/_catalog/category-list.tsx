'use client';

import { useLayoutEffect, useRef, type ComponentProps } from 'react';

type Place = {
  top: number;
  left: number;
};

/** Where each list was left, by name. */
const lastPlaces = new Map<string, Place>();

function isInView(list: DOMRect, link: DOMRect) {
  const fitsAcross = link.left >= list.left && link.right <= list.right;
  const fitsDown = link.top >= list.top && link.bottom <= list.bottom;
  return fitsAcross && fitsDown;
}

function placeCentredOn(link: HTMLElement, list: HTMLElement): Place {
  return {
    top: link.offsetTop - list.clientHeight / 2,
    left: link.offsetLeft - list.clientWidth / 2,
  };
}

type CategoryListProps = ComponentProps<'nav'> & {
  name: string;
};

/**
 * A scrolling list of categories. Opening one mounts the list again, so it goes back to where it was
 * left, then to the lit category when that one is out of view.
 */
export function CategoryList({ name, ...props }: CategoryListProps) {
  const listRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) {
      return;
    }
    const lastPlace = lastPlaces.get(name);
    if (lastPlace) {
      list.scrollTo(lastPlace);
    }
    const lit = list.querySelector<HTMLElement>('[aria-current]');
    if (lit) {
      const isLitInView = isInView(
        list.getBoundingClientRect(),
        lit.getBoundingClientRect()
      );
      if (!isLitInView) {
        list.scrollTo(placeCentredOn(lit, list));
      }
    }
    return () => {
      lastPlaces.set(name, { top: list.scrollTop, left: list.scrollLeft });
    };
  }, [name]);

  return <nav ref={listRef} {...props} />;
}
