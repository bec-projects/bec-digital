"use client"

import { useAuth } from "@/lib/auth-context"
import { getCustomers, getEstimates, getProjects, getTeamMembers, getServices, getMaterials } from "@/lib/data/data-service"
import { useEffect, useState } from "react"

export function useUserData() {
  const { user, isAuthenticated } = useAuth()
  const [customers, setCustomers] = useState([])
  const [estimates, setEstimates] = useState([])
  const [projects, setProjects] = useState([])
  const [teamMembers, setTeamMembers] = useState([])
  const [services, setServices] = useState([])
  const [materials, setMaterials] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setIsLoading(false)
      return
    }

    const loadData = async () => {
      try {
        setIsLoading(true)
        
        // Load data with role-based filtering
        const [customersData, estimatesData, projectsData, teamMembersData, servicesData, materialsData] = await Promise.all([
          getCustomers(user.id, user.role),
          getEstimates(user.id, user.role),
          getProjects(user.id, user.role),
          getTeamMembers(),
          getServices(),
          getMaterials()
        ])

        setCustomers(customersData)
        setEstimates(estimatesData)
        setProjects(projectsData)
        setTeamMembers(teamMembersData)
        setServices(servicesData)
        setMaterials(materialsData)
      } catch (error) {
        console.error('Error loading user data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [user, isAuthenticated])

  return {
    customers,
    estimates,
    projects,
    teamMembers,
    services,
    materials,
    isLoading,
    userRole: user?.role,
    userName: user?.name
  }
}
