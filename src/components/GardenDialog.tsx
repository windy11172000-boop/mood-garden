import { useEffect, useRef, type ReactNode } from 'react'

export function GardenDialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current
    const previous = document.activeElement
    element?.showModal()
    return () => {
      element?.close()
      if (previous instanceof HTMLElement && previous !== document.body && previous.isConnected) previous.focus({ preventScroll: true })
      else document.getElementById('content')?.focus({ preventScroll: true })
    }
  }, [])

  return <dialog ref={dialog} aria-labelledby="dialog-title" onCancel={(event) => {
    event.preventDefault()
    close()
  }}>
    <h2 id="dialog-title">{title}</h2>
    {children}
  </dialog>
}
