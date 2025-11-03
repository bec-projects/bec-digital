"use client"

import type React from "react"
import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { useState, useRef, useEffect } from "react"
import { CustomModal } from "@/components/custom-modal"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

type TeamMember = {
  team_id: string
  name: string
  role: string
  phone: string
  email: string
  hire_date: string
  status: "Active" | "On Leave" | "Inactive"
  specialty: string
  hourly_rate: string
}

const initialTeamMembers: TeamMember[] = [
  {
    team_id: "T001",
    name: "Mike Johnson",
    role: "Project Manager",
    phone: "(555) 111-2222",
    email: "mike.j@beclandscape.com",
    hire_date: "2020-03-15",
    status: "Active",
    specialty: "Both",
    hourly_rate: "$45.00",
  },
  {
    team_id: "T002",
    name: "Sarah Williams",
    role: "Project Manager",
    phone: "(555) 222-3333",
    email: "sarah.w@beclandscape.com",
    hire_date: "2019-07-22",
    status: "Active",
    specialty: "Landscape",
    hourly_rate: "$42.00",
  },
  {
    team_id: "T003",
    name: "Tom Anderson",
    role: "Foreman",
    phone: "(555) 333-4444",
    email: "tom.a@beclandscape.com",
    hire_date: "2021-01-10",
    status: "Active",
    specialty: "Hardscape",
    hourly_rate: "$38.00",
  },
  {
    team_id: "T004",
    name: "Carlos Rodriguez",
    role: "Crew Leader",
    phone: "(555) 444-5555",
    email: "carlos.r@beclandscape.com",
    hire_date: "2021-05-18",
    status: "Active",
    specialty: "Both",
    hourly_rate: "$32.00",
  },
  {
    team_id: "T005",
    name: "James Martinez",
    role: "Equipment Operator",
    phone: "(555) 555-6666",
    email: "james.m@beclandscape.com",
    hire_date: "2022-02-14",
    status: "On Leave",
    specialty: "Hardscape",
    hourly_rate: "$28.00",
  },
]

type SortField = keyof TeamMember
type SortDirection = "asc" | "desc"

export default function TeamPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(initialTeamMembers)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null)
  const [sortField, setSortField] = useState<SortField>("team_id")
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc")
  const [columnWidths, setColumnWidths] = useState({
    team_id: 100,
    name: 180,
    role: 160,
    phone: 140,
    email: 200,
    hire_date: 120,
    status: 120,
    specialty: 130,
    hourly_rate: 120,
    actions: 80,
  })
  const [resizingColumn, setResizingColumn] = useState<string | null>(null)
  const startXRef = useRef(0)
  const startWidthRef = useRef(0)
  const [openAccordionItems, setOpenAccordionItems] = useState<string[]>(["personal-info"])
  const [formData, setFormData] = useState<TeamMember>({
    team_id: "",
    name: "",
    role: "",
    phone: "",
    email: "",
    hire_date: "",
    status: "Active",
    specialty: "",
    hourly_rate: "",
  })
  const [searchQuery, setSearchQuery] = useState("")

  const sortedTeamMembers = [...teamMembers].sort((a, b) => {
    const aValue = a[sortField]
    const bValue = b[sortField]
    const modifier = sortDirection === "asc" ? 1 : -1
    return aValue > bValue ? modifier : -modifier
  })

  const filteredTeamMembers = sortedTeamMembers.filter((member) => {
    const searchLower = searchQuery.toLowerCase()
    return (
      member.team_id.toLowerCase().includes(searchLower) ||
      member.name.toLowerCase().includes(searchLower) ||
      member.role.toLowerCase().includes(searchLower) ||
      member.phone.toLowerCase().includes(searchLower) ||
      member.email.toLowerCase().includes(searchLower) ||
      member.specialty.toLowerCase().includes(searchLower) ||
      member.status.toLowerCase().includes(searchLower)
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

  const handleAddMember = () => {
    setEditingMember(null)
    const currentDate = new Date().toISOString().split("T")[0]
    setFormData({
      team_id: `T${String(teamMembers.length + 1).padStart(3, "0")}`,
      name: "",
      role: "",
      phone: "",
      email: "",
      hire_date: currentDate,
      status: "Active",
      specialty: "",
      hourly_rate: "",
    })
    setOpenAccordionItems(["personal-info"])
    setIsDialogOpen(true)
  }

  const handleEditMember = (member: TeamMember) => {
    setEditingMember(member)
    setFormData(member)
    setOpenAccordionItems(["personal-info"])
    setIsDialogOpen(true)
  }

  const handleDeleteMember = (teamId: string) => {
    if (confirm("Are you sure you want to delete this team member?")) {
      setTeamMembers(teamMembers.filter((m) => m.team_id !== teamId))
    }
  }

  const handleSaveMember = () => {
    if (editingMember) {
      setTeamMembers(teamMembers.map((m) => (m.team_id === editingMember.team_id ? formData : m)))
    } else {
      setTeamMembers([...teamMembers, formData])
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
      case "Active":
        return "bg-green-100 text-green-800 border-green-300"
      case "On Leave":
        return "bg-yellow-100 text-yellow-800 border-yellow-300"
      case "Inactive":
        return "bg-red-100 text-red-800 border-red-300"
      default:
        return "bg-gray-100 text-gray-800 border-gray-300"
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
                <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-2 text-black">Team Management</h1>
                <p className="text-base md:text-lg text-muted-foreground">
                  Manage your hardscape and landscape professionals
                </p>
              </div>
              <button
                onClick={handleAddMember}
                className="hidden md:flex w-10 h-10 bg-black text-white rounded-full hover:bg-gray-800 cursor-pointer items-center justify-center flex-shrink-0"
                aria-label="Add team member"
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
                  placeholder="Search team members..."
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
                      style={{ width: columnWidths.team_id }}
                      onClick={() => handleSort("team_id")}
                    >
                      <div className="flex items-center gap-2">
                        Team ID
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "team_id")}
                      >
                        <div className="w-1 h-full group-hover:bg-blue-500"></div>
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50 relative"
                      style={{ width: columnWidths.name }}
                      onClick={() => handleSort("name")}
                    >
                      <div className="flex items-center gap-2">
                        Name
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "name")}
                      >
                        <div className="w-1 h-full group-hover:bg-blue-500"></div>
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50 relative"
                      style={{ width: columnWidths.role }}
                      onClick={() => handleSort("role")}
                    >
                      <div className="flex items-center gap-2">
                        Role
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "role")}
                      >
                        <div className="w-1 h-full group-hover:bg-blue-500"></div>
                      </div>
                    </TableHead>
                    <TableHead className="relative" style={{ width: columnWidths.phone }}>
                      <div className="flex items-center gap-2">Phone</div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "phone")}
                      >
                        <div className="w-1 h-full group-hover:bg-blue-500"></div>
                      </div>
                    </TableHead>
                    <TableHead className="relative" style={{ width: columnWidths.email }}>
                      <div className="flex items-center gap-2">Email</div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "email")}
                      >
                        <div className="w-1 h-full group-hover:bg-blue-500"></div>
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer hover:bg-muted/50 relative"
                      style={{ width: columnWidths.hire_date }}
                      onClick={() => handleSort("hire_date")}
                    >
                      <div className="flex items-center gap-2">
                        Hire Date
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "hire_date")}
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
                    <TableHead className="relative" style={{ width: columnWidths.specialty }}>
                      <div className="flex items-center gap-2">Specialty</div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "specialty")}
                      >
                        <div className="w-1 h-full group-hover:bg-blue-500"></div>
                      </div>
                    </TableHead>
                    <TableHead className="relative" style={{ width: columnWidths.hourly_rate }}>
                      <div className="flex items-center gap-2">Hourly Rate</div>
                      <div
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-blue-500 group"
                        onMouseDown={(e) => handleResizeStart(e, "hourly_rate")}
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
                  {filteredTeamMembers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                        No team members found matching your search.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredTeamMembers.map((member) => (
                      <TableRow 
                        key={member.team_id}
                        className="cursor-pointer"
                        onClick={() => handleEditMember(member)}
                      >
                        <TableCell style={{ width: columnWidths.team_id }}>{member.team_id}</TableCell>
                        <TableCell style={{ width: columnWidths.name }}>{member.name}</TableCell>
                        <TableCell style={{ width: columnWidths.role }}>{member.role}</TableCell>
                        <TableCell style={{ width: columnWidths.phone }}>{member.phone}</TableCell>
                        <TableCell style={{ width: columnWidths.email }}>{member.email}</TableCell>
                        <TableCell style={{ width: columnWidths.hire_date }}>{member.hire_date}</TableCell>
                        <TableCell style={{ width: columnWidths.status }}>
                          <span
                            className={`px-2 py-1 rounded-md text-xs font-semibold border ${getStatusColor(member.status)}`}
                          >
                            {member.status}
                          </span>
                        </TableCell>
                        <TableCell style={{ width: columnWidths.specialty }}>{member.specialty}</TableCell>
                        <TableCell style={{ width: columnWidths.hourly_rate }}>{member.hourly_rate}</TableCell>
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
                              <DropdownMenuItem onClick={() => handleEditMember(member)} className="cursor-pointer">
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
                                onClick={() => handleDeleteMember(member.team_id)}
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
              {filteredTeamMembers.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No team members found matching your search.
                </div>
              ) : (
                filteredTeamMembers.map((member) => (
                  <div key={member.team_id} className="bg-card rounded-lg border p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">{member.name}</h3>
                        <p className="text-sm text-muted-foreground">{member.team_id}</p>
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
                          <DropdownMenuItem onClick={() => handleEditMember(member)} className="cursor-pointer">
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
                            onClick={() => handleDeleteMember(member.team_id)}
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
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                          />
                        </svg>
                        <span>{member.role}</span>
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
                            d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5a2 2 0 012-2h4a2 2 0 012 2v10a2 2 0 01-2 2z"
                          />
                        </svg>
                        <span>{member.phone}</span>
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
                        <span>{member.email}</span>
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
                        <span>Hired: {member.hire_date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Specialty: {member.specialty}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Rate: {member.hourly_rate}/hr</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-1 rounded-md text-xs font-semibold border ${getStatusColor(member.status)}`}
                        >
                          {member.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Mobile FAB */}
            <button
              onClick={handleAddMember}
              className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-black text-white rounded-full shadow-lg hover:bg-gray-800 cursor-pointer flex items-center justify-center z-50"
              aria-label="Add team member"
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
        title={editingMember ? "Edit Team Member" : "Add Team Member"}
        onSave={handleSaveMember}
        saveButtonText={editingMember ? "Update" : "Add"}
      >
        <Accordion
          type="multiple"
          value={openAccordionItems}
          onValueChange={setOpenAccordionItems}
          className="space-y-4"
        >
          {/* Personal Information Section */}
          <AccordionItem value="personal-info" className="border-2 border-black rounded-lg">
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
                  <span>Personal Information</span>
                </div>
                <div
                  className={`w-6 h-6 bg-black rounded-full flex items-center justify-center transition-transform duration-200 ${openAccordionItems.includes("personal-info") ? "rotate-45" : ""}`}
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
                  <label className="block text-lg font-semibold mb-2">Full Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md"
                    placeholder="Enter full name"
                  />
                </div>
                <div>
                  <label className="block text-lg font-semibold mb-2">Role</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md cursor-pointer"
                  >
                    <option value="">Select a role</option>
                    <option value="Project Manager">Project Manager</option>
                    <option value="Foreman">Foreman</option>
                    <option value="Crew Leader">Crew Leader</option>
                    <option value="Laborer">Laborer</option>
                    <option value="Equipment Operator">Equipment Operator</option>
                    <option value="Designer">Designer</option>
                  </select>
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
                  <label className="block text-lg font-semibold mb-2">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md"
                    placeholder="email@beclandscape.com"
                  />
                </div>
                <div>
                  <label className="block text-lg font-semibold mb-2">Hire Date</label>
                  <input
                    type="date"
                    value={formData.hire_date}
                    onChange={(e) => setFormData({ ...formData, hire_date: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-lg font-semibold mb-2">Status</label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, status: "Active" })}
                      className={`px-4 py-3 border-2 rounded-md font-semibold cursor-pointer transition-all ${
                        formData.status === "Active"
                          ? "bg-green-100 text-green-800 border-green-500"
                          : "bg-white text-gray-700 border-black hover:bg-gray-50"
                      }`}
                    >
                      Active
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, status: "On Leave" })}
                      className={`px-4 py-3 border-2 rounded-md font-semibold cursor-pointer transition-all ${
                        formData.status === "On Leave"
                          ? "bg-yellow-100 text-yellow-800 border-yellow-500"
                          : "bg-white text-gray-700 border-black hover:bg-gray-50"
                      }`}
                    >
                      On Leave
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, status: "Inactive" })}
                      className={`px-4 py-3 border-2 rounded-md font-semibold cursor-pointer transition-all ${
                        formData.status === "Inactive"
                          ? "bg-red-100 text-red-800 border-red-500"
                          : "bg-white text-gray-700 border-black hover:bg-gray-50"
                      }`}
                    >
                      Inactive
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-lg font-semibold mb-2">Specialty</label>
                  <select
                    value={formData.specialty}
                    onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md cursor-pointer"
                  >
                    <option value="">Select specialty</option>
                    <option value="Hardscape">Hardscape</option>
                    <option value="Landscape">Landscape</option>
                    <option value="Both">Both</option>
                  </select>
                </div>
                <div>
                  <label className="block text-lg font-semibold mb-2">Hourly Rate</label>
                  <input
                    type="text"
                    value={formData.hourly_rate}
                    onChange={(e) => setFormData({ ...formData, hourly_rate: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md"
                    placeholder="$0.00"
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
