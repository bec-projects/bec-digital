"use client"

import type React from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"

interface CustomModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  title: string
  children: React.ReactNode
  onSave: () => void
  saveButtonText?: string
  cancelButtonText?: string
}

export function CustomModal({
  isOpen,
  onOpenChange,
  title,
  children,
  onSave,
  saveButtonText = "Save",
  cancelButtonText = "Cancel",
}: CustomModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={() => onOpenChange(false)}></div>
      <div className="relative bg-white rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Custom black header */}
        <div className="bg-black text-white px-6 py-3 rounded-t-lg flex items-center justify-between">
          <Image
            src="/images/bec-icon-logo-transparent.png"
            alt="BEC Logo"
            width={32}
            height={32}
            className="object-contain"
          />
          <h2 className="text-2xl md:text-3xl font-bold flex-1 text-center">{title}</h2>
          <button
            onClick={() => onOpenChange(false)}
            className="w-8 h-8 bg-white text-black rounded-full hover:bg-gray-200 cursor-pointer flex items-center justify-center flex-shrink-0"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form content */}
        <div className="overflow-y-auto p-6">{children}</div>

        {/* Footer buttons */}
        <div className="border-t px-6 py-4 flex justify-end gap-3">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="cursor-pointer">
            {cancelButtonText}
          </Button>
          <Button onClick={onSave} className="bg-black text-white hover:bg-gray-800 cursor-pointer">
            {saveButtonText}
          </Button>
        </div>
      </div>
    </div>
  )
}
