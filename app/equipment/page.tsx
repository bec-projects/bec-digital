"use client"

import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { useState } from "react"

export default function EquipmentPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  return (
    <div className="w-full min-h-screen border-2 border-black md:border-4 lg:border-[6px]">
      <Header onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />
      <div className="flex h-[calc(100vh-60px)]">
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto px-4 py-8 md:py-12 lg:py-16">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">Welcome to BEC Hardscape & Landscape</h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">Equipment</p>
            <div className="rounded-lg border bg-card p-6">
              <p className="text-muted-foreground">Your content goes here in the main area</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
