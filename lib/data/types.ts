export type Customer = {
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

export type Estimate = {
  estimate_id: string
  customer_name: string
  job_site: string
  estimate_date: string
  amount: string
  status: "Sold" | "Follow Up" | "Dead"
  dead_note: string
  sales_person: string
}

export type Project = {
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
  crew: string
}

export type TeamMember = {
  team_id: string
  name: string
  role: string
  department: string
  phone: string
  email: string
  hire_date: string
  status: "Active" | "On Leave" | "Inactive"
  specialty: string
  hourly_rate: string
}

export type Service = {
  service_id: string
  service_name: string
  service_division: string
  sales_unit: string
  price: string
}

export type Material = {
  material_id: string
  material_industry: string
  material_type: string
  description: string
  sales_unit: string
  package_type: string
  quantity_package: string
}
