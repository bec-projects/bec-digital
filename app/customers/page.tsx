"use client"

import type React from "react"
import { useRouter } from "next/navigation"
import { AppLayout } from "@/components/app-layout"
import { CustomModal } from "@/components/custom-modal"
import { useState, useRef, useEffect } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useUserData } from "@/hooks/use-user-data"
import { useAuth } from "@/lib/auth-context"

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


type SortField = keyof Customer
type SortDirection = "asc" | "desc"

export default function CustomersPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuth()
  const { customers: userCustomers, isLoading, userRole, userName } = useUserData()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [sortField, setSortField] = useState<SortField>("customer_id")
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc")
  const [columnWidths, setColumnWidths] = useState({
    customer_id: 120,
    customer_name: 180,
    phone: 140,
    mobile: 140,
    email: 220,
    address: 300,
    cross_street: 150,
    gate_code: 120,
    call_date: 130,
    actions: 180,
  })
  const [resizingColumn, setResizingColumn] = useState<string | null>(null)
  const startXRef = useRef(0)
  const startWidthRef = useRef(0)
  const [addressSuggestions, setAddressSuggestions] = useState<any[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1)
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(false)
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null)
  const [openAccordionItems, setOpenAccordionItems] = useState<string[]>(["contact"])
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
    country: "",
    cross_street: "",
    gate_code: "",
    call_date: "",
  })

  const [searchQuery, setSearchQuery] = useState("")

  // Load customers data when user data is available
  useEffect(() => {
    if (userCustomers && userCustomers.length > 0) {
      // Convert the data service customers to the format expected by this component
      const formattedCustomers: Customer[] = userCustomers.map((customer: any) => ({
        customer_id: customer.customer_id || customer.id || `C${String(customers.length + 1).padStart(3, "0")}`,
        customer_name: customer.customer_name || customer.name || "",
        phone: customer.phone || "",
        mobile: customer.mobile || "",
        email: customer.email || "",
        address_line1: customer.address?.line1 || customer.address_line1 || "",
        address_line2: customer.address?.line2 || customer.address_line2 || "",
        city: customer.address?.city || customer.city || "",
        state: customer.address?.state || customer.state || "",
        zip_code: customer.address?.zipCode || customer.zip_code || "",
        country: customer.address?.country || customer.country || "",
        cross_street: customer.address?.crossStreet || customer.cross_street || "",
        gate_code: customer.address?.gateCode || customer.gate_code || "",
        call_date: customer.callDate || customer.call_date || new Date().toISOString().split("T")[0],
      }))
      setCustomers(formattedCustomers)
    }
  }, [userCustomers])

  // Handle resize events
  useEffect(() => {
    if (resizingColumn) {
      document.addEventListener("mousemove", handleResizeMove)
      document.addEventListener("mouseup", handleResizeEnd)
      return () => {
        document.removeEventListener("mousemove", handleResizeMove)
        document.removeEventListener("mouseup", handleResizeEnd)
      }
    }
  }, [resizingColumn])

  // Show loading state
  if (isLoading) {
    return (
      <AppLayout>
        <div className="container mx-auto px-4 py-2">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
              <p className="text-lg text-gray-600">Loading customers...</p>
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
        <div className="container mx-auto px-4 py-2">
          <div className="text-center py-8">
            <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
            <p className="text-gray-600">Please log in to view customers.</p>
          </div>
        </div>
      </AppLayout>
    )
  }

  const sortedCustomers = [...customers].sort((a, b) => {
    const aValue = a[sortField]
    const bValue = b[sortField]
    const modifier = sortDirection === "asc" ? 1 : -1
    return aValue > bValue ? modifier : -modifier
  })

  const filteredCustomers = sortedCustomers.filter((customer) => {
    const searchLower = searchQuery.toLowerCase()
    return (
      (customer.customer_id || "").toLowerCase().includes(searchLower) ||
      (customer.customer_name || "").toLowerCase().includes(searchLower) ||
      (customer.phone || "").toLowerCase().includes(searchLower) ||
      (customer.mobile || "").toLowerCase().includes(searchLower) ||
      (customer.email || "").toLowerCase().includes(searchLower) ||
      (customer.address_line1 || "").toLowerCase().includes(searchLower) ||
      (customer.city || "").toLowerCase().includes(searchLower) ||
      (customer.state || "").toLowerCase().includes(searchLower) ||
      (customer.cross_street || "").toLowerCase().includes(searchLower)
    )
  })

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }

  const handleAddCustomer = () => {
    const currentDateTime = new Date().toISOString().split("T")[0] // Format: YYYY-MM-DD
    setFormData({
      customer_id: `C${String(customers.length + 1).padStart(3, "0")}`,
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
      call_date: currentDateTime, // Automatically set to current date
    })
    setOpenAccordionItems(["contact"])
    setIsDialogOpen(true)
    setAddressSuggestions([])
    setShowSuggestions(false)
  }

  const handleEditCustomer = (customer: Customer) => {
    router.push(`/customers/${customer.customer_id}/edit`)
  }

  const handleDeleteCustomer = (customerId: string) => {
    if (confirm("Are you sure you want to delete this customer?")) {
      setCustomers(customers.filter((c) => c.customer_id !== customerId))
    }
  }

  const handleSaveCustomer = () => {
    setCustomers([...customers, formData])
    setIsDialogOpen(false)
  }

  const handleResizeStart = (e: React.MouseEvent, column: string) => {
    e.preventDefault()
    setResizingColumn(column)
    startXRef.current = e.clientX
    startWidthRef.current = columnWidths[column as keyof typeof columnWidths]
  }

  const handleResizeMove = (e: MouseEvent) => {
    if (!resizingColumn) return
    const diff = e.clientX - startXRef.current
    const newWidth = Math.max(80, startWidthRef.current + diff)
    setColumnWidths((prev) => ({
      ...prev,
      [resizingColumn]: newWidth,
    }))
  }

  const handleResizeEnd = () => {
    setResizingColumn(null)
  }

  const formatAddress = (customer: Customer) => {
    const parts = [
      customer.address_line1,
      customer.address_line2,
      customer.city,
      customer.state,
      customer.zip_code,
    ].filter(Boolean)
    return parts.join(", ")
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
      <div className="container mx-auto px-4 py-2">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-2 text-red-600">Customer Management</h1>
            <p className="text-base md:text-lg text-muted-foreground">
              {userRole === 'sales' 
                ? `Your assigned customers (${userName})` 
                : userRole === 'admin' 
                ? 'All customers - Admin view' 
                : 'Customer database'
              }
            </p>
          </div>
          <button
            onClick={handleAddCustomer}
            className="hidden md:flex w-10 h-10 bg-black text-white rounded-full hover:bg-gray-800 cursor-pointer items-center justify-center flex-shrink-0"
            aria-label="Add customer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>

        <div className="mb-4">
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search customers..."
              className="w-full pl-10 pr-10 py-2 border-2 border-black rounded-md"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        <div className="hidden md:block rounded-lg border bg-card overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead
                  className="cursor-pointer hover:bg-muted/50 relative"
                  style={{ width: columnWidths.customer_id }}
                  onClick={() => handleSort("customer_id")}
                >
                  <div className="flex items-center gap-2">
                    Customer ID
                    <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                  <div
                    className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                    onMouseDown={(e) => handleResizeStart(e, "customer_id")}
                  >
                    <div className="w-1 h-full group-hover:bg-blue-500"></div>
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer hover:bg-muted/50 relative"
                  style={{ width: columnWidths.customer_name }}
                  onClick={() => handleSort("customer_name")}
                >
                  <div className="flex items-center gap-2">
                    Customer Name
                    <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                  <div
                    className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                    onMouseDown={(e) => handleResizeStart(e, "customer_name")}
                  >
                    <div className="w-1 h-full group-hover:bg-blue-500"></div>
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer hover:bg-muted/50 relative"
                  style={{ width: columnWidths.phone }}
                  onClick={() => handleSort("phone")}
                >
                  <div className="flex items-center gap-2">
                    Phone
                    <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                  <div
                    className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                    onMouseDown={(e) => handleResizeStart(e, "phone")}
                  >
                    <div className="w-1 h-full group-hover:bg-blue-500"></div>
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer hover:bg-muted/50 relative"
                  style={{ width: columnWidths.mobile }}
                  onClick={() => handleSort("mobile")}
                >
                  <div className="flex items-center gap-2">
                    Mobile
                    <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                  <div
                    className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                    onMouseDown={(e) => handleResizeStart(e, "mobile")}
                  >
                    <div className="w-1 h-full group-hover:bg-blue-500"></div>
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer hover:bg-muted/50 relative"
                  style={{ width: columnWidths.email }}
                  onClick={() => handleSort("email")}
                >
                  <div className="flex items-center gap-2">
                    Email
                    <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                  <div
                    className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                    onMouseDown={(e) => handleResizeStart(e, "email")}
                  >
                    <div className="w-1 h-full group-hover:bg-blue-500"></div>
                  </div>
                </TableHead>
                <TableHead className="relative" style={{ width: columnWidths.address }}>
                  <div className="flex items-center gap-2">Address</div>
                  <div
                    className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                    onMouseDown={(e) => handleResizeStart(e, "address")}
                  >
                    <div className="w-1 h-full group-hover:bg-blue-500"></div>
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer hover:bg-muted/50 relative"
                  style={{ width: columnWidths.cross_street }}
                  onClick={() => handleSort("cross_street")}
                >
                  <div className="flex items-center gap-2">
                    Cross Street
                    <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                  <div
                    className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                    onMouseDown={(e) => handleResizeStart(e, "cross_street")}
                  >
                    <div className="w-1 h-full group-hover:bg-blue-500"></div>
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer hover:bg-muted/50 relative"
                  style={{ width: columnWidths.gate_code }}
                  onClick={() => handleSort("gate_code")}
                >
                  <div className="flex items-center gap-2">
                    Gate Code
                    <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                  <div
                    className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                    onMouseDown={(e) => handleResizeStart(e, "gate_code")}
                  >
                    <div className="w-1 h-full group-hover:bg-blue-500"></div>
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer hover:bg-muted/50 relative"
                  style={{ width: columnWidths.call_date }}
                  onClick={() => handleSort("call_date")}
                >
                  <div className="flex items-center gap-2">
                    Call Date
                    <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                  <div
                    className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                    onMouseDown={(e) => handleResizeStart(e, "call_date")}
                  >
                    <div className="w-1 h-full group-hover:bg-blue-500"></div>
                  </div>
                </TableHead>
                <TableHead
                  className="sticky right-0 bg-white z-10 shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.1)]"
                  style={{ width: columnWidths.actions }}
                >
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCustomers.length === 0 ? (
                <TableRow key="no-customers">
                  <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                    No customers found matching your search.
                  </TableCell>
                </TableRow>
              ) : (
                filteredCustomers.map((customer, index) => (
                  <TableRow 
                    key={customer.customer_id || `customer-${index}`}
                    className="cursor-pointer"
                    onClick={() => handleEditCustomer(customer)}
                  >
                    <TableCell style={{ width: columnWidths.customer_id }}>{customer.customer_id}</TableCell>
                    <TableCell style={{ width: columnWidths.customer_name }}>{customer.customer_name}</TableCell>
                    <TableCell style={{ width: columnWidths.phone }}>{customer.phone}</TableCell>
                    <TableCell style={{ width: columnWidths.mobile }}>{customer.mobile}</TableCell>
                    <TableCell style={{ width: columnWidths.email }}>{customer.email}</TableCell>
                    <TableCell style={{ width: columnWidths.address }}>{formatAddress(customer)}</TableCell>
                    <TableCell style={{ width: columnWidths.cross_street }}>{customer.cross_street}</TableCell>
                    <TableCell style={{ width: columnWidths.gate_code }}>{customer.gate_code}</TableCell>
                    <TableCell style={{ width: columnWidths.call_date }}>{customer.call_date}</TableCell>
                    <TableCell
                      className="sticky right-0 bg-white z-10 shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.1)]"
                      style={{ width: columnWidths.actions }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button className="p-2 hover:bg-muted rounded-md cursor-pointer" aria-label="Actions">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                              <circle cx="12" cy="5" r="2" />
                              <circle cx="12" cy="12" r="2" />
                              <circle cx="12" cy="19" r="2" />
                            </svg>
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem 
                            className="cursor-pointer"
                            onClick={() => router.push(`/customers/${customer.customer_id}/edit`)}
                          >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                              />
                            </svg>
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDeleteCustomer(customer.customer_id)}
                            className="cursor-pointer text-red-600"
                          >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <div className="md:hidden space-y-4">
          {filteredCustomers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No customers found matching your search.</div>
          ) : (
            filteredCustomers.map((customer, index) => (
              <div key={customer.customer_id || `customer-${index}`} className="bg-card rounded-lg border p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-lg">{customer.customer_name}</h3>
                    <p className="text-sm text-muted-foreground">{customer.customer_id}</p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="p-2 hover:bg-muted rounded-md cursor-pointer" aria-label="Actions">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                          <circle cx="12" cy="5" r="2" />
                          <circle cx="12" cy="12" r="2" />
                          <circle cx="12" cy="19" r="2" />
                        </svg>
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem 
                        className="cursor-pointer"
                        onClick={() => router.push(`/customers/${customer.customer_id}/edit`)}
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleDeleteCustomer(customer.customer_id)}
                        className="cursor-pointer text-red-600"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-4 h-4 text-muted-foreground"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                      />
                    </svg>
                    <span>{customer.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-4 h-4 text-muted-foreground"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
                      />
                    </svg>
                    <span>{customer.mobile}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-4 h-4 text-muted-foreground"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      />
                    </svg>
                    <span className="break-all">{customer.email}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <svg
                      className="w-4 h-4 text-muted-foreground mt-0.5"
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
                    <span>{formatAddress(customer)}</span>
                  </div>
                  {customer.cross_street && (
                    <div className="flex items-center gap-2">
                      <svg
                        className="w-4 h-4 text-muted-foreground"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
                        />
                      </svg>
                      <span>Cross: {customer.cross_street}</span>
                    </div>
                  )}
                  {customer.gate_code && (
                    <div className="flex items-center gap-2">
                      <svg
                        className="w-4 h-4 text-muted-foreground"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                        />
                      </svg>
                      <span>Gate: {customer.gate_code}</span>
                    </div>
                  )}
                  {customer.call_date && (
                    <div className="flex items-center gap-2">
                      <svg
                        className="w-4 h-4 text-muted-foreground"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                      <span>Call: {customer.call_date}</span>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <button
          onClick={handleAddCustomer}
          className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-black text-white rounded-full shadow-lg hover:bg-gray-800 cursor-pointer flex items-center justify-center z-50"
          aria-label="Add customer"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      <CustomModal
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        title="Add Customer"
        onSave={handleSaveCustomer}
        saveButtonText="Add Customer"
      >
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
                  <label className="block text-lg font-semibold mb-2">Customer Name</label>
                  <input
                    type="text"
                    value={formData.customer_name}
                    onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md"
                    placeholder="Enter customer name"
                  />
                </div>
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
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CustomModal>
    </AppLayout>
  )
}
