import { createContext, useCallback, useContext, useState } from 'react'

// Глобальное окно записи: open({ mode: 'mk' | 'course', mk: id, course: 'Программирование' })
const SignupContext = createContext(null)

export function SignupProvider({ children }) {
  const [state, setState] = useState({ isOpen: false, mode: 'mk', mk: null, course: null })
  const open = useCallback((opts = {}) => setState({ isOpen: true, mode: opts.mode || 'mk', mk: opts.mk ?? null, course: opts.course ?? null }), [])
  const close = useCallback(() => setState((s) => ({ ...s, isOpen: false })), [])
  return <SignupContext.Provider value={{ ...state, open, close }}>{children}</SignupContext.Provider>
}

export const useSignup = () => useContext(SignupContext)
