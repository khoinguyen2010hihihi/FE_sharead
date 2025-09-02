import React, { useState, useEffect } from 'react'
import { getMe } from '../services/api/user.api.js'
import { AuthContext } from './AuthContext.jsx'

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchUser = async () => {
    try {
      const user = await getMe()
      setCurrentUser(user)
    } catch (err) {
      console.error(err)
      setCurrentUser(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUser()
  }, [])

  useEffect(() => {
    let mounted = true
    const onLogin = async () => {
      try {
        if (!mounted) return
        setLoading(true)
        const user = await getMe()
        if (mounted) setCurrentUser(user)
      } catch (err) {
        console.error('refresh user after login failed', err)
        if (mounted) setCurrentUser(null)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('justLoggedIn', onLogin)
    }

    return () => {
      mounted = false
      if (typeof window !== 'undefined') {
        window.removeEventListener('justLoggedIn', onLogin)
      }
    }
  }, [])

  return (
    <AuthContext.Provider value={{ currentUser, setCurrentUser, loading }}>
      {children}
    </AuthContext.Provider>
  )
}