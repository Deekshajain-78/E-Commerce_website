import { useEffect, useRef, useState } from 'react'

export function useAsync(loader, key = '') {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const loaderRef = useRef(loader)

  useEffect(() => {
    loaderRef.current = loader
  }, [loader])

  useEffect(() => {
    let active = true
    const resetTimer = setTimeout(() => {
      if (active) {
        setLoading(true)
        setError(null)
      }
    }, 0)

    Promise.resolve().then(() => loaderRef.current())
      .then((result) => {
        if (active) {
          setData(result)
          setError(null)
        }
      })
      .catch((reason) => {
        if (active) {
          const message = reason?.response?.data?.message
            || reason?.message
            || 'Unable to load data'
          setError(message)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      clearTimeout(resetTimer)
    }
  }, [key])

  return { data, loading, error }
}
