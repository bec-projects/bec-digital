"use client"

import type React from "react"
import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { MobileMenu } from "@/components/mobile-menu"
import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import Image from "next/image"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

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

const availableCustomers: Customer[] = [
  {
    customer_id: "C001",
    customer_name: "John Smith",
    phone: "(555) 123-4567",
    mobile: "(555) 987-6543",
    email: "john.smith@email.com",
    address_line1: "123 Main Street",
    address_line2: "Apt 4B",
    city: "Las Vegas",
    state: "Nevada",
    zip_code: "89101",
    country: "United States",
    cross_street: "Oak Avenue",
    gate_code: "#1234",
    call_date: "2025-01-15",
  },
  {
    customer_id: "C002",
    customer_name: "Sarah Johnson",
    phone: "(555) 234-5678",
    mobile: "(555) 876-5432",
    email: "sarah.j@email.com",
    address_line1: "456 Oak Avenue",
    address_line2: "",
    city: "Reno",
    state: "Nevada",
    zip_code: "89501",
    country: "United States",
    cross_street: "Pine Street",
    gate_code: "",
    call_date: "2025-01-20",
  },
  {
    customer_id: "C003",
    customer_name: "Michael Brown",
    phone: "(555) 345-6789",
    mobile: "(555) 765-4321",
    email: "m.brown@email.com",
    address_line1: "789 Pine Road",
    address_line2: "Suite 200",
    city: "Henderson",
    state: "Nevada",
    zip_code: "89002",
    country: "United States",
    cross_street: "Elm Boulevard",
    gate_code: "#5678",
    call_date: "2025-01-18",
  },
  {
    customer_id: "C004",
    customer_name: "Emily Davis",
    phone: "(555) 456-7890",
    mobile: "(555) 654-3210",
    email: "emily.davis@email.com",
    address_line1: "321 Elm Street",
    address_line2: "",
    city: "Sparks",
    state: "Nevada",
    zip_code: "89431",
    country: "United States",
    cross_street: "Maple Drive",
    gate_code: "",
    call_date: "2025-01-22",
  },
  {
    customer_id: "C005",
    customer_name: "David Wilson",
    phone: "(555) 567-8901",
    mobile: "(555) 543-2109",
    email: "d.wilson@email.com",
    address_line1: "654 Maple Drive",
    address_line2: "Unit 12",
    city: "Carson City",
    state: "Nevada",
    zip_code: "89701",
    country: "United States",
    cross_street: "Cedar Lane",
    gate_code: "#9012",
    call_date: "2025-01-25",
  },
]

type Estimate = {
  estimate_id: string
  customer_name: string
  job_site: string
  estimate_date: string
  amount: string
  status: "Sold" | "Follow Up" | "Dead"
  dead_note: string
  sales_person: string // Added sales_person field
}

const initialEstimates: Estimate[] = [
  {
    estimate_id: "E001",
    customer_name: "John Smith",
    job_site: "123 Main Street, Las Vegas, NV",
    estimate_date: "2025-01-15",
    amount: "$15,500.00",
    status: "Sold",
    dead_note: "",
    sales_person: "Mike Johnson", // Added sales_person
  },
  {
    estimate_id: "E002",
    customer_name: "Sarah Johnson",
    job_site: "456 Oak Avenue, Reno, NV",
    estimate_date: "2025-01-18",
    amount: "$8,750.00",
    status: "Follow Up",
    dead_note: "",
    sales_person: "Lisa Chen", // Added sales_person
  },
  {
    estimate_id: "E003",
    customer_name: "Michael Brown",
    job_site: "789 Pine Road, Henderson, NV",
    estimate_date: "2025-01-20",
    amount: "$22,300.00",
    status: "Dead",
    dead_note: "Customer went with another contractor",
    sales_person: "Mike Johnson", // Added sales_person
  },
  {
    estimate_id: "E004",
    customer_name: "Emily Davis",
    job_site: "321 Elm Street, Sparks, NV",
    estimate_date: "2025-01-22",
    amount: "$12,000.00",
    status: "Follow Up",
    dead_note: "",
    sales_person: "Tom Rodriguez", // Added sales_person
  },
  {
    estimate_id: "E005",
    customer_name: "David Wilson",
    job_site: "654 Maple Drive, Carson City, NV",
    estimate_date: "2025-01-25",
    amount: "$18,900.00",
    status: "Sold",
    dead_note: "",
    sales_person: "Lisa Chen", // Added sales_person
  },
]

type SortField = keyof Estimate
type SortDirection = "asc" | "desc"

export default function EstimatesPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [estimates, setEstimates] = useState<Estimate[]>(initialEstimates)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingEstimate, setEditingEstimate] = useState<Estimate | null>(null)
  const [sortField, setSortField] = useState<SortField>("estimate_id")
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc")
  const [columnWidths, setColumnWidths] = useState({
    estimate_id: 120,
    customer_name: 180,
    job_site: 300,
    estimate_date: 140,
    amount: 140,
    status: 130,
    sales_person: 160, // Added sales_person width
    actions: 180,
  })
  const [resizingColumn, setResizingColumn] = useState<string | null>(null)
  const startXRef = useRef(0)
  const startWidthRef = useRef(0)
  const [openAccordionItems, setOpenAccordionItems] = useState<string[]>(["estimate-info"])
  const [formData, setFormData] = useState<Estimate>({
    estimate_id: "",
    customer_name: "",
    job_site: "",
    estimate_date: "",
    amount: "",
    status: "Follow Up",
    dead_note: "",
    sales_person: "", // Added sales_person to formData
  })
  const [searchQuery, setSearchQuery] = useState("")

  const sortedEstimates = [...estimates].sort((a, b) => {
    const aValue = a[sortField]
    const bValue = b[sortField]
    const modifier = sortDirection === "asc" ? 1 : -1
    return aValue > bValue ? modifier : -modifier
  })

  const filteredEstimates = sortedEstimates.filter((estimate) => {
    const searchLower = searchQuery.toLowerCase()
    return (
      estimate.estimate_id.toLowerCase().includes(searchLower) ||
      estimate.customer_name.toLowerCase().includes(searchLower) ||
      estimate.job_site.toLowerCase().includes(searchLower) ||
      estimate.status.toLowerCase().includes(searchLower) ||
      estimate.sales_person.toLowerCase().includes(searchLower) ||
      estimate.amount.toLowerCase().includes(searchLower)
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

  const handleAddEstimate = () => {
    setEditingEstimate(null)
    const currentDate = new Date().toISOString().split("T")[0]
    setFormData({
      estimate_id: `E${String(estimates.length + 1).padStart(3, "0")}`,
      customer_name: "",
      job_site: "",
      estimate_date: currentDate,
      amount: "",
      status: "Follow Up",
      dead_note: "",
      sales_person: "", // Reset sales_person
    })
    setOpenAccordionItems(["estimate-info"])
    setIsDialogOpen(true)
  }

  const handleEditEstimate = (estimate: Estimate) => {
    setEditingEstimate(estimate)
    setFormData(estimate)
    setOpenAccordionItems(["estimate-info"])
    setIsDialogOpen(true)
  }

  const handleDeleteEstimate = (estimateId: string) => {
    if (confirm("Are you sure you want to delete this estimate?")) {
      setEstimates(estimates.filter((e) => e.estimate_id !== estimateId))
    }
  }

  const handleSaveEstimate = () => {
    if (editingEstimate) {
      setEstimates(estimates.map((e) => (e.estimate_id === editingEstimate.estimate_id ? formData : e)))
    } else {
      setEstimates([...estimates, formData])
    }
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Sold":
        return "bg-green-100 text-green-800 border-green-300"
      case "Follow Up":
        return "bg-yellow-100 text-yellow-800 border-yellow-300"
      case "Dead":
        return "bg-red-100 text-red-800 border-red-300"
      default:
        return "bg-gray-100 text-gray-800 border-gray-300"
    }
  }

  const formatCustomerAddress = (customer: Customer) => {
    const parts = [
      customer.address_line1,
      customer.address_line2,
      customer.city,
      customer.state,
      customer.zip_code,
    ].filter(Boolean)
    return parts.join(", ")
  }

  const handleCustomerSelect = (customerName: string) => {
    const selectedCustomer = availableCustomers.find((c) => c.customer_name === customerName)
    if (selectedCustomer) {
      setFormData({
        ...formData,
        customer_name: customerName,
        job_site: formatCustomerAddress(selectedCustomer),
      })
    } else {
      setFormData({
        ...formData,
        customer_name: customerName,
      })
    }
  }

  return (
    <div className="w-full min-h-screen border-2 border-black md:border-4 lg:border-[6px]">
      <Header />
      <MobileMenu />
      <div className="flex h-[calc(100vh-60px)]">
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          isCollapsed={isCollapsed}
          onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
        />
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto px-4 py-2">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-2 text-black">Estimate Management</h1>
                <p className="text-base md:text-lg text-muted-foreground">Manage your estimates and track status</p>
              </div>
              <button
                onClick={handleAddEstimate}
                className="hidden md:flex w-10 h-10 bg-black text-white rounded-full hover:bg-gray-800 cursor-pointer items-center justify-center flex-shrink-0"
                aria-label="Add estimate"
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
                  placeholder="Search estimates..."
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

            {/* Desktop Table View */}
            <div className="hidden md:block rounded-lg border bg-card overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50 relative"
                      style={{ width: columnWidths.estimate_id }}
                      onClick={() => handleSort("estimate_id")}
                    >
                      <div className="flex items-center gap-2">
                        Estimate ID
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "estimate_id")}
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
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                    <TableHead className="relative" style={{ width: columnWidths.job_site }}>
                      <div className="flex items-center gap-2">Job Site</div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "job_site")}
                      >
                        <div className="w-1 h-full group-hover:bg-blue-500"></div>
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50 relative"
                      style={{ width: columnWidths.estimate_date }}
                      onClick={() => handleSort("estimate_date")}
                    >
                      <div className="flex items-center gap-2">
                        Estimate Date
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "estimate_date")}
                      >
                        <div className="w-1 h-full group-hover:bg-blue-500"></div>
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50 relative"
                      style={{ width: columnWidths.amount }}
                      onClick={() => handleSort("amount")}
                    >
                      <div className="flex items-center gap-2">
                        Amount
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "amount")}
                      >
                        <div className="w-1 h-full group-hover:bg-blue-500"></div>
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50 relative"
                      style={{ width: columnWidths.status }}
                      onClick={() => handleSort("status")}
                    >
                      <div className="flex items-center gap-2">
                        Status
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "status")}
                      >
                        <div className="w-1 h-full group-hover:bg-blue-500"></div>
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50 relative"
                      style={{ width: columnWidths.sales_person }}
                      onClick={() => handleSort("sales_person")}
                    >
                      <div className="flex items-center gap-2">
                        Sales Person
                        <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "sales_person")}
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
                  {filteredEstimates.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                        No estimates found matching your search.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredEstimates.map((estimate) => (
                      <TableRow 
                        key={estimate.estimate_id}
                        className="cursor-pointer"
                        onClick={() => handleEditEstimate(estimate)}
                      >
                        <TableCell style={{ width: columnWidths.estimate_id }}>{estimate.estimate_id}</TableCell>
                        <TableCell style={{ width: columnWidths.customer_name }}>{estimate.customer_name}</TableCell>
                        <TableCell style={{ width: columnWidths.job_site }}>{estimate.job_site}</TableCell>
                        <TableCell style={{ width: columnWidths.estimate_date }}>{estimate.estimate_date}</TableCell>
                        <TableCell style={{ width: columnWidths.amount }}>{estimate.amount}</TableCell>
                        <TableCell style={{ width: columnWidths.status }}>
                          <span
                            className={`px-2 py-1 rounded-md text-xs font-semibold border ${getStatusColor(estimate.status)}`}
                          >
                            {estimate.status}
                          </span>
                        </TableCell>
                        <TableCell style={{ width: columnWidths.sales_person }}>{estimate.sales_person}</TableCell>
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
                              <DropdownMenuItem onClick={() => handleEditEstimate(estimate)} className="cursor-pointer">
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
                                onClick={() => handleDeleteEstimate(estimate.estimate_id)}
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

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
              {filteredEstimates.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No estimates found matching your search.</div>
              ) : (
                filteredEstimates.map((estimate) => (
                  <div key={estimate.estimate_id} className="bg-card rounded-lg border p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">{estimate.customer_name}</h3>
                        <p className="text-sm text-muted-foreground">{estimate.estimate_id}</p>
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
                          <DropdownMenuItem onClick={() => handleEditEstimate(estimate)} className="cursor-pointer">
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
                            onClick={() => handleDeleteEstimate(estimate.estimate_id)}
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
                            d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                        </svg>
                        <span>{estimate.job_site}</span>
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
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                        <span>Date: {estimate.estimate_date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{estimate.amount}</span>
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
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                          />
                        </svg>
                        <span>Sales: {estimate.sales_person}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-1 rounded-md text-xs font-semibold border ${getStatusColor(estimate.status)}`}
                        >
                          {estimate.status}
                        </span>
                      </div>
                      {estimate.status === "Dead" && estimate.dead_note && (
                        <div className="flex items-start gap-2 mt-2 p-2 bg-red-50 rounded-md">
                          <svg
                            className="w-4 h-4 text-red-600 mt-0.5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          <span className="text-xs text-red-800">{estimate.dead_note}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Mobile FAB */}
            <button
              onClick={handleAddEstimate}
              className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-black text-white rounded-full shadow-lg hover:bg-gray-800 cursor-pointer flex items-center justify-center z-50"
              aria-label="Add estimate"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>
        </main>
      </div>

      {/* Add/Edit Modal */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50" onClick={() => setIsDialogOpen(false)}></div>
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
              <h2 className="text-2xl md:text-3xl font-bold flex-1 text-center">
                {editingEstimate ? "Edit Estimate" : "Add Estimate"}
              </h2>
              <button
                onClick={() => setIsDialogOpen(false)}
                className="w-8 h-8 bg-white text-black rounded-full hover:bg-gray-200 cursor-pointer flex items-center justify-center flex-shrink-0"
                aria-label="Close"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Form content */}
            <div className="overflow-y-auto p-6">
              <Accordion
                type="multiple"
                value={openAccordionItems}
                onValueChange={setOpenAccordionItems}
                className="space-y-4"
              >
                {/* Estimate Information Section */}
                <AccordionItem value="estimate-info" className="border-2 border-black rounded-lg">
                  <AccordionTrigger className="text-lg font-semibold hover:no-underline [&>svg]:hidden cursor-pointer px-4">
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-3">
                        <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        <span>Estimate Information</span>
                      </div>
                      <div
                        className={`w-6 h-6 bg-black rounded-full flex items-center justify-center transition-transform duration-200 ${openAccordionItems.includes("estimate-info") ? "rotate-45" : ""}`}
                      >
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pt-4 pb-4">
                    <div className="space-y-4">
                      <div>
                        <label className="block text-lg font-semibold mb-2">Customer Name</label>
                        <select
                          value={formData.customer_name}
                          onChange={(e) => handleCustomerSelect(e.target.value)}
                          className="w-full px-3 py-3 border-2 border-black rounded-md cursor-pointer"
                        >
                          <option value="">Select a customer</option>
                          {availableCustomers.map((customer) => (
                            <option key={customer.customer_id} value={customer.customer_name}>
                              {customer.customer_name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-lg font-semibold mb-2">Job Site</label>
                        <input
                          type="text"
                          value={formData.job_site}
                          onChange={(e) => setFormData({ ...formData, job_site: e.target.value })}
                          className="w-full px-3 py-3 border-2 border-black rounded-md"
                          placeholder="Job site address (auto-filled from customer)"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          Auto-filled from customer address, but you can edit if needed
                        </p>
                      </div>
                      <div>
                        <label className="block text-lg font-semibold mb-2">Estimate Date</label>
                        <input
                          type="date"
                          value={formData.estimate_date}
                          onChange={(e) => setFormData({ ...formData, estimate_date: e.target.value })}
                          className="w-full px-3 py-3 border-2 border-black rounded-md"
                        />
                      </div>
                      <div>
                        <label className="block text-lg font-semibold mb-2">Amount</label>
                        <input
                          type="text"
                          value={formData.amount}
                          onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                          className="w-full px-3 py-3 border-2 border-black rounded-md"
                          placeholder="$0.00"
                        />
                      </div>
                      <div>
                        <label className="block text-lg font-semibold mb-2">Status</label>
                        <div className="flex gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                status: "Sold",
                                dead_note: "",
                              })
                            }
                            className={`flex-1 px-4 py-3 border-2 rounded-md font-semibold cursor-pointer transition-all ${
                              formData.status === "Sold"
                                ? "bg-green-100 text-green-800 border-green-500"
                                : "bg-white text-gray-700 border-black hover:bg-gray-50"
                            }`}
                          >
                            Sold
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                status: "Follow Up",
                                dead_note: "",
                              })
                            }
                            className={`flex-1 px-4 py-3 border-2 rounded-md font-semibold cursor-pointer transition-all ${
                              formData.status === "Follow Up"
                                ? "bg-yellow-100 text-yellow-800 border-yellow-500"
                                : "bg-white text-gray-700 border-black hover:bg-gray-50"
                            }`}
                          >
                            Follow Up
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                status: "Dead",
                              })
                            }
                            className={`flex-1 px-4 py-3 border-2 rounded-md font-semibold cursor-pointer transition-all ${
                              formData.status === "Dead"
                                ? "bg-red-100 text-red-800 border-red-500"
                                : "bg-white text-gray-700 border-black hover:bg-gray-50"
                            }`}
                          >
                            Dead
                          </button>
                        </div>
                      </div>
                      {formData.status === "Dead" && (
                        <div>
                          <label className="block text-lg font-semibold mb-2">Dead Note (Why?)</label>
                          <textarea
                            value={formData.dead_note}
                            onChange={(e) => setFormData({ ...formData, dead_note: e.target.value })}
                            className="w-full px-3 py-3 border-2 border-black rounded-md"
                            placeholder="Explain why this estimate is dead..."
                            rows={3}
                          />
                        </div>
                      )}
                      <div>
                        <label className="block text-lg font-semibold mb-2">Sales Person</label>
                        <input
                          type="text"
                          value={formData.sales_person}
                          onChange={(e) => setFormData({ ...formData, sales_person: e.target.value })}
                          className="w-full px-3 py-3 border-2 border-black rounded-md"
                          placeholder="Enter sales person name"
                        />
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>

            {/* Footer buttons */}
            <div className="border-t px-6 py-4 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="cursor-pointer">
                Cancel
              </Button>
              <Button onClick={handleSaveEstimate} className="bg-black text-white hover:bg-gray-800 cursor-pointer">
                {editingEstimate ? "Update" : "Add"} Estimate
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
