import { createContext, useContext } from 'react'

/** État du « jeu » du portfolio : fragments de cœur, rubis, notifications. */
export const QuestContext = createContext(null)

export const HEART_PIECES_TOTAL = 4

export function useQuest() {
  const context = useContext(QuestContext)
  if (!context) throw new Error('useQuest doit être utilisé dans <QuestProvider>.')
  return context
}
