"use client"

import type React from "react"
import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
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

type Project = {
  project_id: string
  project_name: string
  customer_name: string
  job_site: string
  start_date: string
  end_date: string
  status: "Planning" | "In Progress" | "On Hold" | "Completed" | "Cancelled"
  budget: string
  actual_cost: string
  project_manager: string
  crew: string // Added crew field
}

const initialProjects: Project[] = [
  {
    project_id: "P001",
    project_name: "Backyard Patio Installation",
    customer_name: "John Smith",
    job_site: "123 Main Street, Las Vegas, NV",
    start_date: "2025-02-01",
    end_date: "2025-02-15",
    status: "In Progress",
    budget: "$15,500.00",
    actual_cost: "$12,300.00",
    project_manager: "Mike Johnson",
    crew: "Team A", // Added crew data
  },
  {
    project_id: "P002",
    project_name: "Front Yard Landscaping",
    customer_name: "Sarah Johnson",
    job_site: "456 Oak Avenue, Reno, NV",
    start_date: "2025-02-10",
    end_date: "2025-02-25",
    status: "Planning",
    budget: "$8,750.00",
    actual_cost: "$0.00",
    project_manager: "Sarah Williams",
    crew: "Team B", // Added crew data
  },
  {
    project_id: "P003",
    project_name: "Pool Deck Renovation",
    customer_name: "Michael Brown",
    job_site: "789 Pine Road, Henderson, NV",
    start_date: "2025-01-15",
    end_date: "2025-02-05",
    status: "Completed",
    budget: "$22,300.00",
    actual_cost: "$21,800.00",
    project_manager: "Mike Johnson",
    crew: "Team A", // Added crew data
  },
  {
    project_id: "P004",
    project_name: "Driveway Pavers",
    customer_name: "Emily Davis",
    job_site: "321 Elm Street, Sparks, NV",
    start_date: "2025-02-20",
    end_date: "2025-03-10",
    status: "On Hold",
    budget: "$12,000.00",
    actual_cost: "$2,500.00",
    project_manager: "Tom Anderson",
    crew: "Team C", // Added crew data
  },
  {
    project_id: "P005",
    project_name: "Retaining Wall Construction",
    customer_name: "David Wilson",
    job_site: "654 Maple Drive, Carson City, NV",
    start_date: "2025-01-20",
    end_date: "2025-02-08",
    status: "In Progress",
    budget: "$18,900.00",
    actual_cost: "$14,200.00",
    project_manager: "Sarah Williams",
    crew: "Team B", // Added crew data
  },
]

type SortField = keyof Project
type SortDirection = "asc" | "desc"

export default function ProjectsPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [projects, setProjects] = useState<Project[]>(initialProjects)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [sortField, setSortField] = useState<SortField>("project_id")
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc")
  const [columnWidths, setColumnWidths] = useState({
    project_id: 120,
    project_name: 200,
    customer_name: 180,
    job_site: 250,
    start_date: 130,
    end_date: 130,
    status: 130,
    budget: 130,
    actual_cost: 130,
    project_manager: 160,
    crew: 120, // Added crew column width
    actions: 80,
  })
  const [resizingColumn, setResizingColumn] = useState<string | null>(null)
  const startXRef = useRef(0)
  const startWidthRef = useRef(0)
  const [openAccordionItems, setOpenAccordionItems] = useState<string[]>(["project-info"])
  const [formData, setFormData] = useState<Project>({
    project_id: "",
    project_name: "",
    customer_name: "",
    job_site: "",
    start_date: "",
    end_date: "",
    status: "Planning",
    budget: "",
    actual_cost: "",
    project_manager: "",
    crew: "", // Added crew to form data
  })

  const [searchQuery, setSearchQuery] = useState("")

  const sortedProjects = [...projects].sort((a, b) => {
    const aValue = a[sortField]
    const bValue = b[sortField]
    const modifier = sortDirection === "asc" ? 1 : -1
    return aValue > bValue ? modifier : -modifier
  })

  const filteredProjects = sortedProjects.filter((project) => {
    const searchLower = searchQuery.toLowerCase()
    return (
      project.project_id.toLowerCase().includes(searchLower) ||
      project.project_name.toLowerCase().includes(searchLower) ||
      project.customer_name.toLowerCase().includes(searchLower) ||
      project.job_site.toLowerCase().includes(searchLower) ||
      project.status.toLowerCase().includes(searchLower) ||
      project.project_manager.toLowerCase().includes(searchLower) ||
      project.crew.toLowerCase().includes(searchLower)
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

  const handleAddProject = () => {
    setEditingProject(null)
    const currentDate = new Date().toISOString().split("T")[0]
    setFormData({
      project_id: `P${String(projects.length + 1).padStart(3, "0")}`,
      project_name: "",
      customer_name: "",
      job_site: "",
      start_date: currentDate,
      end_date: "",
      status: "Planning",
      budget: "",
      actual_cost: "$0.00",
      project_manager: "",
      crew: "", // Added crew to initial form data
    })
    setOpenAccordionItems(["project-info"])
    setIsDialogOpen(true)
  }

  const handleEditProject = (project: Project) => {
    setEditingProject(project)
    setFormData(project)
    setOpenAccordionItems(["project-info"])
    setIsDialogOpen(true)
  }

  const handleDeleteProject = (projectId: string) => {
    if (confirm("Are you sure you want to delete this project?")) {
      setProjects(projects.filter((p) => p.project_id !== projectId))
    }
  }

  const handleSaveProject = () => {
    if (editingProject) {
      setProjects(projects.map((p) => (p.project_id === editingProject.project_id ? formData : p)))
    } else {
      setProjects([...projects, formData])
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
      case "Completed":
        return "bg-green-100 text-green-800 border-green-300"
      case "In Progress":
        return "bg-blue-100 text-blue-800 border-blue-300"
      case "Planning":
        return "bg-yellow-100 text-yellow-800 border-yellow-300"
      case "On Hold":
        return "bg-orange-100 text-orange-800 border-orange-300"
      case "Cancelled":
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
                <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-2 text-black">Project Management</h1>
                <p className="text-base md:text-lg text-muted-foreground">Track and manage your projects</p>
              </div>
              <button
                onClick={handleAddProject}
                className="hidden md:flex w-10 h-10 bg-black text-white rounded-full hover:bg-gray-800 cursor-pointer items-center justify-center flex-shrink-0"
                aria-label="Add project"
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
                  placeholder="Search projects..."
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
                      style={{ width: columnWidths.project_id }}
                      onClick={() => handleSort("project_id")}
                    >
                      <div className="flex items-center gap-2">
                        Project ID
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "project_id")}
                      >
                        <div className="w-1 h-full group-hover:bg-blue-500"></div>
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50 relative"
                      style={{ width: columnWidths.project_name }}
                      onClick={() => handleSort("project_name")}
                    >
                      <div className="flex items-center gap-2">
                        Project Name
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "project_name")}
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
                        Customer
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
                      style={{ width: columnWidths.start_date }}
                      onClick={() => handleSort("start_date")}
                    >
                      <div className="flex items-center gap-2">
                        Start Date
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "start_date")}
                      >
                        <div className="w-1 h-full group-hover:bg-blue-500"></div>
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50 relative"
                      style={{ width: columnWidths.end_date }}
                      onClick={() => handleSort("end_date")}
                    >
                      <div className="flex items-center gap-2">
                        End Date
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "end_date")}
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
                    <TableHead className="relative" style={{ width: columnWidths.budget }}>
                      <div className="flex items-center gap-2">Budget</div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "budget")}
                      >
                        <div className="w-1 h-full group-hover:bg-blue-500"></div>
                      </div>
                    </TableHead>
                    <TableHead className="relative" style={{ width: columnWidths.actual_cost }}>
                      <div className="flex items-center gap-2">Actual Cost</div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "actual_cost")}
                      >
                        <div className="w-1 h-full group-hover:bg-blue-500"></div>
                      </div>
                    </TableHead>
                    <TableHead className="relative" style={{ width: columnWidths.project_manager }}>
                      <div className="flex items-center gap-2">Manager</div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "project_manager")}
                      >
                        <div className="w-1 h-full group-hover:bg-blue-500"></div>
                      </div>
                    </TableHead>
                    <TableHead className="relative" style={{ width: columnWidths.crew }}>
                      <div className="flex items-center gap-2">Crew</div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "crew")}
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
                  {filteredProjects.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={12} className="text-center py-8 text-muted-foreground">
                        No projects found matching your search.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredProjects.map((project) => (
                      <TableRow 
                        key={project.project_id}
                        className="cursor-pointer"
                        onClick={() => handleEditProject(project)}
                      >
                        <TableCell style={{ width: columnWidths.project_id }}>{project.project_id}</TableCell>
                        <TableCell style={{ width: columnWidths.project_name }}>{project.project_name}</TableCell>
                        <TableCell style={{ width: columnWidths.customer_name }}>{project.customer_name}</TableCell>
                        <TableCell style={{ width: columnWidths.job_site }}>{project.job_site}</TableCell>
                        <TableCell style={{ width: columnWidths.start_date }}>{project.start_date}</TableCell>
                        <TableCell style={{ width: columnWidths.end_date }}>{project.end_date}</TableCell>
                        <TableCell style={{ width: columnWidths.status }}>
                          <span
                            className={`px-2 py-1 rounded-md text-xs font-semibold border ${getStatusColor(project.status)}`}
                          >
                            {project.status}
                          </span>
                        </TableCell>
                        <TableCell style={{ width: columnWidths.budget }}>{project.budget}</TableCell>
                        <TableCell style={{ width: columnWidths.actual_cost }}>{project.actual_cost}</TableCell>
                        <TableCell style={{ width: columnWidths.project_manager }}>{project.project_manager}</TableCell>
                        <TableCell style={{ width: columnWidths.crew }}>{project.crew}</TableCell>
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
                              <DropdownMenuItem onClick={() => handleEditProject(project)} className="cursor-pointer">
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
                                onClick={() => handleDeleteProject(project.project_id)}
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
              {filteredProjects.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No projects found matching your search.</div>
              ) : (
                filteredProjects.map((project) => (
                  <div key={project.project_id} className="bg-card rounded-lg border p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">{project.project_name}</h3>
                        <p className="text-sm text-muted-foreground">{project.project_id}</p>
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
                          <DropdownMenuItem onClick={() => handleEditProject(project)} className="cursor-pointer">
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
                            onClick={() => handleDeleteProject(project.project_id)}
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
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                          />
                        </svg>
                        <span>{project.customer_name}</span>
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
                            d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                        </svg>
                        <span>{project.job_site}</span>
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
                        <span>
                          {project.start_date} - {project.end_date}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">Budget: {project.budget}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Actual: {project.actual_cost}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Manager: {project.project_manager}</span>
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
                            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                          />
                        </svg>
                        <span className="text-muted-foreground">Crew: {project.crew}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-1 rounded-md text-xs font-semibold border ${getStatusColor(project.status)}`}
                        >
                          {project.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Mobile FAB */}
            <button
              onClick={handleAddProject}
              className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-black text-white rounded-full shadow-lg hover:bg-gray-800 cursor-pointer flex items-center justify-center z-50"
              aria-label="Add project"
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
                {editingProject ? "Edit Project" : "Add Project"}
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
                {/* Project Information Section */}
                <AccordionItem value="project-info" className="border-2 border-black rounded-lg">
                  <AccordionTrigger className="text-lg font-semibold hover:no-underline [&>svg]:hidden cursor-pointer px-4">
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-3">
                        <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                          />
                        </svg>
                        <span>Project Information</span>
                      </div>
                      <div
                        className={`w-6 h-6 bg-black rounded-full flex items-center justify-center transition-transform duration-200 ${openAccordionItems.includes("project-info") ? "rotate-45" : ""}`}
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
                        <label className="block text-lg font-semibold mb-2">Project Name</label>
                        <input
                          type="text"
                          value={formData.project_name}
                          onChange={(e) => setFormData({ ...formData, project_name: e.target.value })}
                          className="w-full px-3 py-3 border-2 border-black rounded-md"
                          placeholder="Enter project name"
                        />
                      </div>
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
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-lg font-semibold mb-2">Start Date</label>
                          <input
                            type="date"
                            value={formData.start_date}
                            onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                            className="w-full px-3 py-3 border-2 border-black rounded-md"
                          />
                        </div>
                        <div>
                          <label className="block text-lg font-semibold mb-2">End Date</label>
                          <input
                            type="date"
                            value={formData.end_date}
                            onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                            className="w-full px-3 py-3 border-2 border-black rounded-md"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-lg font-semibold mb-2">Status</label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, status: "Planning" })}
                            className={`px-4 py-3 border-2 rounded-md font-semibold cursor-pointer transition-all ${
                              formData.status === "Planning"
                                ? "bg-yellow-100 text-yellow-800 border-yellow-500"
                                : "bg-white text-gray-700 border-black hover:bg-gray-50"
                            }`}
                          >
                            Planning
                          </button>
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, status: "In Progress" })}
                            className={`px-4 py-3 border-2 rounded-md font-semibold cursor-pointer transition-all ${
                              formData.status === "In Progress"
                                ? "bg-blue-100 text-blue-800 border-blue-500"
                                : "bg-white text-gray-700 border-black hover:bg-gray-50"
                            }`}
                          >
                            In Progress
                          </button>
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, status: "On Hold" })}
                            className={`px-4 py-3 border-2 rounded-md font-semibold cursor-pointer transition-all ${
                              formData.status === "On Hold"
                                ? "bg-orange-100 text-orange-800 border-orange-500"
                                : "bg-white text-gray-700 border-black hover:bg-gray-50"
                            }`}
                          >
                            On Hold
                          </button>
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, status: "Completed" })}
                            className={`px-4 py-3 border-2 rounded-md font-semibold cursor-pointer transition-all ${
                              formData.status === "Completed"
                                ? "bg-green-100 text-green-800 border-green-500"
                                : "bg-white text-gray-700 border-black hover:bg-gray-50"
                            }`}
                          >
                            Completed
                          </button>
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, status: "Cancelled" })}
                            className={`px-4 py-3 border-2 rounded-md font-semibold cursor-pointer transition-all ${
                              formData.status === "Cancelled"
                                ? "bg-red-100 text-red-800 border-red-500"
                                : "bg-white text-gray-700 border-black hover:bg-gray-50"
                            }`}
                          >
                            Cancelled
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-lg font-semibold mb-2">Budget</label>
                          <input
                            type="text"
                            value={formData.budget}
                            onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                            className="w-full px-3 py-3 border-2 border-black rounded-md"
                            placeholder="$0.00"
                          />
                        </div>
                        <div>
                          <label className="block text-lg font-semibold mb-2">Actual Cost</label>
                          <input
                            type="text"
                            value={formData.actual_cost}
                            onChange={(e) => setFormData({ ...formData, actual_cost: e.target.value })}
                            className="w-full px-3 py-3 border-2 border-black rounded-md"
                            placeholder="$0.00"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-lg font-semibold mb-2">Project Manager</label>
                        <input
                          type="text"
                          value={formData.project_manager}
                          onChange={(e) => setFormData({ ...formData, project_manager: e.target.value })}
                          className="w-full px-3 py-3 border-2 border-black rounded-md"
                          placeholder="Enter project manager name"
                        />
                      </div>
                      <div>
                        <label className="block text-lg font-semibold mb-2">Crew</label>
                        <input
                          type="text"
                          value={formData.crew}
                          onChange={(e) => setFormData({ ...formData, crew: e.target.value })}
                          className="w-full px-3 py-3 border-2 border-black rounded-md"
                          placeholder="Enter crew name or team"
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
              <Button onClick={handleSaveProject} className="bg-black text-white hover:bg-gray-800 cursor-pointer">
                {editingProject ? "Update" : "Add"} Project
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
