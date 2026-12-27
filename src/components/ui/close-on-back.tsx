"use client"

import { useEffect } from "react"

type CloseWatcher = { onclose: (() => void) | null; destroy: () => void }

/**
 * Makes the Android back button close the open popup instead of leaving the
 * page. Rendered inside popup content, so it only exists while one is open.
 * Browsers without CloseWatcher keep their normal back button.
 */
export function CloseOnBack() {
  useEffect(() => {
    const { CloseWatcher } = window as unknown as {
      CloseWatcher?: new () => CloseWatcher
    }
    if (!CloseWatcher) return
    const watcher = new CloseWatcher()
    // Radix closes the top popup on Escape, so this works for every kind.
    watcher.onclose = () =>
      document.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })
      )
    return () => watcher.destroy()
  }, [])
  return null
}
