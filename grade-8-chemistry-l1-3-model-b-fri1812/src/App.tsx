import { useEffect, useState } from 'react'
import Student from './pages/Student'
import Teacher from './pages/Teacher'

function useHashRoute(): string {
  const [h, setH] = useState(() => window.location.hash)
  useEffect(() => {
    const f = () => setH(window.location.hash)
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  return h
}

export default function App() {
  const hash = useHashRoute()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [hash])
  return hash.startsWith('#/teacher') ? <Teacher /> : <Student />
}
