import React, { createContext, useContext, ReactNode, useEffect, useMemo } from 'react'
import type { AuthContextType } from './auth/types'
import { useAuthSessionState } from './auth/use-auth-session-state'
import { usePropertyState } from './auth/use-property-state'
import { setAuthTokenRefreshHandler } from '@/lib/api/client'

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const sessionState = useAuthSessionState()

  const { currentUser, authToken, refreshToken, isLoading, login, logout, refreshAuthSession, setAuthSession, setCurrentUser } = sessionState
  const normalizedUserRoles = [
    currentUser?.systemRole,
    ...(currentUser?.roles ?? []),
  ].filter((role): role is NonNullable<typeof role> => Boolean(role)).map(role => role.toUpperCase())
  const isClient = currentUser?.systemRole === 'CLIENT'
  const isAgent = normalizedUserRoles.includes('AGENT')
  const isInvestor = !!currentUser?.investment
  const isTenant = !!currentUser?.tenant
  const isSearching = isClient && !isInvestor && !isTenant
  const isCoordinator = currentUser?.systemRole === 'COORDINATOR'
  const isAdmin = currentUser?.systemRole === 'ADMIN'

  const propertyDomain = usePropertyState({
    authToken,
  })

  const {
    catalogProperties,
    catalogResetVersion,
    hasMoreCatalog,
    loadMoreCatalogProperties,
    retryCatalogPage,
    catalogFilters,
    catalogError,
    isCatalogLoading,
    hasLoadedCatalog,
    loadCatalogProperties,
    resetPropertyState,
  } = propertyDomain

  useEffect(() => {
    if (!currentUser) {
      resetPropertyState()
    }
  }, [currentUser, resetPropertyState])

  useEffect(() => {
    setAuthTokenRefreshHandler(refreshToken ? refreshAuthSession : null)

    return () => {
      setAuthTokenRefreshHandler(null)
    }
  }, [refreshAuthSession, refreshToken])

  const authContextValue = useMemo<AuthContextType>(() => ({
    currentUser,
    authToken,
    refreshToken,
    isLoading,
    isLoggedIn: !!currentUser,
    isInvestor,
    isSearching,
    isCoordinator,
    isTenant,
    isAgent,
    isAdmin,
    isClient,
    login,
    logout,
    refreshAuthSession,
    setCurrentUser,
    setAuthSession,
    catalogProperties,
    catalogResetVersion,
    hasMoreCatalog,
    loadMoreCatalogProperties,
    retryCatalogPage,
    catalogFilters,
    catalogError,
    isCatalogLoading,
    hasLoadedCatalog,
    loadCatalogProperties,
  }), [
    authToken,
    catalogProperties,
    catalogResetVersion,
    hasMoreCatalog,
    loadMoreCatalogProperties,
    retryCatalogPage,
    catalogFilters,
    catalogError,
    currentUser,
    hasLoadedCatalog,
    isAdmin,
    isAgent,
    isCatalogLoading,
    isClient,
    isCoordinator,
    isInvestor,
    isLoading,
    isSearching,
    isTenant,
    loadCatalogProperties,
    login,
    logout,
    refreshAuthSession,
    refreshToken,
    setAuthSession,
    setCurrentUser,
  ])

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
