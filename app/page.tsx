"use client"

import { AppLayout } from "@/components/app-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function Home() {
  const stats = {
    customers: 5, // 5 customers in the customers page
    totalEstimates: 5, // 5 estimates in the estimates page
    soldEstimates: 2, // 2 sold estimates
    followUpEstimates: 2, // 2 follow up estimates
    deadEstimates: 1, // 1 dead estimate
    totalRevenue: 52250, // Sum of sold estimates: $25,500 + $26,750
    projects: 5, // 5 projects in the projects page
    materials: 234,
    equipment: 18,
    quotes: 67,
  }

  const conversionRate = ((stats.soldEstimates / stats.totalEstimates) * 100).toFixed(1)

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-2">
        <div className="mb-4">
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-2 text-black">Dashboard</h1>
          <p className="text-base md:text-lg text-muted-foreground">Overview of your business metrics</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card className="border-2 border-black">
            <CardHeader className="text-center md:text-left">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-center md:justify-start gap-2">
                <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
                Total Customers
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center md:text-left">
              <div className="text-3xl font-bold text-black">{stats.customers}</div>
            </CardContent>
          </Card>

          <Card className="border-2 border-black">
            <CardHeader className="text-center md:text-left">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-center md:justify-start gap-2">
                <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                Total Estimates
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center md:text-left">
              <div className="text-3xl font-bold text-black">{stats.totalEstimates}</div>
            </CardContent>
          </Card>

          <Card className="border-2 border-black">
            <CardHeader className="text-center md:text-left">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-center md:justify-start gap-2">
                <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Total Revenue
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center md:text-left">
              <div className="text-3xl font-bold text-black">${stats.totalRevenue.toLocaleString()}</div>
            </CardContent>
          </Card>

          <Card className="border-2 border-black">
            <CardHeader className="text-center md:text-left">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-center md:justify-start gap-2">
                <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
                Conversion Rate
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center md:text-left">
              <div className="text-3xl font-bold text-black">{conversionRate}%</div>
            </CardContent>
          </Card>
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-4 text-black">Estimate Status</h2>
          <div className="grid grid-cols-3 gap-4">
            <Card className="border-2 border-black bg-green-50">
              <CardHeader className="text-center md:text-left">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-center md:justify-start gap-2">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  Sold
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center md:text-left">
                <div className="text-3xl font-bold text-green-600">{stats.soldEstimates}</div>
              </CardContent>
            </Card>

            <Card className="border-2 border-black bg-yellow-50">
              <CardHeader className="text-center md:text-left">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-center md:justify-start gap-2">
                  <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  Follow Up
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center md:text-left">
                <div className="text-3xl font-bold text-yellow-600">{stats.followUpEstimates}</div>
              </CardContent>
            </Card>

            <Card className="border-2 border-black bg-red-50">
              <CardHeader className="text-center md:text-left">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-center md:justify-start gap-2">
                  <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  Dead
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center md:text-left">
                <div className="text-3xl font-bold text-red-600">{stats.deadEstimates}</div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4 text-black">Other Modules</h2>
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="border-2 border-black">
              <CardHeader className="text-center md:text-left">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-center md:justify-start gap-2">
                  <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                  Projects
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center md:text-left">
                <div className="text-3xl font-bold text-black">{stats.projects}</div>
              </CardContent>
            </Card>

            <Card className="border-2 border-black">
              <CardHeader className="text-center md:text-left">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-center md:justify-start gap-2">
                  <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                    />
                  </svg>
                  Materials
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center md:text-left">
                <div className="text-3xl font-bold text-black">{stats.materials}</div>
              </CardContent>
            </Card>

            <Card className="border-2 border-black">
              <CardHeader className="text-center md:text-left">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-center md:justify-start gap-2">
                  <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
                    />
                  </svg>
                  Equipment
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center md:text-left">
                <div className="text-3xl font-bold text-black">{stats.equipment}</div>
              </CardContent>
            </Card>

            <Card className="border-2 border-black">
              <CardHeader className="text-center md:text-left">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-center md:justify-start gap-2">
                  <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  Quotes
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center md:text-left">
                <div className="text-3xl font-bold text-black">{stats.quotes}</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
