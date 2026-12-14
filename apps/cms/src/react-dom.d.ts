declare module 'react-dom' {
  import type { Key, ReactNode, ReactPortal } from 'react'

  // This editor only needs the portal API from its existing react-dom runtime.
  export function createPortal(
    children: ReactNode,
    container: Element | DocumentFragment,
    key?: Key | null,
  ): ReactPortal
}
