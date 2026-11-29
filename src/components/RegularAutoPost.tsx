import { useEffect, useRef } from 'react'
import { useApp } from '../lib/context'
import { monthKey, monthRange, today } from '../lib/dates'

/**
 * Adds regular items to the entries as soon as their month starts, so each month's
 * overview already holds them. Runs on open and after every change (a new or edited item).
 */
export function RegularAutoPost() {
  const { store, version, changed } = useApp()
  const busy = useRef(false)
  const again = useRef(false)
  useEffect(() => {
    const run = () => {
      if (busy.current) return void (again.current = true)
      busy.current = true
      again.current = false
      store
        .postRegular(monthRange(monthKey(today())).to)
        .then((n) => n > 0 && changed())
        .catch(() => {}) // A viewer who can't write simply sees what is there.
        .finally(() => {
          busy.current = false
          if (again.current) run()
        })
    }
    run()
  }, [store, version, changed])
  return null
}
