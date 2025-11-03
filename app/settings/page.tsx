"use client"

import { useMemo, useState } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AppLayout } from "@/components/app-layout"
import { useAuth } from "@/lib/auth-context"

const allTabs = [
  { id: "profile", label: "My Profile", roles: ["admin", "manager", "sales"] },
  { id: "security", label: "Security", roles: ["admin", "manager", "sales"] },
  { id: "notifications", label: "Notifications", roles: ["admin", "manager", "sales"] },
  { id: "personalization", label: "Personalization", roles: ["admin", "manager", "sales"] },
  { id: "company", label: "Company", roles: ["admin", "manager"] },
  { id: "team", label: "Team & Roles", roles: ["admin", "manager"] },
  { id: "integrations", label: "Integrations", roles: ["admin"] },
]

interface NewUser {
  email: string
  name: string
  role: 'admin' | 'sales' | 'manager'
}

export default function SettingsPage() {
  const { user } = useAuth()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [showInviteDialog, setShowInviteDialog] = useState(false)
  const [newUser, setNewUser] = useState<NewUser>({ email: '', name: '', role: 'sales' })
  const [inviteLoading, setInviteLoading] = useState(false)
  const [inviteMessage, setInviteMessage] = useState('')

  const availableTabs = useMemo(() => {
    if (!user) return []
    return allTabs.filter(t => t.roles.includes(user.role))
  }, [user])

  const currentTab = useMemo(() => {
    const param = searchParams.get("tab") || availableTabs[0]?.id || "profile"
    return availableTabs.find(t => t.id === param)?.id || availableTabs[0]?.id || "profile"
  }, [searchParams, availableTabs])

  const setTab = (tabId: string) => {
    const sp = new URLSearchParams(Array.from(searchParams.entries()))
    sp.set("tab", tabId)
    router.replace(`/settings?${sp.toString()}`)
  }

  const inviteUser = async () => {
    if (!newUser.email || !newUser.name) {
      setInviteMessage('Please fill in all fields')
      return
    }

    setInviteLoading(true)
    setInviteMessage('')
    try {
      const response = await fetch('/api/users/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      })
      const data = await response.json()
      
      if (data.success) {
        setInviteMessage(data.message || 'User invited successfully! Invitation email sent.')
        setNewUser({ email: '', name: '', role: 'sales' })
        setTimeout(() => setShowInviteDialog(false), 2000)
      } else {
        setInviteMessage(`Error: ${data.error}`)
      }
    } catch (error) {
      setInviteMessage('Failed to invite user')
    } finally {
      setInviteLoading(false)
    }
  }

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-6">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">Settings</h1>
        <p className="text-muted-foreground mb-6">Manage your account and workspace preferences</p>

        {user ? (
          <Tabs value={currentTab} onValueChange={setTab}>
            <TabsList className="mb-4">
              {availableTabs.map(t => (
                <TabsTrigger key={t.id} value={t.id}>{t.label}</TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="profile">
              <Card>
                <CardHeader>
                  <CardTitle>My Profile</CardTitle>
                  <CardDescription>Basic info visible to your team</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium mb-1">Name</label>
                      <input defaultValue={user.name} className="w-full px-3 py-2 border rounded-md" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Phone</label>
                      <input placeholder="(555) 000-0000" className="w-full px-3 py-2 border rounded-md" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Timezone</label>
                      <select className="w-full px-3 py-2 border rounded-md">
                        <option>America/Los_Angeles</option>
                        <option>America/Denver</option>
                        <option>America/Chicago</option>
                        <option>America/New_York</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="security">
              <Card>
                <CardHeader>
                  <CardTitle>Security</CardTitle>
                  <CardDescription>Protect your account</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium mb-1">Password</label>
                      <button className="px-3 py-2 border rounded-md">Change password</button>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Two-factor authentication</label>
                      <button className="px-3 py-2 border rounded-md">Enable 2FA</button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notifications">
              <Card>
                <CardHeader>
                  <CardTitle>Notifications</CardTitle>
                  <CardDescription>Choose when we notify you</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3">
                      <input type="checkbox" defaultChecked />
                      <span>Email alerts</span>
                    </label>
                    <label className="flex items-center gap-3">
                      <input type="checkbox" />
                      <span>SMS alerts</span>
                    </label>
                    <label className="flex items-center gap-3">
                      <input type="checkbox" defaultChecked />
                      <span>In-app notifications</span>
                    </label>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="personalization">
              <Card>
                <CardHeader>
                  <CardTitle>Personalization</CardTitle>
                  <CardDescription>Theme and language</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium mb-1">Theme</label>
                      <select className="w-full px-3 py-2 border rounded-md">
                        <option>System</option>
                        <option>Light</option>
                        <option>Dark</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Language</label>
                      <select className="w-full px-3 py-2 border rounded-md">
                        <option>English</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="company">
              <Card>
                <CardHeader>
                  <CardTitle>Company</CardTitle>
                  <CardDescription>Workspace identity and policies</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium mb-1">Company name</label>
                      <input className="w-full px-3 py-2 border rounded-md" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Service areas</label>
                      <input className="w-full px-3 py-2 border rounded-md" placeholder="ZIPs or cities" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="team">
              <Card>
                <CardHeader>
                  <CardTitle>Team & Roles</CardTitle>
                  <CardDescription>Invite users and manage permissions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <button 
                      onClick={() => setShowInviteDialog(true)}
                      className="px-3 py-2 border rounded-md cursor-pointer"
                    >
                      Invite user
                    </button>
                    <div className="text-sm text-muted-foreground">Role templates: Admin, Manager, Sales, Crew</div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="integrations">
              <Card>
                <CardHeader>
                  <CardTitle>Integrations</CardTitle>
                  <CardDescription>Connect your tools</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="border rounded-md p-4">
                      <div className="font-medium mb-1">QuickBooks</div>
                      <button className="px-3 py-2 border rounded-md">Connect</button>
                    </div>
                    <div className="border rounded-md p-4">
                      <div className="font-medium mb-1">Google Calendar</div>
                      <button className="px-3 py-2 border rounded-md">Connect</button>
                    </div>
                    <div className="border rounded-md p-4">
                      <div className="font-medium mb-1">DocuSign</div>
                      <button className="px-3 py-2 border rounded-md">Connect</button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Sign in required</CardTitle>
              <CardDescription>Access Settings after logging in</CardDescription>
            </CardHeader>
          </Card>
        )}

        {/* Invite User Dialog */}
        <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
          <DialogContent>
            <DialogHeader className="mb-4">
              <DialogTitle>Invite User</DialogTitle>
              <DialogDescription>
                Send an invitation to add a new user to your workspace
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {inviteMessage && (
                <Alert>
                  <AlertDescription>{inviteMessage}</AlertDescription>
                </Alert>
              )}
              <div>
                <Label htmlFor="invite-email" className="mb-1 block">Email Address</Label>
                <Input
                  id="invite-email"
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="user@example.com"
                />
              </div>
              <div>
                <Label htmlFor="invite-name" className="mb-1 block">Full Name</Label>
                <Input
                  id="invite-name"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  placeholder="John Doe"
                />
              </div>
              <div>
                <Label htmlFor="invite-role" className="mb-1 block">Role</Label>
                <Select
                  value={newUser.role}
                  onValueChange={(value) => setNewUser({ ...newUser, role: value as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sales">Sales</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button 
                onClick={inviteUser} 
                disabled={inviteLoading || !newUser.email || !newUser.name}
                className="w-full"
              >
                {inviteLoading ? 'Sending Invitation...' : 'Send Invitation'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AppLayout>
  )
}
