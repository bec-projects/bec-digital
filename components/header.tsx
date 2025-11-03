"use client"

import Image from "next/image"
import { useState, useEffect, useRef } from "react"
import { useAuth } from "@/lib/auth-context"

export function Header() {
  const { user, logout, isAuthenticated } = useAuth()
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const [isNotificationsMenuOpen, setIsNotificationsMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const notificationsMenuRef = useRef<HTMLDivElement>(null)

  // Close menus when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false)
      }
      if (notificationsMenuRef.current && !notificationsMenuRef.current.contains(event.target as Node)) {
        setIsNotificationsMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  return (
    <>
      <header className="h-[60px] border-b border-white/20 bg-black flex items-center px-4 md:px-6">
        <div className="flex items-center gap-3">
          <Image
            src="/images/bec-mobile-logo.png"
            alt="Beyond Logo"
            width={40}
            height={40}
            className="h-[40px] w-auto lg:hidden"
          />
          <img
            src="/images/beyond-logo.png"
            alt="Beyond Energy Co. Logo"
            className="h-[50px] w-auto hidden lg:block cursor-pointer"
            style={{ maxHeight: '50px', width: 'auto' }}
          />
        </div>

        {/* Center: Title */}
        <div className="flex-1 flex justify-center">
          <h1 className="text-lg md:text-xl lg:text-3xl xl:text-4xl 2xl:text-5xl font-semibold text-white">
            Hardscape Landscape Module
          </h1>
        </div>

        {/* Right: Notifications and User menu */}
        <div className="flex items-center gap-2">
          {isAuthenticated && user ? (
            <>
              {/* Bell notification button with menu */}
              <div className="relative" ref={notificationsMenuRef}>
                <button
                  onClick={() => setIsNotificationsMenuOpen(!isNotificationsMenuOpen)}
                  className="relative flex items-center justify-center transition-colors cursor-pointer w-10 h-10"
                >
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0a3 3 0 11-6 0h6z" />
                  </svg>
                  {/* Notification badge */}
                  <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 rounded-full border-2 border-black text-white text-sm flex items-center justify-center font-bold">3</span>
                </button>

                {/* Notifications dropdown menu */}
                {isNotificationsMenuOpen && (
                  <div className="fixed right-4 top-[68px] w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                    <div className="p-3 border-b border-gray-200">
                      <p className="text-sm font-medium text-gray-900">Notifications</p>
                    </div>
                    <div className="p-1 max-h-96 overflow-y-auto">
                      {/* Sample notification items */}
                      <a
                        href="#"
                        onClick={() => setIsNotificationsMenuOpen(false)}
                        className="flex items-start gap-3 w-full text-left px-3 py-3 text-sm hover:bg-gray-100 rounded-md transition-colors border-b border-gray-100"
                      >
                        <div className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">New appointment scheduled</p>
                          <p className="text-xs text-gray-500 mt-1">Customer John Doe scheduled an appointment for tomorrow</p>
                          <p className="text-xs text-gray-400 mt-1">2 hours ago</p>
                        </div>
                      </a>
                      <a
                        href="#"
                        onClick={() => setIsNotificationsMenuOpen(false)}
                        className="flex items-start gap-3 w-full text-left px-3 py-3 text-sm hover:bg-gray-100 rounded-md transition-colors border-b border-gray-100"
                      >
                        <div className="flex-shrink-0 w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">Project completed</p>
                          <p className="text-xs text-gray-500 mt-1">Project "Backyard Renovation" has been marked as completed</p>
                          <p className="text-xs text-gray-400 mt-1">5 hours ago</p>
                        </div>
                      </a>
                      <a
                        href="#"
                        onClick={() => setIsNotificationsMenuOpen(false)}
                        className="flex items-start gap-3 w-full text-left px-3 py-3 text-sm hover:bg-gray-100 rounded-md transition-colors"
                      >
                        <div className="flex-shrink-0 w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">Payment received</p>
                          <p className="text-xs text-gray-500 mt-1">Payment of $2,500 received for Estimate #1234</p>
                          <p className="text-xs text-gray-400 mt-1">1 day ago</p>
                        </div>
                      </a>
                    </div>
                    <div className="p-3 border-t border-gray-200">
                      <a
                        href="/settings?tab=notifications"
                        onClick={() => setIsNotificationsMenuOpen(false)}
                        className="block text-center text-sm text-blue-600 hover:text-blue-800 font-medium"
                      >
                        View all notifications
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Profile button */}
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center justify-center bg-white text-black rounded-full hover:bg-gray-200 transition-colors cursor-pointer w-10 h-10"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </button>

                {/* User dropdown menu */}
                {isUserMenuOpen && (
                  <div className="fixed right-4 top-[68px] w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                    <div className="p-3 border-b border-gray-200">
                      <p className="text-sm font-medium text-gray-900">{user.name}</p>
                      <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                    </div>
                    <div className="p-1">
                      <a
                        href="/settings?tab=profile"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A7 7 0 0112 15a7 7 0 016.879 2.804M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        My Profile
                      </a>
                      {(user.role === 'admin' || user.role === 'manager') && (
                        <a
                          href="/settings?tab=company"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M5 6h14M7 14h10M9 18h6" />
                          </svg>
                          Company Settings
                        </a>
                      )}
                      {(user.role === 'admin' || user.role === 'manager') && (
                        <a
                          href="/settings?tab=team"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a4 4 0 00-5-3.87M9 20H4v-2a4 4 0 015-3.87M12 12a5 5 0 100-10 5 5 0 000 10z" />
                          </svg>
                          Team & Roles
                        </a>
                      )}
                      {user.role === 'admin' && (
                        <a
                          href="/settings?tab=integrations"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7h6v10H3zM15 7h6v10h-6zM9 12h6" />
                          </svg>
                          Integrations
                        </a>
                      )}
                      <button
                        onClick={async () => {
                          await logout()
                          setIsUserMenuOpen(false)
                          window.location.href = '/admin'
                        }}
                        className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                          />
                        </svg>
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <a
              href="/admin"
              className="w-10 h-10 bg-white text-black rounded-full hover:bg-gray-200 transition-colors flex items-center justify-center cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </a>
          )}
        </div>
      </header>
    </>
  )
}
