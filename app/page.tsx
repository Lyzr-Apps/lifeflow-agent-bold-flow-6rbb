'use client'

import React, { useState, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { FiActivity, FiLayout, FiCalendar, FiBarChart2, FiSettings, FiMenu, FiX } from 'react-icons/fi'

import DashboardSection from './sections/DashboardSection'
import DailyPlanSection from './sections/DailyPlanSection'
import InsightsSection from './sections/InsightsSection'
import SettingsSection from './sections/SettingsSection'

// --- Agent IDs ---
const MANAGER_AGENT_ID = '69a292c9dd5a942ec2a6e728'
const TASK_EXECUTION_AGENT_ID = '69a292dd00b22915dd81e1f4'

const AGENTS = [
  { id: '69a292c9dd5a942ec2a6e728', name: 'Life Optimization Manager', purpose: 'Coordinates sub-agents into unified daily plan' },
  { id: '69a292addd5a942ec2a6e724', name: 'Time Optimization Agent', purpose: 'Schedule analysis & rearrangement' },
  { id: '69a29296dd5a942ec2a6e720', name: 'Health & Energy Agent', purpose: 'Wellness breaks & energy management' },
  { id: '69a2929642fb78f6798a6c10', name: 'Decision Support Agent', purpose: 'Task ranking by effectiveness' },
  { id: '69a292dd00b22915dd81e1f4', name: 'Task Execution Agent', purpose: 'Executes approved actions (email, calendar)' },
]

// --- Navigation ---
type PageView = 'dashboard' | 'plan' | 'insights' | 'settings'

const NAV_ITEMS: { id: PageView; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <FiLayout className="h-4 w-4" /> },
  { id: 'plan', label: 'Daily Plan', icon: <FiCalendar className="h-4 w-4" /> },
  { id: 'insights', label: 'Insights', icon: <FiBarChart2 className="h-4 w-4" /> },
  { id: 'settings', label: 'Settings', icon: <FiSettings className="h-4 w-4" /> },
]

// --- Response Parser ---
function parseManagerResponse(result: any) {
  if (result?.response?.result) {
    const data = result.response.result
    if (data.daily_plan_summary || data.optimized_timeline || data.task_rankings || data.productivity_score !== undefined) {
      return data
    }
    if (data.result) return data.result
  }
  if (result?.raw_response) {
    try { return JSON.parse(result.raw_response) } catch { /* ignore */ }
  }
  return null
}

function parseExecutionResponse(result: any) {
  if (result?.response?.result) {
    const data = result.response.result
    if (data.execution_summary || data.actions_completed || data.total_actions !== undefined) {
      return data
    }
    if (data.result) return data.result
  }
  return null
}

// --- Greeting ---
function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good Morning'
  if (hour < 17) return 'Good Afternoon'
  return 'Good Evening'
}

function getFormattedDate(): string {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
}

// --- Error Boundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Main Page ---
export default function Page() {
  const [activePage, setActivePage] = useState<PageView>('dashboard')
  const [dailyPlan, setDailyPlan] = useState<any>(null)
  const [isOptimizing, setIsOptimizing] = useState(false)
  const [executionResult, setExecutionResult] = useState<any>(null)
  const [isExecuting, setIsExecuting] = useState(false)
  const [useSampleData, setUseSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [greeting, setGreeting] = useState('')
  const [formattedDate, setFormattedDate] = useState('')

  useEffect(() => {
    setGreeting(getGreeting())
    setFormattedDate(getFormattedDate())
  }, [])

  // --- Optimize My Day Handler ---
  const handleOptimize = async (data: { sleepHours: number; energyLevel: number; mood: string; priorityNotes: string }) => {
    setIsOptimizing(true)
    setErrorMessage(null)
    setActiveAgentId(MANAGER_AGENT_ID)
    setExecutionResult(null)

    let settings = { workStart: '08:00', workEnd: '17:00', breakFrequency: '60', breakDuration: [15] }
    try {
      const stored = localStorage.getItem('lifeflow_settings')
      if (stored) settings = { ...settings, ...JSON.parse(stored) }
    } catch { /* ignore */ }

    const message = `Daily check-in data:
- Sleep hours: ${data.sleepHours}
- Energy level: ${data.energyLevel}/10
- Mood: ${data.mood}
- Priority tasks and notes: ${data.priorityNotes || 'No specific tasks listed'}
- Current date and time: ${new Date().toLocaleString()}
- Work hours: ${settings.workStart} to ${settings.workEnd}
- Preferred break frequency: every ${settings.breakFrequency} minutes
- Preferred break duration: ${settings.breakDuration[0]} minutes

Please optimize my day based on this information.`

    try {
      const result = await callAIAgent(message, MANAGER_AGENT_ID)
      if (result.success) {
        const parsed = parseManagerResponse(result)
        if (parsed) {
          setDailyPlan(parsed)
          try {
            const historyRaw = localStorage.getItem('lifeflow_history')
            const history = historyRaw ? JSON.parse(historyRaw) : []
            if (Array.isArray(history)) {
              const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
              history.push({
                day: dayNames[new Date().getDay()],
                score: parsed.productivity_score ?? 0,
                timestamp: Date.now(),
              })
              localStorage.setItem('lifeflow_history', JSON.stringify(history.slice(-30)))
            }
          } catch { /* ignore */ }
          setActivePage('plan')
        } else {
          setErrorMessage('Could not parse the optimization response. Please try again.')
        }
      } else {
        setErrorMessage(result.error ?? 'Failed to optimize. Please try again.')
      }
    } catch {
      setErrorMessage('Network error. Please check your connection and try again.')
    } finally {
      setIsOptimizing(false)
      setActiveAgentId(null)
    }
  }

  // --- Execute Actions Handler ---
  const handleExecute = async (selectedActions: any[], recipientEmail: string, eventDetails: string) => {
    if (selectedActions.length === 0) return
    setIsExecuting(true)
    setErrorMessage(null)
    setActiveAgentId(TASK_EXECUTION_AGENT_ID)

    const message = `Execute the following approved actions:
${selectedActions.map((a: any, i: number) => `${i + 1}. ${a?.action_type ?? 'action'}: ${a?.description ?? ''} - ${a?.details ?? ''}`).join('\n')}

Additional context:
- Recipient email: ${recipientEmail || 'Not specified'}
- Event details: ${eventDetails || 'Use defaults from plan'}
- Current date/time: ${new Date().toLocaleString()}`

    try {
      const result = await callAIAgent(message, TASK_EXECUTION_AGENT_ID)
      if (result.success) {
        const parsed = parseExecutionResponse(result)
        if (parsed) {
          setExecutionResult(parsed)
        } else {
          setErrorMessage('Could not parse execution response.')
        }
      } else {
        setErrorMessage(result.error ?? 'Execution failed. Please try again.')
      }
    } catch {
      setErrorMessage('Network error during execution.')
    } finally {
      setIsExecuting(false)
      setActiveAgentId(null)
    }
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* Mobile Overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Sidebar */}
        <aside className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border flex flex-col transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto",
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}>
          {/* Logo */}
          <div className="p-5 border-b border-border">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center">
                <FiActivity className="h-4 w-4 text-white" />
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight">LifeFlow AI</h1>
                <p className="text-xs text-muted-foreground">Life Optimization</p>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 p-3 space-y-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => { setActivePage(item.id); setSidebarOpen(false) }}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  activePage === item.id
                    ? 'bg-emerald-600/15 text-emerald-400'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                )}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>

          {/* Agent Status */}
          <div className="p-4 border-t border-border">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">AI Agents</p>
            <div className="space-y-2">
              {AGENTS.map((agent) => (
                <div key={agent.id} className="flex items-center gap-2">
                  <div className={cn(
                    "w-1.5 h-1.5 rounded-full shrink-0",
                    activeAgentId === agent.id ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'
                  )} />
                  <span className="text-xs text-muted-foreground truncate">{agent.name}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 flex flex-col">
          {/* Header */}
          <header className="sticky top-0 z-30 bg-card/80 backdrop-blur-sm border-b border-border px-4 lg:px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="sm" className="lg:hidden" onClick={() => setSidebarOpen(!sidebarOpen)}>
                  {sidebarOpen ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
                </Button>
                <div>
                  <p className="text-sm font-medium">{greeting}</p>
                  <p className="text-xs text-muted-foreground">{formattedDate}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                {activeAgentId && (
                  <Badge variant="outline" className="text-xs text-amber-400 border-amber-500/30 animate-pulse">
                    Processing...
                  </Badge>
                )}
                <div className="flex items-center gap-2">
                  <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
                  <Switch id="sample-toggle" checked={useSampleData} onCheckedChange={setUseSampleData} />
                </div>
              </div>
            </div>
          </header>

          {/* Error Banner */}
          {errorMessage && (
            <div className="mx-4 lg:mx-6 mt-4 p-3 rounded-lg bg-destructive/10 border border-destructive/30 flex items-center justify-between">
              <p className="text-sm text-red-400">{errorMessage}</p>
              <Button variant="ghost" size="sm" className="text-red-400 hover:text-red-300 text-xs" onClick={() => setErrorMessage(null)}>Dismiss</Button>
            </div>
          )}

          {/* Page Content */}
          <div className="flex-1 p-4 lg:p-6 overflow-y-auto">
            {activePage === 'dashboard' && (
              <DashboardSection
                dailyPlan={dailyPlan}
                isOptimizing={isOptimizing}
                onOptimize={handleOptimize}
                useSampleData={useSampleData}
              />
            )}
            {activePage === 'plan' && (
              <DailyPlanSection
                dailyPlan={dailyPlan}
                executionResult={executionResult}
                isExecuting={isExecuting}
                onExecute={handleExecute}
                useSampleData={useSampleData}
              />
            )}
            {activePage === 'insights' && (
              <InsightsSection useSampleData={useSampleData} />
            )}
            {activePage === 'settings' && (
              <SettingsSection useSampleData={useSampleData} />
            )}
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
