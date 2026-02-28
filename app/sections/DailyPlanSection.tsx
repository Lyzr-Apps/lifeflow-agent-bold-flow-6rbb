'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { FiCalendar, FiCheckCircle, FiAlertCircle, FiClock, FiZap, FiHeart, FiDroplet, FiCoffee, FiSend, FiTarget } from 'react-icons/fi'

interface TimelineItem {
  time_slot?: string
  activity?: string
  type?: string
  source_agent?: string
  priority?: string
  notes?: string
}

interface WellnessItem {
  time?: string
  activity?: string
  duration?: string
  reason?: string
}

interface TaskRanking {
  rank?: number
  task?: string
  effectiveness_percent?: number
  recommended_time?: string
  cognitive_load?: string
}

interface ActionItem {
  action_type?: string
  description?: string
  details?: string
  requires_approval?: boolean
}

interface ExecutionResult {
  execution_summary?: string
  actions_completed?: Array<{ action_type?: string; description?: string; status?: string; details?: string; error_message?: string }>
  total_actions?: number
  successful_actions?: number
  failed_actions?: number
  pending_actions?: number
}

interface DailyPlanSectionProps {
  dailyPlan: {
    daily_plan_summary?: string
    productivity_score?: number
    optimized_timeline?: TimelineItem[]
    wellness_insertions?: WellnessItem[]
    task_rankings?: TaskRanking[]
    action_items?: ActionItem[]
    energy_forecast?: string
    key_recommendations?: string[]
  } | null
  executionResult: ExecutionResult | null
  isExecuting: boolean
  onExecute: (selectedActions: ActionItem[], recipientEmail: string, eventDetails: string) => void
  useSampleData: boolean
}

const SAMPLE_PLAN = {
  daily_plan_summary: 'Your day is optimized for peak productivity with strategic wellness breaks. Focus blocks are aligned with your morning energy peak.',
  productivity_score: 87,
  optimized_timeline: [
    { time_slot: '8:00 - 9:00 AM', activity: 'Morning Review & Planning', type: 'Routine', source_agent: 'Time Agent', priority: 'Medium', notes: 'Set daily intentions' },
    { time_slot: '9:00 - 11:30 AM', activity: 'Deep Focus: Project Proposal', type: 'Focus', source_agent: 'Decision Agent', priority: 'High', notes: 'Peak cognitive window' },
    { time_slot: '11:30 - 12:00 PM', activity: 'Stretch & Walk Break', type: 'Wellness', source_agent: 'Health Agent', priority: 'Medium', notes: 'Movement break' },
    { time_slot: '12:00 - 1:00 PM', activity: 'Lunch Break', type: 'Wellness', source_agent: 'Health Agent', priority: 'High', notes: 'Balanced meal recommended' },
    { time_slot: '1:00 - 2:30 PM', activity: 'Team Standup & Emails', type: 'Meeting', source_agent: 'Time Agent', priority: 'Medium', notes: 'Collaborative tasks' },
    { time_slot: '2:30 - 4:00 PM', activity: 'Code Review & Documentation', type: 'Task', source_agent: 'Decision Agent', priority: 'Medium', notes: 'Moderate focus tasks' },
    { time_slot: '4:00 - 4:15 PM', activity: 'Afternoon Tea Break', type: 'Wellness', source_agent: 'Health Agent', priority: 'Low', notes: 'Hydration & reset' },
    { time_slot: '4:15 - 5:30 PM', activity: 'Admin & Wrap-up', type: 'Task', source_agent: 'Time Agent', priority: 'Low', notes: 'End-of-day review' },
  ],
  wellness_insertions: [
    { time: '10:00 AM', activity: 'Hydration reminder', duration: '2 min', reason: 'Maintain focus & hydration' },
    { time: '11:30 AM', activity: 'Stretch & Walk', duration: '15 min', reason: 'Prevent posture fatigue' },
    { time: '2:00 PM', activity: 'Deep breathing', duration: '5 min', reason: 'Post-lunch energy boost' },
    { time: '4:00 PM', activity: 'Herbal tea break', duration: '10 min', reason: 'Afternoon recharge' },
  ],
  task_rankings: [
    { rank: 1, task: 'Project Proposal Draft', effectiveness_percent: 92, recommended_time: '9:00 AM', cognitive_load: 'High' },
    { rank: 2, task: 'Code Review', effectiveness_percent: 78, recommended_time: '2:30 PM', cognitive_load: 'Medium' },
    { rank: 3, task: 'Email Responses', effectiveness_percent: 65, recommended_time: '1:00 PM', cognitive_load: 'Low' },
    { rank: 4, task: 'Documentation Update', effectiveness_percent: 58, recommended_time: '3:30 PM', cognitive_load: 'Low' },
  ],
  action_items: [
    { action_type: 'calendar_event', description: 'Block 9-11:30 AM for deep focus', details: 'Create calendar event for Project Proposal focus time', requires_approval: true },
    { action_type: 'email', description: 'Send daily agenda to team', details: 'Send morning agenda email summarizing today\'s plan', requires_approval: true },
    { action_type: 'calendar_event', description: 'Schedule afternoon break', details: 'Add 4:00 PM tea break to calendar', requires_approval: false },
  ],
  energy_forecast: 'High energy 8-11 AM, moderate 1-3 PM, low after 4 PM. Front-load complex work.',
  key_recommendations: ['Start with your hardest task during peak energy', 'Take micro-breaks every 90 minutes', 'Stay hydrated - aim for 8 glasses today', 'End with a 5-min reflection'],
}

function getTypeColor(type?: string): string {
  switch (type?.toLowerCase()) {
    case 'focus': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
    case 'meeting': return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
    case 'wellness': return 'bg-teal-500/20 text-teal-400 border-teal-500/30'
    case 'routine': return 'bg-amber-500/20 text-amber-400 border-amber-500/30'
    case 'task': return 'bg-violet-500/20 text-violet-400 border-violet-500/30'
    default: return 'bg-muted text-muted-foreground border-border'
  }
}

function getLoadColor(load?: string): string {
  switch (load?.toLowerCase()) {
    case 'high': return 'text-red-400'
    case 'medium': return 'text-yellow-400'
    case 'low': return 'text-emerald-400'
    default: return 'text-muted-foreground'
  }
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm text-muted-foreground">{line.slice(2)}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm text-muted-foreground">{line}</p>
      })}
    </div>
  )
}

export default function DailyPlanSection({ dailyPlan, executionResult, isExecuting, onExecute, useSampleData }: DailyPlanSectionProps) {
  const plan = useSampleData ? SAMPLE_PLAN : dailyPlan
  const [checkedActions, setCheckedActions] = useState<Record<string, boolean>>({})
  const [recipientEmail, setRecipientEmail] = useState('')
  const [eventDetails, setEventDetails] = useState('')
  const [dismissedWellness, setDismissedWellness] = useState<Record<number, boolean>>({})

  if (!plan) {
    return (
      <Card className="border-border bg-card shadow-lg">
        <CardContent className="py-16 text-center">
          <FiCalendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Plan Generated Yet</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">Go to the Dashboard and complete your daily check-in to generate an AI-optimized plan for your day.</p>
        </CardContent>
      </Card>
    )
  }

  const timeline = Array.isArray(plan?.optimized_timeline) ? plan.optimized_timeline : []
  const wellness = Array.isArray(plan?.wellness_insertions) ? plan.wellness_insertions : []
  const tasks = Array.isArray(plan?.task_rankings) ? plan.task_rankings : []
  const actions = Array.isArray(plan?.action_items) ? plan.action_items : []
  const recommendations = Array.isArray(plan?.key_recommendations) ? plan.key_recommendations : []
  const execActions = Array.isArray(executionResult?.actions_completed) ? executionResult.actions_completed : []

  const toggleAction = (desc: string) => {
    setCheckedActions(prev => ({ ...prev, [desc]: !prev[desc] }))
  }

  const selectedActions = actions.filter(a => checkedActions[a.description ?? ''])
  const hasEmailAction = selectedActions.some(a => (a.action_type ?? '').toLowerCase().includes('email'))
  const hasCalendarAction = selectedActions.some(a => (a.action_type ?? '').toLowerCase().includes('calendar'))

  return (
    <ScrollArea className="h-full">
      <div className="space-y-6 pb-32">
        {/* Summary Card */}
        <Card className="border-border bg-card shadow-lg">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <h3 className="font-semibold text-base mb-2">Daily Plan Summary</h3>
                {renderMarkdown(plan?.daily_plan_summary ?? '')}
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Score</p>
                <p className="text-3xl font-bold text-emerald-400">{plan?.productivity_score ?? 0}</p>
              </div>
            </div>
            {plan?.energy_forecast && (
              <div className="mt-4 p-3 rounded-lg bg-secondary/50 border border-border">
                <p className="text-xs font-medium text-emerald-400 mb-1 flex items-center gap-1"><FiZap className="h-3 w-3" /> Energy Forecast</p>
                <p className="text-sm text-muted-foreground">{plan.energy_forecast}</p>
              </div>
            )}
            {recommendations.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {recommendations.map((rec, i) => (
                  <Badge key={i} variant="outline" className="text-xs border-emerald-500/30 text-emerald-400">{rec}</Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Optimized Schedule Timeline */}
        <Card className="border-border bg-card shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <FiClock className="h-4 w-4 text-emerald-400" />
              Optimized Schedule
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {timeline.map((item, i) => (
                <div key={i} className="flex items-start gap-4 py-3 group hover:bg-secondary/30 rounded-lg px-2 -mx-2 transition-colors">
                  <div className="flex flex-col items-center pt-1">
                    <div className={`w-3 h-3 rounded-full border-2 ${item?.type === 'Focus' ? 'bg-emerald-400 border-emerald-400' : item?.type === 'Meeting' ? 'bg-blue-400 border-blue-400' : item?.type === 'Wellness' ? 'bg-teal-400 border-teal-400' : 'bg-violet-400 border-violet-400'}`} />
                    {i < timeline.length - 1 && <div className="w-px flex-1 min-h-[2rem] bg-border mt-1" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-sm text-foreground">{item?.activity ?? 'Activity'}</p>
                      <Badge variant="outline" className={`text-xs ${getTypeColor(item?.type)}`}>{item?.type ?? 'Task'}</Badge>
                      {item?.priority === 'High' && <Badge className="bg-emerald-600 text-white text-xs">High</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{item?.time_slot ?? ''}</p>
                    {item?.notes && <p className="text-xs text-muted-foreground mt-1 italic">{item.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Wellness Plan */}
        {wellness.length > 0 && (
          <Card className="border-border bg-card shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <FiHeart className="h-4 w-4 text-teal-400" />
                Wellness Breaks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {wellness.map((item, i) => (
                  !dismissedWellness[i] && (
                    <div key={i} className="p-3 rounded-lg bg-secondary/50 border border-border flex items-start justify-between gap-2">
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5">
                          {(item?.activity ?? '').toLowerCase().includes('hydra') || (item?.activity ?? '').toLowerCase().includes('water') ? (
                            <FiDroplet className="h-4 w-4 text-blue-400" />
                          ) : (item?.activity ?? '').toLowerCase().includes('tea') || (item?.activity ?? '').toLowerCase().includes('coffee') ? (
                            <FiCoffee className="h-4 w-4 text-amber-400" />
                          ) : (
                            <FiHeart className="h-4 w-4 text-teal-400" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{item?.activity ?? 'Break'}</p>
                          <p className="text-xs text-muted-foreground">{item?.time ?? ''} {item?.duration ? `(${item.duration})` : ''}</p>
                          {item?.reason && <p className="text-xs text-muted-foreground mt-0.5">{item.reason}</p>}
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" className="text-xs text-muted-foreground hover:text-foreground shrink-0 h-7" onClick={() => setDismissedWellness(prev => ({ ...prev, [i]: true }))}>Dismiss</Button>
                    </div>
                  )
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Task Priority Ranking */}
        {tasks.length > 0 && (
          <Card className="border-border bg-card shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <FiTarget className="h-4 w-4 text-emerald-400" />
                Task Priority Ranking
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {tasks.map((task, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 rounded-lg bg-secondary/30 border border-border">
                    <div className="w-8 h-8 rounded-full bg-emerald-600/20 flex items-center justify-center text-emerald-400 font-bold text-sm shrink-0">{task?.rank ?? i + 1}</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{task?.task ?? 'Task'}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-muted-foreground">{task?.recommended_time ?? ''}</span>
                        <span className={`text-xs font-medium ${getLoadColor(task?.cognitive_load)}`}>{task?.cognitive_load ?? ''} Load</span>
                      </div>
                    </div>
                    <div className="shrink-0 w-32">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-muted-foreground">Effectiveness</span>
                        <span className="text-xs font-semibold text-emerald-400">{task?.effectiveness_percent ?? 0}%</span>
                      </div>
                      <Progress value={task?.effectiveness_percent ?? 0} className="h-1.5" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Execution Result */}
        {executionResult && (
          <Card className="border-emerald-500/30 bg-card shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <FiCheckCircle className="h-4 w-4 text-emerald-400" />
                Execution Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              {executionResult?.execution_summary && <p className="text-sm text-muted-foreground mb-4">{executionResult.execution_summary}</p>}
              <div className="grid grid-cols-4 gap-3 mb-4">
                <div className="text-center p-2 rounded bg-secondary/50">
                  <p className="text-lg font-bold">{executionResult?.total_actions ?? 0}</p>
                  <p className="text-xs text-muted-foreground">Total</p>
                </div>
                <div className="text-center p-2 rounded bg-emerald-500/10">
                  <p className="text-lg font-bold text-emerald-400">{executionResult?.successful_actions ?? 0}</p>
                  <p className="text-xs text-muted-foreground">Success</p>
                </div>
                <div className="text-center p-2 rounded bg-red-500/10">
                  <p className="text-lg font-bold text-red-400">{executionResult?.failed_actions ?? 0}</p>
                  <p className="text-xs text-muted-foreground">Failed</p>
                </div>
                <div className="text-center p-2 rounded bg-yellow-500/10">
                  <p className="text-lg font-bold text-yellow-400">{executionResult?.pending_actions ?? 0}</p>
                  <p className="text-xs text-muted-foreground">Pending</p>
                </div>
              </div>
              <Separator className="my-3" />
              <div className="space-y-2">
                {execActions.map((act, i) => (
                  <div key={i} className="flex items-start gap-3 p-2 rounded bg-secondary/30">
                    {(act?.status ?? '').toLowerCase() === 'success' || (act?.status ?? '').toLowerCase() === 'completed' ? (
                      <FiCheckCircle className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                    ) : (
                      <FiAlertCircle className="h-4 w-4 text-red-400 mt-0.5 shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{act?.description ?? 'Action'}</p>
                      <p className="text-xs text-muted-foreground">{act?.details ?? ''}</p>
                      {act?.error_message && <p className="text-xs text-red-400 mt-1">{act.error_message}</p>}
                    </div>
                    <Badge variant="outline" className={`text-xs shrink-0 ${(act?.status ?? '').toLowerCase() === 'success' || (act?.status ?? '').toLowerCase() === 'completed' ? 'text-emerald-400 border-emerald-500/30' : 'text-red-400 border-red-500/30'}`}>{act?.status ?? 'Unknown'}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Bottom Sticky Action Panel */}
      {actions.length > 0 && !executionResult && (
        <div className="fixed bottom-0 left-0 right-0 lg:left-64 z-30 bg-card/95 backdrop-blur-sm border-t border-border p-4 shadow-2xl">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-sm flex items-center gap-2">
                <FiSend className="h-4 w-4 text-emerald-400" />
                Action Items ({selectedActions.length}/{actions.length} selected)
              </h4>
            </div>
            <div className="flex flex-wrap gap-3 mb-3">
              {actions.map((action, i) => (
                <label key={i} className="flex items-center gap-2 p-2 rounded-lg bg-secondary/50 border border-border cursor-pointer hover:bg-secondary/80 transition-colors text-sm">
                  <Checkbox checked={!!checkedActions[action?.description ?? '']} onCheckedChange={() => toggleAction(action?.description ?? '')} />
                  <span className="text-foreground">{action?.description ?? 'Action'}</span>
                  <Badge variant="outline" className="text-xs">{action?.action_type ?? ''}</Badge>
                </label>
              ))}
            </div>
            {/* Tool Parameter Inputs */}
            {selectedActions.length > 0 && (
              <div className="flex flex-wrap gap-3 mb-3">
                {hasEmailAction && (
                  <div className="flex items-center gap-2">
                    <Label className="text-xs text-muted-foreground whitespace-nowrap">Recipient Email:</Label>
                    <Input type="email" placeholder="team@company.com" value={recipientEmail} onChange={(e) => setRecipientEmail(e.target.value)} className="h-8 text-sm bg-secondary border-border w-52" />
                  </div>
                )}
                {hasCalendarAction && (
                  <div className="flex items-center gap-2">
                    <Label className="text-xs text-muted-foreground whitespace-nowrap">Event Notes:</Label>
                    <Input placeholder="Additional details..." value={eventDetails} onChange={(e) => setEventDetails(e.target.value)} className="h-8 text-sm bg-secondary border-border w-52" />
                  </div>
                )}
              </div>
            )}
            <Button
              onClick={() => onExecute(selectedActions, recipientEmail, eventDetails)}
              disabled={isExecuting || selectedActions.length === 0}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-lg shadow-emerald-900/30"
            >
              {isExecuting ? (
                <span className="flex items-center gap-2"><span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Executing...</span>
              ) : (
                <span className="flex items-center gap-2"><FiSend className="h-4 w-4" /> Execute {selectedActions.length} Action{selectedActions.length !== 1 ? 's' : ''}</span>
              )}
            </Button>
          </div>
        </div>
      )}
    </ScrollArea>
  )
}
