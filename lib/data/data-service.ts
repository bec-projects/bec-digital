import type { Customer, Estimate, Project, TeamMember, Service, Material } from "./types"
import { mockCustomers, mockEstimates, mockProjects, mockTeamMembers, mockServices, mockMaterials } from "./mock-data"

// User role types
export type UserRole = 'admin' | 'sales' | 'manager'

// Mock user assignments - in production, this would be in a database
const userAssignments = {
  '2': { // sales@beyond.com user ID
    customers: ['1', '2', '3'], // Customer IDs this sales person can access
    estimates: ['1', '2', '3'],
    projects: ['1', '2']
  }
}

// When migrating to Supabase, replace these functions with Supabase queries
// Example: export const getCustomers = async () => { return await supabase.from('customers').select('*') }

export const getCustomers = async (userId?: string, userRole?: UserRole): Promise<Customer[]> => {
  let customers = mockCustomers
  
  // Apply role-based filtering
  if (userRole === 'sales' && userId) {
    const assignments = userAssignments[userId as keyof typeof userAssignments]
    if (assignments) {
      customers = customers.filter(customer => assignments.customers.includes(customer.id))
    }
  }
  
  // TODO: Replace with Supabase query
  return Promise.resolve(customers)
}

export const getEstimates = async (userId?: string, userRole?: UserRole): Promise<Estimate[]> => {
  let estimates = mockEstimates
  
  // Apply role-based filtering
  if (userRole === 'sales' && userId) {
    const assignments = userAssignments[userId as keyof typeof userAssignments]
    if (assignments) {
      estimates = estimates.filter(estimate => assignments.estimates.includes(estimate.id))
    }
  }
  
  // TODO: Replace with Supabase query
  return Promise.resolve(estimates)
}

export const getProjects = async (userId?: string, userRole?: UserRole): Promise<Project[]> => {
  let projects = mockProjects
  
  // Apply role-based filtering
  if (userRole === 'sales' && userId) {
    const assignments = userAssignments[userId as keyof typeof userAssignments]
    if (assignments) {
      projects = projects.filter(project => assignments.projects.includes(project.id))
    }
  }
  
  // TODO: Replace with Supabase query
  return Promise.resolve(projects)
}

export const getTeamMembers = async (): Promise<TeamMember[]> => {
  // TODO: Replace with Supabase query
  return Promise.resolve(mockTeamMembers)
}

export const getServices = async (): Promise<Service[]> => {
  // TODO: Replace with Supabase query
  return Promise.resolve(mockServices)
}

export const getMaterials = async (): Promise<Material[]> => {
  // TODO: Replace with Supabase query
  return Promise.resolve(mockMaterials)
}

// CRUD operations - these will be replaced with Supabase mutations
export const createCustomer = async (customer: Customer): Promise<Customer> => {
  // TODO: Replace with Supabase insert
  return Promise.resolve(customer)
}

export const updateCustomer = async (id: string, customer: Partial<Customer>): Promise<Customer> => {
  // TODO: Replace with Supabase update
  return Promise.resolve(customer as Customer)
}

export const deleteCustomer = async (id: string): Promise<void> => {
  // TODO: Replace with Supabase delete
  return Promise.resolve()
}

// Similar CRUD operations for other entities...
// These will be implemented when needed
