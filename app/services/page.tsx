"use client"

import type React from "react"
import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { useState, useRef, useEffect } from "react"
import { CustomModal } from "@/components/custom-modal"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

type Service = {
  service_id: string
  service_name: string
  service_division: string
  sales_unit: string
  price: string
}

const initialServices: Service[] = [
  {
    service_id: "S001",
    service_name: "Installation of concrete pavers, 45-60mm, square share areas",
    service_division: "Hardscape_Landscape",
    sales_unit: "SqFt",
    price: "8.5",
  },
  {
    service_id: "S002",
    service_name: "Installation of concrete pavers, 80mm, square share areas",
    service_division: "Hardscape_Landscape",
    sales_unit: "SqFt",
    price: "",
  },
  {
    service_id: "S003",
    service_name: "Installation of travertine, square shape areas",
    service_division: "Hardscape_Landscape",
    sales_unit: "SqFt",
    price: "",
  },
  {
    service_id: "S003",
    service_name: "Installation of travertine, curved shape areas",
    service_division: "Hardscape_Landscape",
    sales_unit: "SqFt",
    price: "",
  },
  {
    service_id: "S004",
    service_name: "Installation of porcelain, square shape areas",
    service_division: "Hardscape_Landscape",
    sales_unit: "SqFt",
    price: "",
  },
  {
    service_id: "S004",
    service_name: "Installation of porcelain, curved shape areas",
    service_division: "Hardscape_Landscape",
    sales_unit: "SqFt",
    price: "",
  },
  {
    service_id: "S005",
    service_name: "Installation of walls",
    service_division: "Hardscape_Landscape",
    sales_unit: "SqFt",
    price: "35",
  },
  {
    service_id: "S006",
    service_name: "Installation of coping",
    service_division: "Hardscape_Landscape",
    sales_unit: "Lnft",
    price: "",
  },
  {
    service_id: "S007",
    service_name: "Steps building, square shape",
    service_division: "Hardscape_Landscape",
    sales_unit: "Lnft",
    price: "",
  },
  {
    service_id: "S007",
    service_name: "Steps building, curved shape",
    service_division: "Hardscape_Landscape",
    sales_unit: "Lnft",
    price: "",
  },
  {
    service_id: "S008",
    service_name: "Paver border, square shape",
    service_division: "Hardscape_Landscape",
    sales_unit: "Lnft",
    price: "",
  },
  {
    service_id: "S008",
    service_name: "Paver border, curved shape",
    service_division: "Hardscape_Landscape",
    sales_unit: "Lnft",
    price: "",
  },
  {
    service_id: "S009",
    service_name: "Stepstone",
    service_division: "Hardscape_Landscape",
    sales_unit: "SqFt",
    price: "",
  },
  {
    service_id: "S010",
    service_name: "Installation of turf",
    service_division: "Hardscape_Landscape",
    sales_unit: "SqFt",
    price: "",
  },
  {
    service_id: "S011",
    service_name: "Concrete removal",
    service_division: "Hardscape_Landscape",
    sales_unit: "SqFt",
    price: "",
  },
  {
    service_id: "S012",
    service_name: "Escavation",
    service_division: "Hardscape_Landscape",
    sales_unit: "Ea",
    price: "",
  },
  {
    service_id: "S013",
    service_name: "Pavers Removal",
    service_division: "Hardscape_Landscape",
    sales_unit: "SqFt",
    price: "",
  },
  {
    service_id: "S014",
    service_name: "Demolation",
    service_division: "Hardscape_Landscape",
    sales_unit: "Ea",
    price: "",
  },
  {
    service_id: "S015",
    service_name: "Pavers Repair",
    service_division: "Hardscape_Landscape",
    sales_unit: "Ea",
    price: "",
  },
  {
    service_id: "S016",
    service_name: "Extra Type 2",
    service_division: "Hardscape_Landscape",
    sales_unit: "Ea",
    price: "",
  },
  {
    service_id: "S017",
    service_name: "Pavers sealing",
    service_division: "Hardscape_Landscape",
    sales_unit: "SqFt",
    price: "",
  },
  {
    service_id: "S018",
    service_name: "Concrete placement",
    service_division: "Hardscape_Landscape",
    sales_unit: "SqFt",
    price: "",
  },
]

type SortField = keyof Service
type SortDirection = "asc" | "desc"

export default function ServicesPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [services, setServices] = useState<Service[]>(initialServices)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingService, setEditingService] = useState<Service | null>(null)
  const [sortField, setSortField] = useState<SortField>("service_id")
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc")
  const [columnWidths, setColumnWidths] = useState({
    service_id: 120,
    service_name: 400,
    service_division: 180,
    sales_unit: 120,
    price: 100,
    actions: 80,
  })
  const [resizingColumn, setResizingColumn] = useState<string | null>(null)
  const startXRef = useRef(0)
  const startWidthRef = useRef(0)
  const [openAccordionItems, setOpenAccordionItems] = useState<string[]>(["service-info"])
  const [formData, setFormData] = useState<Service>({
    service_id: "",
    service_name: "",
    service_division: "Hardscape_Landscape",
    sales_unit: "SqFt",
    price: "",
  })
  const [searchQuery, setSearchQuery] = useState("")

  const sortedServices = [...services].sort((a, b) => {
    const aValue = a[sortField]
    const bValue = b[sortField]
    const modifier = sortDirection === "asc" ? 1 : -1
    return aValue > bValue ? modifier : -modifier
  })

  const filteredServices = sortedServices.filter((service) => {
    const searchLower = searchQuery.toLowerCase()
    return (
      service.service_id.toLowerCase().includes(searchLower) ||
      service.service_name.toLowerCase().includes(searchLower) ||
      service.service_division.toLowerCase().includes(searchLower) ||
      service.sales_unit.toLowerCase().includes(searchLower) ||
      service.price.toLowerCase().includes(searchLower)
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

  const handleAddService = () => {
    setEditingService(null)
    const nextId = `S${String(services.length + 1).padStart(3, "0")}`
    setFormData({
      service_id: nextId,
      service_name: "",
      service_division: "Hardscape_Landscape",
      sales_unit: "SqFt",
      price: "",
    })
    setOpenAccordionItems(["service-info"])
    setIsDialogOpen(true)
  }

  const handleEditService = (service: Service) => {
    setEditingService(service)
    setFormData(service)
    setOpenAccordionItems(["service-info"])
    setIsDialogOpen(true)
  }

  const handleDeleteService = (serviceId: string, serviceName: string) => {
    if (confirm(`Are you sure you want to delete service ${serviceId}?`)) {
      setServices(services.filter((s) => !(s.service_id === serviceId && s.service_name === serviceName)))
    }
  }

  const handleSaveService = () => {
    if (editingService) {
      setServices(
        services.map((s) =>
          s.service_id === editingService.service_id && s.service_name === editingService.service_name ? formData : s,
        ),
      )
    } else {
      setServices([...services, formData])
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

  return (
    <div className="w-full min-h-screen border-2 border-black md:border-4 lg:border-[6px]">
      <Header
        onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
        onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
      />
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
                <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-2 text-black">Services Management</h1>
                <p className="text-base md:text-lg text-muted-foreground">
                  Manage your hardscape and landscape services
                </p>
              </div>
              <button
                onClick={handleAddService}
                className="hidden md:flex w-10 h-10 bg-black text-white rounded-full hover:bg-gray-800 cursor-pointer items-center justify-center flex-shrink-0"
                aria-label="Add service"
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
                  placeholder="Search services..."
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
                      style={{ width: columnWidths.service_id }}
                      onClick={() => handleSort("service_id")}
                    >
                      <div className="flex items-center gap-2">
                        Service ID
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "service_id")}
                      >
                        <div className="w-1 h-full group-hover:bg-blue-500"></div>
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50 relative"
                      style={{ width: columnWidths.service_name }}
                      onClick={() => handleSort("service_name")}
                    >
                      <div className="flex items-center gap-2">
                        Service Name
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "service_name")}
                      >
                        <div className="w-1 h-full group-hover:bg-blue-500"></div>
                      </div>
                    </TableHead>
                    <TableHead className="relative" style={{ width: columnWidths.service_division }}>
                      <div className="flex items-center gap-2">Service Division</div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "service_division")}
                      >
                        <div className="w-1 h-full group-hover:bg-blue-500"></div>
                      </div>
                    </TableHead>
                    <TableHead className="relative" style={{ width: columnWidths.sales_unit }}>
                      <div className="flex items-center gap-2">Sales Unit</div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "sales_unit")}
                      >
                        <div className="w-1 h-full group-hover:bg-blue-500"></div>
                      </div>
                    </TableHead>
                    <TableHead className="relative" style={{ width: columnWidths.price }}>
                      <div className="flex items-center gap-2">Price</div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "price")}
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
                  {filteredServices.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No services found matching your search.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredServices.map((service, index) => (
                      <TableRow 
                        key={`${service.service_id}-${service.service_name}-${index}`}
                        className="cursor-pointer"
                        onClick={() => handleEditService(service)}
                      >
                        <TableCell style={{ width: columnWidths.service_id }}>{service.service_id}</TableCell>
                        <TableCell style={{ width: columnWidths.service_name }}>{service.service_name}</TableCell>
                        <TableCell style={{ width: columnWidths.service_division }}>
                          {service.service_division}
                        </TableCell>
                        <TableCell style={{ width: columnWidths.sales_unit }}>{service.sales_unit}</TableCell>
                        <TableCell style={{ width: columnWidths.price }}>
                          {service.price ? `$${service.price}` : "-"}
                        </TableCell>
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
                              <DropdownMenuItem onClick={() => handleEditService(service)} className="cursor-pointer">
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
                                onClick={() => handleDeleteService(service.service_id, service.service_name)}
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
              {filteredServices.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No services found matching your search.</div>
              ) : (
                filteredServices.map((service, index) => (
                  <div
                    key={`${service.service_id}-${service.service_name}-${index}`}
                    className="bg-card rounded-lg border p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">{service.service_id}</h3>
                        <p className="text-sm text-muted-foreground">{service.service_name}</p>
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
                          <DropdownMenuItem onClick={() => handleEditService(service)} className="cursor-pointer">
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
                            onClick={() => handleDeleteService(service.service_id, service.service_name)}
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
                        <span className="text-muted-foreground">Division:</span>
                        <span>{service.service_division}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Unit:</span>
                        <span>{service.sales_unit}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Price:</span>
                        <span className="font-semibold">{service.price ? `$${service.price}` : "-"}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Mobile FAB */}
            <button
              onClick={handleAddService}
              className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-black text-white rounded-full shadow-lg hover:bg-gray-800 cursor-pointer flex items-center justify-center z-50"
              aria-label="Add service"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>
        </main>
      </div>

      {/* Add/Edit Modal */}
      <CustomModal
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        title={editingService ? "Edit Service" : "Add Service"}
        onSave={handleSaveService}
        saveButtonText={editingService ? "Update" : "Add"}
      >
        <Accordion
          type="multiple"
          value={openAccordionItems}
          onValueChange={setOpenAccordionItems}
          className="space-y-4"
        >
          {/* Service Information Section */}
          <AccordionItem value="service-info" className="border-2 border-black rounded-lg">
            <AccordionTrigger className="text-lg font-semibold hover:no-underline [&>svg]:hidden cursor-pointer px-4">
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                    />
                  </svg>
                  <span>Service Information</span>
                </div>
                <div
                  className={`w-6 h-6 bg-black rounded-full flex items-center justify-center transition-transform duration-200 ${openAccordionItems.includes("service-info") ? "rotate-45" : ""}`}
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
                  <label className="block text-lg font-semibold mb-2">Service ID</label>
                  <input
                    type="text"
                    value={formData.service_id}
                    onChange={(e) => setFormData({ ...formData, service_id: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md bg-gray-50"
                    placeholder="S001"
                    disabled={!!editingService}
                  />
                </div>
                <div>
                  <label className="block text-lg font-semibold mb-2">Service Name</label>
                  <textarea
                    value={formData.service_name}
                    onChange={(e) => setFormData({ ...formData, service_name: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md min-h-[80px]"
                    placeholder="Enter service description"
                  />
                </div>
                <div>
                  <label className="block text-lg font-semibold mb-2">Service Division</label>
                  <select
                    value={formData.service_division}
                    onChange={(e) => setFormData({ ...formData, service_division: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md cursor-pointer"
                  >
                    <option value="Hardscape_Landscape">Hardscape_Landscape</option>
                    <option value="Hardscape">Hardscape</option>
                    <option value="Landscape">Landscape</option>
                  </select>
                </div>
                <div>
                  <label className="block text-lg font-semibold mb-2">Sales Unit</label>
                  <select
                    value={formData.sales_unit}
                    onChange={(e) => setFormData({ ...formData, sales_unit: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md cursor-pointer"
                  >
                    <option value="SqFt">SqFt (Square Feet)</option>
                    <option value="Lnft">Lnft (Linear Feet)</option>
                    <option value="Ea">Ea (Each)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-lg font-semibold mb-2">Price</label>
                  <input
                    type="text"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md"
                    placeholder="0.00"
                  />
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CustomModal>
    </div>
  )
}
