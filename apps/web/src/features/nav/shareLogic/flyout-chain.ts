import { createContext, useContext } from "react";

export type FlyoutChain = {
  enter: () => void;
  leave: () => void;
};

export const FlyoutChainContext = createContext<FlyoutChain | null>(null);

const openClosers: Array<(() => void) | null> = [];

export function useFlyoutChain() {
  return useContext(FlyoutChainContext);
}

export function claimFlyoutSlot(depth: number, closeNow: () => void) {
  for (let index = openClosers.length - 1; index >= depth; index -= 1) {
    const closer = openClosers[index];
    openClosers[index] = null;
    if (closer && closer !== closeNow) {
      closer();
    }
  }

  openClosers[depth] = closeNow;
}

export function releaseFlyoutSlot(depth: number, closeNow: () => void) {
  if (openClosers[depth] === closeNow) {
    openClosers[depth] = null;
  }
}
