declare module 'scroll-lock' {
  export function disablePageScroll(target?: HTMLElement): void
  export function enablePageScroll(target?: HTMLElement): void
  export function clearQueueScrollLocks(): void
  export function getScrollState(): boolean
}

