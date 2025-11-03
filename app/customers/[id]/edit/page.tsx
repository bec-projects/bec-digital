"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter, useParams } from "next/navigation"
import { AppLayout } from "@/components/app-layout"
import { useUserData } from "@/hooks/use-user-data"
import { useAuth } from "@/lib/auth-context"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

type Customer = {
  customer_id: string
  customer_name: string
  phone: string
  mobile: string
  email: string
  address_line1: string
  address_line2: string
  city: string
  state: string
  zip_code: string
  country: string
  cross_street: string
  gate_code: string
  call_date: string
}

export default function EditCustomerPage() {
  const router = useRouter()
  const params = useParams()
  const customerId = params.id as string
  const { user, isAuthenticated } = useAuth()
  const { customers: userCustomers, isLoading: isDataLoading } = useUserData()
  const [formData, setFormData] = useState<Customer>({
    customer_id: "",
    customer_name: "",
    phone: "",
    mobile: "",
    email: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    zip_code: "",
    country: "United States",
    cross_street: "",
    gate_code: "",
    call_date: "",
  })
  const [isSaving, setIsSaving] = useState(false)
  const [openAccordionItems, setOpenAccordionItems] = useState<string[]>(["contact", "address"])
  const [addressSuggestions, setAddressSuggestions] = useState<any[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1)
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(false)
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null)

  // Load customer data
  useEffect(() => {
    if (userCustomers && userCustomers.length > 0 && customerId) {
      const customer = userCustomers.find((c: any) => 
        (c.customer_id || c.id) === customerId
      )
      
      if (customer) {
        const formattedCustomer: Customer = {
          customer_id: customer.customer_id || customer.id || customerId,
          customer_name: customer.customer_name || customer.name || "",
          phone: customer.phone || "",
          mobile: customer.mobile || "",
          email: customer.email || "",
          address_line1: customer.address?.line1 || customer.address_line1 || "",
          address_line2: customer.address?.line2 || customer.address_line2 || "",
          city: customer.address?.city || customer.city || "",
          state: customer.address?.state || customer.state || "",
          zip_code: customer.address?.zipCode || customer.zip_code || "",
          country: customer.address?.country || customer.country || "United States",
          cross_street: customer.address?.crossStreet || customer.cross_street || "",
          gate_code: customer.address?.gateCode || customer.gate_code || "",
          call_date: customer.callDate || customer.call_date || new Date().toISOString().split("T")[0],
        }
        setFormData(formattedCustomer)
      }
    }
  }, [userCustomers, customerId])

  // Show loading state
  if (isDataLoading) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
              <p className="text-lg text-gray-600">Loading customer data...</p>
            </div>
          </div>
        </div>
      </AppLayout>
    )
  }

  // Show access denied if not authenticated
  if (!isAuthenticated) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-8">
            <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
            <p className="text-gray-600">Please log in to edit customers.</p>
          </div>
        </div>
      </AppLayout>
    )
  }

  const handleSave = async () => {
    setIsSaving(true)
    
    // TODO: Add API call to save customer data
    // For now, just simulate a save
    setTimeout(() => {
      setIsSaving(false)
      router.push('/customers')
    }, 1000)
  }

  const handleCancel = () => {
    router.push('/customers')
  }

  const handleAddressChange = (value: string) => {
    setFormData({ ...formData, address_line1: value })
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }
    if (value.length > 2) {
      setIsLoadingAddresses(true)
      debounceTimerRef.current = setTimeout(async () => {
        try {
          const nevadaBounds = { west: -120.0, south: 35.0, east: -114.0, north: 42.0 }
          const searchQuery = `${value}, Nevada`
          const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&addressdetails=1&limit=5&countrycodes=us&viewbox=${nevadaBounds.west},${nevadaBounds.north},${nevadaBounds.east},${nevadaBounds.south}&bounded=1`,
            { headers: { "User-Agent": "BEC-Hardscape-Landscape-App" } },
          )
          if (response.ok) {
            const data = await response.json()
            const nevadaAddresses = data.filter(
              (item: any) => item.address?.state === "Nevada" || item.display_name.includes("Nevada"),
            )
            setAddressSuggestions(nevadaAddresses)
            setShowSuggestions(nevadaAddresses.length > 0)
            setSelectedSuggestionIndex(-1)
          }
        } catch (error) {
          console.error("Error fetching address suggestions:", error)
          setShowSuggestions(false)
        } finally {
          setIsLoadingAddresses(false)
        }
      }, 500)
    } else {
      setShowSuggestions(false)
      setAddressSuggestions([])
      setIsLoadingAddresses(false)
    }
  }

  const handleSelectAddress = (suggestion: any) => {
    const address = suggestion.address || {}
    const streetNumber = address.house_number || ""
    const street = address.road || ""
    const city = address.city || address.town || address.village || ""
    const state = address.state || ""
    const zipCode = address.postcode || ""
    const country = address.country || "United States"
    setFormData({
      ...formData,
      address_line1: `${streetNumber} ${street}`.trim() || suggestion.display_name.split(",")[0],
      city: city,
      state: state,
      zip_code: zipCode,
      country: country,
    })
    setShowSuggestions(false)
    setAddressSuggestions([])
  }

  const handleAddressKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || addressSuggestions.length === 0) return
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setSelectedSuggestionIndex((prev) => (prev < addressSuggestions.length - 1 ? prev + 1 : prev))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setSelectedSuggestionIndex((prev) => (prev > 0 ? prev - 1 : -1))
    } else if (e.key === "Enter" && selectedSuggestionIndex >= 0) {
      e.preventDefault()
      handleSelectAddress(addressSuggestions[selectedSuggestionIndex])
    } else if (e.key === "Escape") {
      setShowSuggestions(false)
    }
  }

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-4 md:py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={handleCancel}
            className="flex items-center gap-2 text-gray-600 hover:text-black mb-4 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="font-medium">Back to Customers</span>
          </button>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex-1">
              <div className="flex flex-col md:block">
                <h1 className="text-2xl md:text-3xl font-bold text-red-600 mb-0 md:mb-2 inline">
                  {formData.customer_name || formData.customer_id ? `${formData.customer_name || 'Customer'} (${formData.customer_id})` : 'Edit Customer'}
                </h1>
              </div>
            </div>
            <div className="flex gap-3 flex-shrink-0">
              <button
                onClick={handleCancel}
                className="px-6 py-2 border-2 border-black rounded-md hover:bg-gray-100 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="px-6 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </span>
                ) : (
                  'Save Changes'
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Form */}
        <div>
          {/* Mobile: Accordion */}
          <div className="md:hidden">
          <Accordion
            type="multiple"
            value={openAccordionItems}
            onValueChange={setOpenAccordionItems}
            className="space-y-4"
          >
            {/* Contact Information Section */}
            <AccordionItem value="contact" className="border-2 border-black rounded-lg">
              <AccordionTrigger className="text-lg font-semibold hover:no-underline [&>svg]:hidden cursor-pointer px-4">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                    <span>Contact Information</span>
                  </div>
                  <div
                    className={`w-6 h-6 bg-black rounded-full flex items-center justify-center transition-transform duration-200 ${openAccordionItems.includes("contact") ? "rotate-45" : ""}`}
                  >
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pt-4">
                <div className="space-y-4">
                  <div>
                    <label className="block text-lg font-semibold mb-2">Customer ID</label>
                    <input
                      type="text"
                      value={formData.customer_id}
                      disabled
                      className="w-full px-3 py-3 border-2 border-black rounded-md bg-gray-100 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-lg font-semibold mb-2">Customer Name</label>
                    <input
                      type="text"
                      value={formData.customer_name}
                      onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                      className="w-full px-3 py-3 border-2 border-black rounded-md"
                      placeholder="Enter customer name"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-lg font-semibold mb-2">Phone</label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-3 py-3 border-2 border-black rounded-md"
                        placeholder="(555) 123-4567"
                      />
                    </div>
                    <div>
                      <label className="block text-lg font-semibold mb-2">Mobile</label>
                      <input
                        type="tel"
                        value={formData.mobile}
                        onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                        className="w-full px-3 py-3 border-2 border-black rounded-md"
                        placeholder="(555) 987-6543"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-lg font-semibold mb-2">Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-3 border-2 border-black rounded-md"
                      placeholder="customer@email.com"
                    />
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Address Section */}
            <AccordionItem value="address" className="border-2 border-black rounded-lg">
              <AccordionTrigger className="text-lg font-semibold hover:no-underline [&>svg]:hidden cursor-pointer px-4">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    <span>Address</span>
                  </div>
                  <div
                    className={`w-6 h-6 bg-black rounded-full flex items-center justify-center transition-transform duration-200 ${openAccordionItems.includes("address") ? "rotate-45" : ""}`}
                  >
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pt-4">
                <div className="space-y-4">
                  <div className="relative">
                    <label className="block text-lg font-semibold mb-2">Address Line 1</label>
                    <input
                      type="text"
                      value={formData.address_line1}
                      onChange={(e) => handleAddressChange(e.target.value)}
                      onKeyDown={handleAddressKeyDown}
                      className="w-full px-3 py-3 border-2 border-black rounded-md"
                      placeholder="Street address, P.O. box"
                    />
                    {isLoadingAddresses && (
                      <div className="absolute right-3 top-11 text-sm text-muted-foreground">Loading...</div>
                    )}
                    {showSuggestions && addressSuggestions.length > 0 && (
                      <div className="absolute z-10 w-full mt-1 bg-white border-2 border-black rounded-md shadow-lg max-h-60 overflow-y-auto">
                        {addressSuggestions.map((suggestion, index) => (
                          <div
                            key={index}
                            className={`px-3 py-2 cursor-pointer hover:bg-gray-100 flex items-start gap-2 ${index === selectedSuggestionIndex ? "bg-gray-100" : ""}`}
                            onClick={() => handleSelectAddress(suggestion)}
                          >
                            <svg
                              className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                            </svg>
                            <span className="text-sm">{suggestion.display_name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">Suggestions restricted to Nevada addresses only</p>
                  </div>
                  <div>
                    <label className="block text-lg font-semibold mb-2">Address Line 2 (Optional)</label>
                    <input
                      type="text"
                      value={formData.address_line2}
                      onChange={(e) => setFormData({ ...formData, address_line2: e.target.value })}
                      className="w-full px-3 py-3 border-2 border-black rounded-md"
                      placeholder="Apartment, suite, unit, building, floor, etc."
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-lg font-semibold mb-2">City</label>
                      <input
                        type="text"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        className="w-full px-3 py-3 border-2 border-black rounded-md"
                        placeholder="City"
                      />
                    </div>
                    <div>
                      <label className="block text-lg font-semibold mb-2">State/Province</label>
                      <input
                        type="text"
                        value={formData.state}
                        onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                        className="w-full px-3 py-3 border-2 border-black rounded-md"
                        placeholder="State"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-lg font-semibold mb-2">ZIP/Postal Code</label>
                      <input
                        type="text"
                        value={formData.zip_code}
                        onChange={(e) => setFormData({ ...formData, zip_code: e.target.value })}
                        className="w-full px-3 py-3 border-2 border-black rounded-md"
                        placeholder="ZIP Code"
                      />
                    </div>
                    <div>
                      <label className="block text-lg font-semibold mb-2">Country</label>
                      <input
                        type="text"
                        value={formData.country}
                        onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                        className="w-full px-3 py-3 border-2 border-black rounded-md"
                        placeholder="Country"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-lg font-semibold mb-2">Cross Street</label>
                      <input
                        type="text"
                        value={formData.cross_street}
                        onChange={(e) => setFormData({ ...formData, cross_street: e.target.value })}
                        className="w-full px-3 py-3 border-2 border-black rounded-md"
                        placeholder="Nearest cross street"
                      />
                    </div>
                    <div>
                      <label className="block text-lg font-semibold mb-2">Gate Code (Optional)</label>
                      <input
                        type="text"
                        value={formData.gate_code}
                        onChange={(e) => setFormData({ ...formData, gate_code: e.target.value })}
                        className="w-full px-3 py-3 border-2 border-black rounded-md"
                        placeholder="Gate access code"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-lg font-semibold mb-2">Call Date</label>
                    <input
                      type="date"
                      value={formData.call_date}
                      onChange={(e) => setFormData({ ...formData, call_date: e.target.value })}
                      className="w-full px-3 py-3 border-2 border-black rounded-md"
                    />
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
          </div>

          {/* Desktop: Single section with wrapped fields */}
          <div className="hidden md:block">
            <div className="border-2 border-black rounded-lg p-6">
              {/* Customer Information Section */}
              <h2 className="text-lg font-bold mb-4 text-red-600 border-b-2 border-gray-300 pb-2">Customer Information</h2>
              <div className="flex flex-wrap gap-6 mb-6">
                {/* Contact Information */}
                <div className="flex-[1_1_200px]">
                  <label className="block text-sm font-semibold mb-2">Customer ID</label>
                  <input
                    type="text"
                    value={formData.customer_id}
                    disabled
                    className="w-full px-3 py-2 border-2 border-black rounded-md bg-gray-100 cursor-not-allowed"
                  />
                </div>
                <div className="flex-[1_1_300px]">
                  <label className="block text-sm font-semibold mb-2">Customer Name</label>
                  <input
                    type="text"
                    value={formData.customer_name}
                    onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-black rounded-md"
                    placeholder="Enter customer name"
                  />
                </div>
                <div className="flex-[1_1_200px]">
                  <label className="block text-sm font-semibold mb-2">Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-black rounded-md"
                    placeholder="(555) 123-4567"
                  />
                </div>
                <div className="flex-[1_1_200px]">
                  <label className="block text-sm font-semibold mb-2">Mobile</label>
                  <input
                    type="tel"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-black rounded-md"
                    placeholder="(555) 987-6543"
                  />
                </div>
                <div className="flex-[1_1_300px]">
                  <label className="block text-sm font-semibold mb-2">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-black rounded-md"
                    placeholder="customer@email.com"
                  />
                </div>
              </div>

              {/* Address Section */}
              <h2 className="text-lg font-bold mb-4 text-red-600 border-b-2 border-gray-300 pb-2">Address</h2>
              <div className="flex flex-wrap gap-6">
                {/* Address Information */}
                <div className="flex-[1_1_400px] relative">
                  <label className="block text-sm font-semibold mb-2">Address Line 1</label>
                  <input
                    type="text"
                    value={formData.address_line1}
                    onChange={(e) => handleAddressChange(e.target.value)}
                    onKeyDown={handleAddressKeyDown}
                    className="w-full px-3 py-2 border-2 border-black rounded-md"
                    placeholder="Street address, P.O. box"
                  />
                  {isLoadingAddresses && (
                    <div className="absolute right-3 top-9 text-sm text-muted-foreground">Loading...</div>
                  )}
                  {showSuggestions && addressSuggestions.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white border-2 border-black rounded-md shadow-lg max-h-60 overflow-y-auto">
                      {addressSuggestions.map((suggestion, index) => (
                        <div
                          key={index}
                          className={`px-3 py-2 cursor-pointer hover:bg-gray-100 flex items-start gap-2 ${index === selectedSuggestionIndex ? "bg-gray-100" : ""}`}
                          onClick={() => handleSelectAddress(suggestion)}
                        >
                          <svg
                            className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                          </svg>
                          <span className="text-sm">{suggestion.display_name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">Suggestions restricted to Nevada addresses only</p>
                </div>
                <div className="flex-[1_1_300px]">
                  <label className="block text-sm font-semibold mb-2">Address Line 2 (Optional)</label>
                  <input
                    type="text"
                    value={formData.address_line2}
                    onChange={(e) => setFormData({ ...formData, address_line2: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-black rounded-md"
                    placeholder="Apartment, suite, unit, building, floor, etc."
                  />
                </div>
                <div className="flex-[1_1_200px]">
                  <label className="block text-sm font-semibold mb-2">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-black rounded-md"
                    placeholder="City"
                  />
                </div>
                <div className="flex-[1_1_200px]">
                  <label className="block text-sm font-semibold mb-2">State/Province</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-black rounded-md"
                    placeholder="State"
                  />
                </div>
                <div className="flex-[1_1_200px]">
                  <label className="block text-sm font-semibold mb-2">ZIP/Postal Code</label>
                  <input
                    type="text"
                    value={formData.zip_code}
                    onChange={(e) => setFormData({ ...formData, zip_code: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-black rounded-md"
                    placeholder="ZIP Code"
                  />
                </div>
                <div className="flex-[1_1_250px]">
                  <label className="block text-sm font-semibold mb-2">Country</label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-black rounded-md"
                    placeholder="Country"
                  />
                </div>
                <div className="flex-[1_1_200px]">
                  <label className="block text-sm font-semibold mb-2">Cross Street</label>
                  <input
                    type="text"
                    value={formData.cross_street}
                    onChange={(e) => setFormData({ ...formData, cross_street: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-black rounded-md"
                    placeholder="Nearest cross street"
                  />
                </div>
                <div className="flex-[1_1_200px]">
                  <label className="block text-sm font-semibold mb-2">Gate Code (Optional)</label>
                  <input
                    type="text"
                    value={formData.gate_code}
                    onChange={(e) => setFormData({ ...formData, gate_code: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-black rounded-md"
                    placeholder="Gate access code"
                  />
                </div>
                <div className="flex-[1_1_200px]">
                  <label className="block text-sm font-semibold mb-2">Call Date</label>
                  <input
                    type="date"
                    value={formData.call_date}
                    onChange={(e) => setFormData({ ...formData, call_date: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-black rounded-md"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}

