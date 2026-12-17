import { useEffect } from 'react'

const SITE_NAME = 'alex tiron'

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE_NAME}` : SITE_NAME
  }, [title])
}
