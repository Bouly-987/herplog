"use client"

import { useState, useEffect } from 'react'
import { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase'
import { signIn as authSignIn, signUp as authSignUp, signOut as authSignOut } from '@/lib/auth'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null)
        setLoading(false)
      }
    )

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const signIn = async (email: string, password: string) => {
    const data = await authSignIn(email, password)
    return data
  }

  const signUp = async (email: string, password: string, fullName: string) => {
    const data = await authSignUp(email, password, fullName)
    return data
  }

  const signOut = async () => {
    await authSignOut()
  }

  return { user, loading, signIn, signUp, signOut }
}
