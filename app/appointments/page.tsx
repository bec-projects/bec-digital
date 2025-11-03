"use client"

import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { MobileMenu } from "@/components/mobile-menu"
import { useState } from "react"
import { CustomModal } from "@/components/custom-modal"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { mockCustomers, mockTeamMembers } from "@/lib/data/mock-data"

type Appointment = {
  appointment_id: string
  estimate_id: string
  customer_name: string
  appointment_date: string
  appointment_time: string
  address: string
  status: "Scheduled" | "Completed" | "Cancelled" | "No Show"
  notes: string
  sales_person: string
}

const initialAppointments: Appointment[] = [
  {
    appointment_id: "A001",
    estimate_id: "E001",
    customer_name: "John Smith",
    appointment_date: "2025-01-28",
    appointment_time: "10:00 AM",
    address: "123 Main Street, Las Vegas, NV",
    status: "Scheduled",
    notes: "Initial consultation for paver installation",
    sales_person: "Mike Johnson",
  },
  {
    appointment_id: "A002",
    estimate_id: "E002",
    customer_name: "Sarah Johnson",
    appointment_date: "2025-01-29",
    appointment_time: "2:00 PM",
    address: "456 Oak Avenue, Reno, NV",
    status: "Scheduled",
    notes: "Follow-up meeting to discuss design options",
    sales_person: "Lisa Chen",
  },
  {
    appointment_id: "A003",
    estimate_id: "E004",
    customer_name: "Emily Davis",
    appointment_date: "2025-01-30",
    appointment_time: "11:00 AM",
    address: "321 Elm Street, Sparks, NV",
    status: "Scheduled",
    notes: "Site measurement and estimate review",
    sales_person: "Tom Rodriguez",
  },
  {
    appointment_id: "A004",
    estimate_id: "E003",
    customer_name: "Michael Brown",
    appointment_date: "2025-01-25",
    appointment_time: "9:00 AM",
    address: "789 Pine Road, Henderson, NV",
    status: "Completed",
    notes: "Completed initial consultation",
    sales_person: "Mike Johnson",
  },
]

export default function AppointmentsPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar")
  const [openAccordionItems, setOpenAccordionItems] = useState<string[]>(["appointment-info"])
  const [searchQuery, setSearchQuery] = useState("")
  const [formData, setFormData] = useState<Appointment>({
    appointment_id: "",
    estimate_id: "",
    customer_name: "",
    appointment_date: "",
    appointment_time: "",
    address: "",
    status: "Scheduled",
    notes: "",
    sales_person: "",
  })

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    return { daysInMonth, startingDayOfWeek, year, month }
  }

  const { daysInMonth, startingDayOfWeek, year, month } = getDaysInMonth(currentDate)

  const getAppointmentsForDate = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
    return appointments.filter((apt) => apt.appointment_date === dateStr)
  }

  const handlePreviousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1))
  }

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1))
  }

  const handleAddAppointment = () => {
    setEditingAppointment(null)
    setFormData({
      appointment_id: `A${String(appointments.length + 1).padStart(3, "0")}`,
      estimate_id: "",
      customer_name: "",
      appointment_date: "",
      appointment_time: "",
      address: "",
      status: "Scheduled",
      notes: "",
      sales_person: "",
    })
    setOpenAccordionItems(["appointment-info"])
    setIsDialogOpen(true)
  }

  const handleDayClick = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
    setEditingAppointment(null)
    setFormData({
      appointment_id: `A${String(appointments.length + 1).padStart(3, "0")}`,
      estimate_id: "",
      customer_name: "",
      appointment_date: dateStr,
      appointment_time: "",
      address: "",
      status: "Scheduled",
      notes: "",
      sales_person: "",
    })
    setOpenAccordionItems(["appointment-info"])
    setIsDialogOpen(true)
  }

  const handleEditAppointment = (appointment: Appointment) => {
    setEditingAppointment(appointment)
    setFormData(appointment)
    setOpenAccordionItems(["appointment-info"])
    setIsDialogOpen(true)
  }

  const handleDeleteAppointment = (appointmentId: string) => {
    if (confirm("Are you sure you want to delete this appointment?")) {
      setAppointments(appointments.filter((a) => a.appointment_id !== appointmentId))
    }
  }

  const handleSaveAppointment = () => {
    if (editingAppointment) {
      setAppointments(appointments.map((a) => (a.appointment_id === editingAppointment.appointment_id ? formData : a)))
    } else {
      setAppointments([...appointments, formData])
    }
    setIsDialogOpen(false)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Scheduled":
        return "bg-blue-100 text-blue-800 border-blue-300"
      case "Completed":
        return "bg-green-100 text-green-800 border-green-300"
      case "Cancelled":
        return "bg-red-100 text-red-800 border-red-300"
      case "No Show":
        return "bg-gray-100 text-gray-800 border-gray-300"
      default:
        return "bg-gray-100 text-gray-800 border-gray-300"
    }
  }

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ]

  const handleCustomerChange = (customerName: string) => {
    const selectedCustomer = mockCustomers.find((c) => c.customer_name === customerName)
    if (selectedCustomer) {
      const fullAddress = [
        selectedCustomer.address_line1,
        selectedCustomer.address_line2,
        `${selectedCustomer.city}, ${selectedCustomer.state} ${selectedCustomer.zip_code}`,
      ]
        .filter(Boolean)
        .join(", ")

      setFormData({
        ...formData,
        customer_name: customerName,
        address: fullAddress,
      })
    } else {
      setFormData({
        ...formData,
        customer_name: customerName,
      })
    }
  }

  const salesTeamMembers = mockTeamMembers.filter(
    (member) => member.department === "Sales" && member.status === "Active",
  )

  const filteredAppointments = appointments.filter((appointment) => {
    const query = searchQuery.toLowerCase()
    return (
      appointment.customer_name.toLowerCase().includes(query) ||
      appointment.address.toLowerCase().includes(query) ||
      appointment.estimate_id.toLowerCase().includes(query) ||
      appointment.sales_person.toLowerCase().includes(query) ||
      appointment.status.toLowerCase().includes(query) ||
      appointment.notes.toLowerCase().includes(query)
    )
  })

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
                <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-2 text-black">Estimate Appointments</h1>
                <p className="text-base md:text-lg text-muted-foreground">Schedule and manage estimate appointments</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setViewMode(viewMode === "calendar" ? "list" : "calendar")}
                  className="px-4 py-2 bg-white border-2 border-black rounded-md hover:bg-gray-50 cursor-pointer"
                >
                  {viewMode === "calendar" ? "List View" : "Calendar View"}
                </button>
                <button
                  onClick={handleAddAppointment}
                  className="hidden md:flex w-10 h-10 bg-black text-white rounded-full hover:bg-gray-800 cursor-pointer items-center justify-center flex-shrink-0"
                  aria-label="Add appointment"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>
            </div>

            {viewMode === "calendar" ? (
              <div className="bg-white rounded-lg border-2 border-black p-4">
                {/* Calendar Header */}
                <div className="flex items-center justify-between mb-4">
                  <button
                    onClick={handlePreviousMonth}
                    className="p-2 hover:bg-gray-100 rounded-md cursor-pointer"
                    aria-label="Previous month"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <h2 className="text-xl font-bold">
                    {monthNames[month]} {year}
                  </h2>
                  <button
                    onClick={handleNextMonth}
                    className="p-2 hover:bg-gray-100 rounded-md cursor-pointer"
                    aria-label="Next month"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-2">
                  {/* Day headers */}
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                    <div key={day} className={`text-center font-semibold text-sm py-2 ${day === "Sun" || day === "Sat" ? "text-red-600" : ""}`}>
                      {day}
                    </div>
                  ))}

                  {/* Empty cells for days before month starts */}
                  {Array.from({ length: startingDayOfWeek }).map((_, index) => (
                    <div key={`empty-${index}`} className="min-h-24 lg:min-h-[110px] border border-gray-200 rounded-md bg-gray-50" />
                  ))}

                  {/* Calendar days */}
                  {Array.from({ length: daysInMonth }).map((_, index) => {
                    const day = index + 1
                    const dayAppointments = getAppointmentsForDate(day)
                    const isToday =
                      day === new Date().getDate() &&
                      month === new Date().getMonth() &&
                      year === new Date().getFullYear()
                    
                    // Calculate day of week (0 = Sunday, 6 = Saturday)
                    const dayOfWeek = (startingDayOfWeek + day - 1) % 7
                    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6

                    return (
                      <div
                        key={day}
                        onClick={() => handleDayClick(day)}
                        className={`min-h-24 lg:min-h-[110px] border-2 rounded-md p-2 cursor-pointer hover:bg-gray-50 transition-colors ${
                          isToday ? "border-red-600 bg-red-50" : "border-gray-200"
                        }`}
                      >
                        <div className={`font-semibold text-sm mb-1 ${isWeekend ? "text-red-600" : ""}`}>{day}</div>
                        <div className="space-y-1">
                          {dayAppointments.map((apt) => (
                            <div
                              key={apt.appointment_id}
                              onClick={(e) => {
                                e.stopPropagation()
                                handleEditAppointment(apt)
                              }}
                              className={`text-xs p-1 rounded cursor-pointer hover:opacity-80 ${getStatusColor(apt.status)}`}
                            >
                              <div className="font-semibold truncate">{apt.appointment_time}</div>
                              <div className="truncate">{apt.customer_name}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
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
                    placeholder="Search appointments by customer, address, estimate, sales person, or status..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border-2 border-black rounded-md focus:outline-none focus:ring-2 focus:ring-red-600"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      aria-label="Clear search"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>

                {filteredAppointments.length === 0 ? (
                  <div className="bg-white rounded-lg border-2 border-black p-8 text-center">
                    <p className="text-gray-500">No appointments found matching your search.</p>
                  </div>
                ) : (
                  filteredAppointments
                    .sort((a, b) => new Date(a.appointment_date).getTime() - new Date(b.appointment_date).getTime())
                    .map((appointment) => (
                      <div key={appointment.appointment_id} className="bg-white rounded-lg border-2 border-black p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-bold text-lg">{appointment.customer_name}</h3>
                            <p className="text-sm text-muted-foreground">
                              {appointment.appointment_date} at {appointment.appointment_time}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEditAppointment(appointment)}
                              className="p-2 hover:bg-gray-100 rounded-md cursor-pointer"
                              aria-label="Edit"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDeleteAppointment(appointment.appointment_id)}
                              className="p-2 hover:bg-gray-100 rounded-md cursor-pointer text-red-600"
                              aria-label="Delete"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                              </svg>
                            </button>
                          </div>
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
                                d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                              />
                            </svg>
                            <span>{appointment.address}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-1 rounded-md text-xs font-semibold border ${getStatusColor(appointment.status)}`}
                            >
                              {appointment.status}
                            </span>
                            <span className="text-muted-foreground">Estimate: {appointment.estimate_id}</span>
                            <span className="text-muted-foreground">Sales: {appointment.sales_person}</span>
                          </div>
                          {appointment.notes && (
                            <div className="mt-2 p-2 bg-gray-50 rounded-md">
                              <p className="text-xs">{appointment.notes}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                )}
              </div>
            )}

            {/* Mobile FAB */}
            <button
              onClick={handleAddAppointment}
              className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-black text-white rounded-full shadow-lg hover:bg-gray-800 cursor-pointer flex items-center justify-center z-50"
              aria-label="Add appointment"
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
        title={editingAppointment ? "Edit Appointment" : "Add Appointment"}
        onSave={handleSaveAppointment}
        saveButtonText={editingAppointment ? "Update" : "Add"}
      >
        <Accordion
          type="multiple"
          value={openAccordionItems}
          onValueChange={setOpenAccordionItems}
          className="space-y-4"
        >
          <AccordionItem value="appointment-info" className="border-2 border-black rounded-lg">
            <AccordionTrigger className="text-lg font-semibold hover:no-underline [&>svg]:hidden cursor-pointer px-4">
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <span>Appointment Information</span>
                </div>
                <div
                  className={`w-6 h-6 bg-black rounded-full flex items-center justify-center transition-transform duration-200 ${openAccordionItems.includes("appointment-info") ? "rotate-45" : ""}`}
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
                  <label className="block text-lg font-semibold mb-2">Estimate ID</label>
                  <input
                    type="text"
                    value={formData.estimate_id}
                    onChange={(e) => setFormData({ ...formData, estimate_id: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md"
                    placeholder="E001"
                  />
                </div>
                <div>
                  <label className="block text-lg font-semibold mb-2">Customer Name</label>
                  <select
                    value={formData.customer_name}
                    onChange={(e) => handleCustomerChange(e.target.value)}
                    className="w-full px-3 py-3 border-2 border-black rounded-md cursor-pointer"
                  >
                    <option value="">Select a customer</option>
                    {mockCustomers.map((customer) => (
                      <option key={customer.customer_id} value={customer.customer_name}>
                        {customer.customer_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-lg font-semibold mb-2">Address</label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md"
                    placeholder="Job site address"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-lg font-semibold mb-2">Date</label>
                    <input
                      type="date"
                      value={formData.appointment_date}
                      onChange={(e) => setFormData({ ...formData, appointment_date: e.target.value })}
                      className="w-full px-3 py-3 border-2 border-black rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-lg font-semibold mb-2">Time</label>
                    <input
                      type="time"
                      value={formData.appointment_time}
                      onChange={(e) => setFormData({ ...formData, appointment_time: e.target.value })}
                      className="w-full px-3 py-3 border-2 border-black rounded-md"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-lg font-semibold mb-2">Sales Person</label>
                  <select
                    value={formData.sales_person}
                    onChange={(e) => setFormData({ ...formData, sales_person: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md cursor-pointer"
                  >
                    <option value="">Select a sales person</option>
                    {salesTeamMembers.map((member) => (
                      <option key={member.team_id} value={member.name}>
                        {member.name} - {member.role}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-lg font-semibold mb-2">Status</label>
                  <div className="grid grid-cols-2 gap-3">
                    {["Scheduled", "Completed", "Cancelled", "No Show"].map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            status: status as Appointment["status"],
                          })
                        }
                        className={`px-4 py-3 border-2 rounded-md font-semibold cursor-pointer transition-all ${
                          formData.status === status
                            ? getStatusColor(status)
                            : "bg-white text-gray-700 border-black hover:bg-gray-50"
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-lg font-semibold mb-2">Notes</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md"
                    placeholder="Appointment notes..."
                    rows={3}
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
