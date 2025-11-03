"use client"

import { Header } from "@/components/header"
import { Sidebar } from "@/components/sidebar"
import { useState } from "react"
import { CustomModal } from "@/components/custom-modal"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

type Material = {
  material_id: string
  material_industry: string
  material_type: string
  description: string
  sales_unit: string
  package_type: string
  quantity_package: string
}

const initialMaterials: Material[] = [
  {
    material_id: "M001",
    material_industry: "Hardscape",
    material_type: "Base Material",
    description: "Type 2",
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M002",
    material_industry: "Hardscape",
    material_type: "Base Material",
    description: "Wash Concrete Sand",
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M003",
    material_industry: "Hardscape",
    material_type: "Base Material",
    description: "White Chad",
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M004",
    material_industry: "Hardscape",
    material_type: "Main Material",
    description: "Keystone Pavers 45mm",
    sales_unit: "Sqft",
    package_type: "Pallet",
    quantity_package: "",
  },
  {
    material_id: "M005",
    material_industry: "Hardscape",
    material_type: "Main Material",
    description: "Keystone Pavers 60mm",
    sales_unit: "Sqft",
    package_type: "Pallet",
    quantity_package: "",
  },
  {
    material_id: "M006",
    material_industry: "Hardscape",
    material_type: "Main Material",
    description: "Keystone Pavers 80mm",
    sales_unit: "Sqft",
    package_type: "Pallet",
    quantity_package: "",
  },
  {
    material_id: "M007",
    material_industry: "Hardscape",
    material_type: "Main Material",
    description: "Las Vegas Paver 45mm",
    sales_unit: "Sqft",
    package_type: "Pallet",
    quantity_package: "",
  },
  {
    material_id: "M008",
    material_industry: "Hardscape",
    material_type: "Main Material",
    description: "Las Vegas Paver 60mm",
    sales_unit: "Sqft",
    package_type: "Pallet",
    quantity_package: "",
  },
  {
    material_id: "M009",
    material_industry: "Hardscape",
    material_type: "Main Material",
    description: "Las Vegas Paver 80mm",
    sales_unit: "Sqft",
    package_type: "Pallet",
    quantity_package: "",
  },
  {
    material_id: "M010",
    material_industry: "Hardscape",
    material_type: "Main Material",
    description: "Belgard Paver 45mm",
    sales_unit: "Sqft",
    package_type: "Pallet",
    quantity_package: "",
  },
  {
    material_id: "M011",
    material_industry: "Hardscape",
    material_type: "Main Material",
    description: "Belgard Paver 60mm",
    sales_unit: "Sqft",
    package_type: "Pallet",
    quantity_package: "",
  },
  {
    material_id: "M012",
    material_industry: "Hardscape",
    material_type: "Main Material",
    description: "Belgard Paver 80mm",
    sales_unit: "Sqft",
    package_type: "Pallet",
    quantity_package: "",
  },
  {
    material_id: "M013",
    material_industry: "Hardscape",
    material_type: "Main Material",
    description: "Travertine",
    sales_unit: "Sqft",
    package_type: "Pallet",
    quantity_package: "",
  },
  {
    material_id: "M014",
    material_industry: "Hardscape",
    material_type: "Main Material",
    description: "Porcelain",
    sales_unit: "Sqft",
    package_type: "Pallet",
    quantity_package: "",
  },
  {
    material_id: "M015",
    material_industry: "Hardscape",
    material_type: "Main Material",
    description: "Turf",
    sales_unit: "Sqft",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M015",
    material_industry: "Hardscape",
    material_type: "Acessories",
    description: "Turf Nails 6 in. 50 lb.",
    sales_unit: "Box",
    package_type: "Box",
    quantity_package: "",
  },
  {
    material_id: "M016",
    material_industry: "Hardscape",
    material_type: "Finish Material",
    description: "Cement",
    sales_unit: "94 Lb",
    package_type: "Bag",
    quantity_package: "",
  },
  {
    material_id: "M017",
    material_industry: "Hardscape",
    material_type: "Finish Material",
    description: "Cement",
    sales_unit: "47 Lb",
    package_type: "Bag",
    quantity_package: "",
  },
  {
    material_id: "M018",
    material_industry: "Hardscape",
    material_type: "Finish Material",
    description: "Silica Sand",
    sales_unit: "100 Lb",
    package_type: "Bag",
    quantity_package: "",
  },
  {
    material_id: "M019",
    material_industry: "Hardscape",
    material_type: "Finish Material",
    description: "Polymeric Sand (pavers)",
    sales_unit: "50 Lb",
    package_type: "Bag",
    quantity_package: "",
  },
  {
    material_id: "M020",
    material_industry: "Hardscape",
    material_type: "Finish Material",
    description: "Polymeric Sand (porcelain)",
    sales_unit: "25 Lb",
    package_type: "Bag",
    quantity_package: "",
  },
  {
    material_id: "M021",
    material_industry: "Hardscape",
    material_type: "Finish Material",
    description: "Sealer",
    sales_unit: "5 GL",
    package_type: "Bucket",
    quantity_package: "",
  },
  {
    material_id: "M022",
    material_industry: "Hardscape",
    material_type: "Finish Material",
    description: "Sealer",
    sales_unit: "2 GL",
    package_type: "Bucket",
    quantity_package: "",
  },
  {
    material_id: "M023",
    material_industry: "Landscape",
    material_type: "Finish Material",
    description: "Red Chad",
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M024",
    material_industry: "Landscape",
    material_type: "Finish Material",
    description: "Gold Chad",
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M025",
    material_industry: "Hardscape",
    material_type: "Base Material",
    description: "Pea Gravel",
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M026",
    material_industry: "Landscape/Hardscape",
    material_type: "Finish Material",
    description: 'Decorative Rock 1/2"',
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M027",
    material_industry: "Landscape/Hardscape",
    material_type: "Finish Material",
    description: 'Decorative Rock 3/4"',
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M028",
    material_industry: "Landscape/Hardscape",
    material_type: "Finish Material",
    description: 'Decorative Rock 1"',
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M029",
    material_industry: "Landscape/Hardscape",
    material_type: "Finish Material",
    description: 'Decorative Rock 1"-4"',
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M030",
    material_industry: "Landscape/Hardscape",
    material_type: "Finish Material",
    description: 'Decorative Rock 1/2"-1-1/2"',
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M031",
    material_industry: "Landscape/Hardscape",
    material_type: "Finish Material",
    description: 'Mexican Beach Pebbles 1/2"x3/4"',
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M032",
    material_industry: "Landscape/Hardscape",
    material_type: "Finish Material",
    description: 'Mexican Beach Pebbles 1"x2"',
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M033",
    material_industry: "Landscape/Hardscape",
    material_type: "Finish Material",
    description: 'Mexican Beach Pebbles 2"x3"',
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M034",
    material_industry: "Landscape/Hardscape",
    material_type: "Finish Material",
    description: 'Nevada River Rock 1/2"',
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M035",
    material_industry: "Landscape/Hardscape",
    material_type: "Finish Material",
    description: 'Nevada River Rock 3/8"',
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M036",
    material_industry: "Landscape/Hardscape",
    material_type: "Finish Material",
    description: 'Arizona River Rock 3"-9"',
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M037",
    material_industry: "Landscape/Hardscape",
    material_type: "Finish Material",
    description: 'Arizona River Rock 3"x6"',
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M038",
    material_industry: "Landscape/Hardscape",
    material_type: "Finish Material",
    description: 'Arizona River Rock 3/8"',
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M039",
    material_industry: "Landscape/Hardscape",
    material_type: "Finish Material",
    description: 'Arizona River Rock 1/2"',
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M040",
    material_industry: "Landscape/Hardscape",
    material_type: "Finish Material",
    description: 'Arizona River Rock 3/4"',
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M041",
    material_industry: "Landscape/Hardscape",
    material_type: "Finish Material",
    description: 'Arizona River Rock 3/4"x1-1/2"',
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M042",
    material_industry: "Landscape/Hardscape",
    material_type: "Finish Material",
    description: 'Arizona River Rock 1"',
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M043",
    material_industry: "Landscape/Hardscape",
    material_type: "Finish Material",
    description: 'Arizona River Rock 1-1/2"',
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M044",
    material_industry: "Landscape/Hardscape",
    material_type: "Finish Material",
    description: 'Arizona River Rock 1-1/2"x3"',
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M045",
    material_industry: "Landscape/Hardscape",
    material_type: "Finish Material",
    description: "Bolder",
    sales_unit: "Lb",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M046",
    material_industry: "Landscape/Hardscape",
    material_type: "Finish Material",
    description: "Flag Stone",
    sales_unit: "Lb",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M046",
    material_industry: "Landscape/Hardscape",
    material_type: "Main Material",
    description: "Composite Benda Board",
    sales_unit: "Lb",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M047",
    material_industry: "Landscape",
    material_type: "Base Material",
    description: "Landscape Sand",
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M048",
    material_industry: "Landscape",
    material_type: "Base Material",
    description: "Top Soil",
    sales_unit: "Ton",
    package_type: "no package",
    quantity_package: "",
  },
  {
    material_id: "M049",
    material_industry: "Landscape",
    material_type: "Finish Material",
    description: "Plant - 1 Gallon",
    sales_unit: "Un",
    package_type: "Bucket",
    quantity_package: "",
  },
  {
    material_id: "M050",
    material_industry: "Landscape",
    material_type: "Finish Material",
    description: "Plant - 3 Gallon",
    sales_unit: "Un",
    package_type: "Bucket",
    quantity_package: "",
  },
  {
    material_id: "M051",
    material_industry: "Landscape",
    material_type: "Finish Material",
    description: "Plant - 5 Gallon",
    sales_unit: "Un",
    package_type: "Bucket",
    quantity_package: "",
  },
  {
    material_id: "M052",
    material_industry: "Landscape",
    material_type: "Finish Material",
    description: "Plant - 7 Gallon",
    sales_unit: "Un",
    package_type: "Bucket",
    quantity_package: "",
  },
  {
    material_id: "M053",
    material_industry: "Landscape",
    material_type: "Finish Material",
    description: "Plant - 15 Gallon",
    sales_unit: "Un",
    package_type: "Bucket",
    quantity_package: "",
  },
  {
    material_id: "M054",
    material_industry: "Landscape",
    material_type: "Finish Material",
    description: 'Plant - 24" Box (or 25 Gallon)',
    sales_unit: "Un",
    package_type: "Box",
    quantity_package: "",
  },
  {
    material_id: "M055",
    material_industry: "Landscape",
    material_type: "Finish Material",
    description: 'Plant - 36" Box',
    sales_unit: "Un",
    package_type: "Box",
    quantity_package: "",
  },
  {
    material_id: "M056",
    material_industry: "Landscape",
    material_type: "Finish Material",
    description: 'Plant - 48" Box',
    sales_unit: "Un",
    package_type: "Box",
    quantity_package: "",
  },
  {
    material_id: "M057",
    material_industry: "Landscape",
    material_type: "Finish Material",
    description: "Grass",
    sales_unit: "Sqft",
    package_type: "no package",
    quantity_package: "",
  },
]

export default function MaterialsPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [materials, setMaterials] = useState<Material[]>(initialMaterials)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null)
  const [sortColumn, setSortColumn] = useState<keyof Material | null>(null)
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")

  const [searchQuery, setSearchQuery] = useState("")

  const [columnWidths, setColumnWidths] = useState({
    material_id: 120,
    material_industry: 180,
    material_type: 150,
    description: 300,
    sales_unit: 120,
    package_type: 150,
    quantity_package: 150,
  })

  const [formData, setFormData] = useState<Material>({
    material_id: "",
    material_industry: "",
    material_type: "",
    description: "",
    sales_unit: "",
    package_type: "",
    quantity_package: "",
  })

  const handleSort = (column: keyof Material) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortColumn(column)
      setSortDirection("asc")
    }
  }

  const sortedMaterials = [...materials].sort((a, b) => {
    if (!sortColumn) return 0
    const aVal = a[sortColumn]
    const bVal = b[sortColumn]
    if (aVal < bVal) return sortDirection === "asc" ? -1 : 1
    if (aVal > bVal) return sortDirection === "asc" ? 1 : -1
    return 0
  })

  const filteredMaterials = sortedMaterials.filter((material) => {
    const searchLower = searchQuery.toLowerCase()
    return (
      material.material_id.toLowerCase().includes(searchLower) ||
      material.material_industry.toLowerCase().includes(searchLower) ||
      material.material_type.toLowerCase().includes(searchLower) ||
      material.description.toLowerCase().includes(searchLower) ||
      material.sales_unit.toLowerCase().includes(searchLower) ||
      material.package_type.toLowerCase().includes(searchLower)
    )
  })

  const handleAdd = () => {
    setEditingMaterial(null)
    setFormData({
      material_id: "",
      material_industry: "",
      material_type: "",
      description: "",
      sales_unit: "",
      package_type: "",
      quantity_package: "",
    })
    setIsModalOpen(true)
  }

  const handleEdit = (material: Material) => {
    setEditingMaterial(material)
    setFormData(material)
    setIsModalOpen(true)
  }

  const handleDelete = (materialId: string) => {
    setMaterials(materials.filter((m) => m.material_id !== materialId))
  }

  const handleSave = () => {
    if (editingMaterial) {
      setMaterials(materials.map((m) => (m.material_id === editingMaterial.material_id ? formData : m)))
    } else {
      // Ensure material_id is unique before adding
      if (materials.some((m) => m.material_id === formData.material_id)) {
        alert("Material ID already exists. Please choose a unique ID.")
        return
      }
      setMaterials([...materials, formData])
    }
    setIsModalOpen(false)
    // Reset form data after saving
    setFormData({
      material_id: "",
      material_industry: "",
      material_type: "",
      description: "",
      sales_unit: "",
      package_type: "",
      quantity_package: "",
    })
  }

  const handleResize = (column: keyof typeof columnWidths, delta: number) => {
    setColumnWidths((prev) => ({
      ...prev,
      [column]: Math.max(50, prev[column] + delta),
    }))
  }

  return (
    <div className="w-full min-h-screen border-2 border-black md:border-4 lg:border-[6px]">
      <Header onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />
      <div className="flex h-[calc(100vh-60px)]">
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-black">Material Management</h1>
              <button
                onClick={handleAdd}
                className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center hover:bg-gray-800 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                  placeholder="Search materials..."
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

            <div className="hidden md:block rounded-lg border-2 border-black overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50 hover:bg-gray-50">
                      <TableHead
                        className="cursor-pointer font-bold text-black border-r-2 border-black relative group"
                        style={{ width: columnWidths.material_id }}
                        onClick={() => handleSort("material_id")}
                      >
                        <div className="flex items-center justify-between">
                          Material ID
                          <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                        <div
                          className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-red-600"
                          onMouseDown={(e) => {
                            const startX = e.clientX
                            const handleMouseMove = (e: MouseEvent) => handleResize("material_id", e.clientX - startX)
                            const handleMouseUp = () => {
                              document.removeEventListener("mousemove", handleMouseMove)
                              document.removeEventListener("mouseup", handleMouseUp)
                            }
                            document.addEventListener("mousemove", handleMouseMove)
                            document.addEventListener("mouseup", handleMouseUp)
                          }}
                        />
                      </TableHead>
                      <TableHead
                        className="cursor-pointer font-bold text-black border-r-2 border-black relative group"
                        style={{ width: columnWidths.material_industry }}
                        onClick={() => handleSort("material_industry")}
                      >
                        <div className="flex items-center justify-between">
                          Material Industry
                          <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                        <div
                          className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-red-600"
                          onMouseDown={(e) => {
                            const startX = e.clientX
                            const handleMouseMove = (e: MouseEvent) =>
                              handleResize("material_industry", e.clientX - startX)
                            const handleMouseUp = () => {
                              document.removeEventListener("mousemove", handleMouseMove)
                              document.removeEventListener("mouseup", handleMouseUp)
                            }
                            document.addEventListener("mousemove", handleMouseMove)
                            document.addEventListener("mouseup", handleMouseUp)
                          }}
                        />
                      </TableHead>
                      <TableHead
                        className="cursor-pointer font-bold text-black border-r-2 border-black relative group"
                        style={{ width: columnWidths.material_type }}
                        onClick={() => handleSort("material_type")}
                      >
                        <div className="flex items-center justify-between">
                          Material Type
                          <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                        <div
                          className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-red-600"
                          onMouseDown={(e) => {
                            const startX = e.clientX
                            const handleMouseMove = (e: MouseEvent) => handleResize("material_type", e.clientX - startX)
                            const handleMouseUp = () => {
                              document.removeEventListener("mousemove", handleMouseMove)
                              document.removeEventListener("mouseup", handleMouseUp)
                            }
                            document.addEventListener("mousemove", handleMouseMove)
                            document.addEventListener("mouseup", handleMouseUp)
                          }}
                        />
                      </TableHead>
                      <TableHead
                        className="cursor-pointer font-bold text-black border-r-2 border-black relative group"
                        style={{ width: columnWidths.description }}
                        onClick={() => handleSort("description")}
                      >
                        <div className="flex items-center justify-between">
                          Material Description
                          <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                        <div
                          className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-red-600"
                          onMouseDown={(e) => {
                            const startX = e.clientX
                            const handleMouseMove = (e: MouseEvent) => handleResize("description", e.clientX - startX)
                            const handleMouseUp = () => {
                              document.removeEventListener("mousemove", handleMouseMove)
                              document.removeEventListener("mouseup", handleMouseUp)
                            }
                            document.addEventListener("mousemove", handleMouseMove)
                            document.addEventListener("mouseup", handleMouseUp)
                          }}
                        />
                      </TableHead>
                      <TableHead
                        className="cursor-pointer font-bold text-black border-r-2 border-black relative group"
                        style={{ width: columnWidths.sales_unit }}
                        onClick={() => handleSort("sales_unit")}
                      >
                        <div className="flex items-center justify-between">
                          Sales Unit
                          <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                        <div
                          className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-red-600"
                          onMouseDown={(e) => {
                            const startX = e.clientX
                            const handleMouseMove = (e: MouseEvent) => handleResize("sales_unit", e.clientX - startX)
                            const handleMouseUp = () => {
                              document.removeEventListener("mousemove", handleMouseMove)
                              document.removeEventListener("mouseup", handleMouseUp)
                            }
                            document.addEventListener("mousemove", handleMouseMove)
                            document.addEventListener("mouseup", handleMouseUp)
                          }}
                        />
                      </TableHead>
                      <TableHead
                        className="cursor-pointer font-bold text-black border-r-2 border-black relative group"
                        style={{ width: columnWidths.package_type }}
                        onClick={() => handleSort("package_type")}
                      >
                        <div className="flex items-center justify-between">
                          Package Type
                          <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                        <div
                          className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-red-600"
                          onMouseDown={(e) => {
                            const startX = e.clientX
                            const handleMouseMove = (e: MouseEvent) => handleResize("package_type", e.clientX - startX)
                            const handleMouseUp = () => {
                              document.removeEventListener("mousemove", handleMouseMove)
                              document.removeEventListener("mouseup", handleMouseUp)
                            }
                            document.addEventListener("mousemove", handleMouseMove)
                            document.addEventListener("mouseup", handleMouseUp)
                          }}
                        />
                      </TableHead>
                      <TableHead
                        className="cursor-pointer font-bold text-black border-r-2 border-black relative group"
                        style={{ width: columnWidths.quantity_package }}
                        onClick={() => handleSort("quantity_package")}
                      >
                        <div className="flex items-center justify-between">
                          Quantity Package
                          <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                        <div
                          className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-red-600"
                          onMouseDown={(e) => {
                            const startX = e.clientX
                            const handleMouseMove = (e: MouseEvent) =>
                              handleResize("quantity_package", e.clientX - startX)
                            const handleMouseUp = () => {
                              document.removeEventListener("mousemove", handleMouseMove)
                              document.removeEventListener("mouseup", handleMouseUp)
                            }
                            document.addEventListener("mousemove", handleMouseMove)
                            document.addEventListener("mouseup", handleMouseUp)
                          }}
                        />
                      </TableHead>
                      <TableHead className="font-bold text-black sticky right-0 bg-gray-50">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMaterials.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                          No materials found matching your search.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredMaterials.map((material, index) => (
                        <TableRow 
                          key={`${material.material_id}-${index}`} 
                          className="hover:bg-gray-50 cursor-pointer"
                          onClick={() => handleEdit(material)}
                        >
                          <TableCell className="border-r-2 border-black">{material.material_id}</TableCell>
                          <TableCell className="border-r-2 border-black">{material.material_industry}</TableCell>
                          <TableCell className="border-r-2 border-black">{material.material_type}</TableCell>
                          <TableCell className="border-r-2 border-black">{material.description}</TableCell>
                          <TableCell className="border-r-2 border-black">{material.sales_unit}</TableCell>
                          <TableCell className="border-r-2 border-black">{material.package_type}</TableCell>
                          <TableCell className="border-r-2 border-black">{material.quantity_package}</TableCell>
                          <TableCell 
                            className="sticky right-0 bg-white"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
                                  </svg>
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleEdit(material)}>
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
                                  onClick={() => handleDelete(material.material_id)}
                                  className="text-red-600"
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
            </div>

            <div className="md:hidden space-y-4">
              {filteredMaterials.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No materials found matching your search.</div>
              ) : (
                filteredMaterials.map((material, index) => (
                  <div
                    key={`${material.material_id}-${index}`}
                    className="border-2 border-black rounded-lg p-4 bg-white"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="font-bold text-lg">{material.material_id}</div>
                        <div className="text-sm text-gray-600">{material.description}</div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
                            </svg>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(material)}>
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
                          <DropdownMenuItem onClick={() => handleDelete(material.material_id)} className="text-red-600">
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
                      <div className="flex justify-between">
                        <span className="text-gray-600">Industry:</span>
                        <span className="font-medium">{material.material_industry}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Type:</span>
                        <span className="font-medium">{material.material_type}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Sales Unit:</span>
                        <span className="font-medium">{material.sales_unit}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Package Type:</span>
                        <span className="font-medium">{material.package_type}</span>
                      </div>
                      {material.quantity_package && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Quantity Package:</span>
                          <span className="font-medium">{material.quantity_package}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      </div>

      <CustomModal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingMaterial ? "Edit Material" : "Add Material"}
        onSave={handleSave}
      >
        <Accordion type="multiple" className="w-full space-y-4">
          <AccordionItem value="basic-info" className="border-2 border-black rounded-lg">
            <AccordionTrigger className="px-4 text-lg font-semibold hover:no-underline [&>svg]:hidden cursor-pointer">
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                    />
                  </svg>
                  <span>Material Information</span>
                </div>
                <div className="w-6 h-6 bg-black rounded-full flex items-center justify-center transition-transform duration-200">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 pt-4 pb-4">
              <div className="space-y-4">
                <div>
                  <label className="block text-lg font-semibold mb-2">Material ID</label>
                  <input
                    type="text"
                    value={formData.material_id}
                    onChange={(e) => setFormData({ ...formData, material_id: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md"
                    placeholder="M001"
                  />
                </div>
                <div>
                  <label className="block text-lg font-semibold mb-2">Material Industry</label>
                  <input
                    type="text"
                    value={formData.material_industry}
                    onChange={(e) => setFormData({ ...formData, material_industry: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md"
                    placeholder="Hardscape"
                  />
                </div>
                <div>
                  <label className="block text-lg font-semibold mb-2">Material Type</label>
                  <input
                    type="text"
                    value={formData.material_type}
                    onChange={(e) => setFormData({ ...formData, material_type: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md"
                    placeholder="Base Material"
                  />
                </div>
                <div>
                  <label className="block text-lg font-semibold mb-2">Material Description</label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md"
                    placeholder="Type 2"
                  />
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="packaging" className="border-2 border-black rounded-lg">
            <AccordionTrigger className="px-4 text-lg font-semibold hover:no-underline [&>svg]:hidden cursor-pointer">
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                    />
                  </svg>
                  <span>Sales & Packaging</span>
                </div>
                <div className="w-6 h-6 bg-black rounded-full flex items-center justify-center transition-transform duration-200">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-4 pt-4 pb-4">
              <div className="space-y-4">
                <div>
                  <label className="block text-lg font-semibold mb-2">Sales Unit</label>
                  <input
                    type="text"
                    value={formData.sales_unit}
                    onChange={(e) => setFormData({ ...formData, sales_unit: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md"
                    placeholder="Ton"
                  />
                </div>
                <div>
                  <label className="block text-lg font-semibold mb-2">Package Type</label>
                  <input
                    type="text"
                    value={formData.package_type}
                    onChange={(e) => setFormData({ ...formData, package_type: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md"
                    placeholder="no package"
                  />
                </div>
                <div>
                  <label className="block text-lg font-semibold mb-2">Quantity Package</label>
                  <input
                    type="text"
                    value={formData.quantity_package}
                    onChange={(e) => setFormData({ ...formData, quantity_package: e.target.value })}
                    className="w-full px-3 py-3 border-2 border-black rounded-md"
                    placeholder=""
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
