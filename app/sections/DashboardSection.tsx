'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { FiSun, FiMoon, FiZap, FiTarget, FiTrendingUp, FiClock, FiCheckCircle } from 'react-icons/fi'
import { LineChart, Line, ResponsiveContainer } from 'recharts'

interface DailyPlanData {
  daily_plan_summary?: string
  productivity_score?: number
  optimized_timeline?: Array<{ time_slot?: string; activity?: string; type?: string; priority?: string; notes?: string }>
  wellness_insertions?: Array<{ time?: string; activity?: string; duration?: string; reason?: string }>
  task_rankings?: Array<{ rank?: number; task?: string; effectiveness_percent?: number; recommended_time?: string; cognitive_load?: string }>
  action_items?: Array<{ action_type?: string; description?: string; details?: string; requires_approval?: boolean }>
  energy_forecast?: string
  key_recommendations?: string[]
}

interface DashboardSectionProps {
  dailyPlan: DailyPlanData | null
  isOptimizing: boolean
  onOptimize: (data: { sleepHours: number; energyLevel: number; mood: string; priorityNotes: string }) => void
  useSampleData: boolean
}

const SAMPLE_PLAN: DailyPlanData = {
  daily_plan_summary: 'Your day is optimized for peak productivity. Start with deep work during your morning energy peak, take strategic breaks, and handle lighter tasks in the afternoon.',
  productivity_score: 87,
  optimized_timeline: [
    { time_slot: '8:00 AM - 9:00 AM', activity: 'Morning Routine & Review', type: 'Routine', priority: 'Medium', notes: 'Review daily goals' },
    { time_slot: '9:00 AM - 11:30 AM', activity: 'Deep Focus: Project Proposal', type: 'Focus', priority: 'High', notes: 'Peak energy window' },
    { time_slot: '11:30 AM - 12:00 PM', activity: 'Stretch & Hydration Break', type: 'Wellness', priority: 'Medium', notes: 'Essential recovery' },
    { time_slot: '12:00 PM - 1:00 PM', activity: 'Lunch & Walk', type: 'Wellness', priority: 'High', notes: 'Recharge for afternoon' },
    { time_slot: '1:00 PM - 2:30 PM', activity: 'Team Standup & Emails', type: 'Meeting', priority: 'Medium', notes: 'Collaborative block' },
    { time_slot: '2:30 PM - 4:00 PM', activity: 'Code Review & Documentation', type: 'Task', priority: 'Medium', notes: 'Moderate focus tasks' },
  ],
  task_rankings: [
    { rank: 1, task: 'Project Proposal Draft', effectiveness_percent: 92, recommended_time: '9:00 AM', cognitive_load: 'High' },
    { rank: 2, task: 'Code Review', effectiveness_percent: 78, recommended_time: '2:30 PM', cognitive_load: 'Medium' },
    { rank: 3, task: 'Email Responses', effectiveness_percent: 65, recommended_time: '1:00 PM', cognitive_load: 'Low' },
  ],
  energy_forecast: 'High energy in the morning (8-11 AM), moderate after lunch (1-3 PM), declining by 4 PM. Schedule demanding tasks before noon.',
  key_recommendations: ['Tackle your hardest task first thing', 'Take a 15-min walk after lunch', 'Hydrate every 45 minutes', 'End the day with a review session'],
}

const MOODS = ['Great', 'Good', 'Okay', 'Low', 'Tired']

export default function DashboardSection({ dailyPlan, isOptimizing, onOptimize, useSampleData }: DashboardSectionProps) {
  const [sleepHours, setSleepHours] = useState(7)
  const [energyLevel, setEnergyLevel] = useState([6])
  const [mood, setMood] = useState('')
  const [priorityNotes, setPriorityNotes] = useState('')

  const displayPlan = useSampleData ? SAMPLE_PLAN : dailyPlan
  const score = displayPlan?.productivity_score ?? 0

  const [historyData, setHistoryData] = useState<Array<{ day: string; score: number }>>([])

  useEffect(() => {
    try {
      const stored = localStorage.getItem('lifeflow_history')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) setHistoryData(parsed.slice(-7))
      }
    } catch { /* ignore */ }
  }, [])

  const sparklineData = useSampleData
    ? [{ day: 'Mon', score: 72 }, { day: 'Tue', score: 78 }, { day: 'Wed', score: 81 }, { day: 'Thu', score: 85 }, { day: 'Fri', score: 87 }]
    : historyData

  const timeline = Array.isArray(displayPlan?.optimized_timeline) ? displayPlan.optimized_timeline.slice(0, 4) : []

  const handleOptimize = () => {
    onOptimize({
      sleepHours,
      energyLevel: energyLevel[0],
      mood: mood || 'Good',
      priorityNotes,
    })
  }

  const energyColor = energyLevel[0] >= 7 ? 'text-emerald-400' : energyLevel[0] >= 4 ? 'text-yellow-400' : 'text-red-400'

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Left Column - Check-In Form */}
      <div className="lg:col-span-3 space-y-6">
        <Card className="border-border bg-card shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-semibold tracking-tight">
              <FiSun className="h-5 w-5 text-emerald-400" />
              Daily Check-In
            </CardTitle>
            <p className="text-sm text-muted-foreground">Tell us about your morning to get a personalized plan</p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Sleep Hours */}
            <div className="space-y-2">
              <Label htmlFor="sleep" className="text-sm font-medium">Sleep Hours</Label>
              <div className="flex items-center gap-3">
                <FiMoon className="h-4 w-4 text-muted-foreground" />
                <Input
                  id="sleep"
                  type="number"
                  min={0}
                  max={12}
                  step={0.5}
                  value={sleepHours}
                  onChange={(e) => setSleepHours(parseFloat(e.target.value) || 0)}
                  className="w-24 bg-secondary border-border"
                />
                <span className="text-sm text-muted-foreground">hours</span>
              </div>
            </div>

            {/* Energy Level */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Energy Level</Label>
              <div className="flex items-center gap-4">
                <FiZap className={`h-4 w-4 ${energyColor}`} />
                <Slider
                  value={energyLevel}
                  onValueChange={setEnergyLevel}
                  min={1}
                  max={10}
                  step={1}
                  className="flex-1"
                />
                <span className={`text-lg font-semibold min-w-[2rem] text-center ${energyColor}`}>{energyLevel[0]}</span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground px-1">
                <span>Low</span><span>Medium</span><span>High</span>
              </div>
            </div>

            {/* Mood */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Current Mood</Label>
              <div className="flex flex-wrap gap-2">
                {MOODS.map((m) => (
                  <Button
                    key={m}
                    variant={mood === m ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setMood(m)}
                    className={mood === m ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600' : 'border-border hover:bg-secondary'}
                  >
                    {m}
                  </Button>
                ))}
              </div>
            </div>

            {/* Priority Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes" className="text-sm font-medium">Priority Tasks & Notes</Label>
              <Textarea
                id="notes"
                placeholder="e.g., Finish project proposal, prepare for team meeting, respond to client emails..."
                value={priorityNotes}
                onChange={(e) => setPriorityNotes(e.target.value)}
                rows={4}
                className="bg-secondary border-border resize-none"
              />
              <p className="text-xs text-muted-foreground">List your tasks so the AI can rank and schedule them optimally</p>
            </div>

            {/* CTA */}
            <Button
              onClick={handleOptimize}
              disabled={isOptimizing}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-5 text-base shadow-lg shadow-emerald-900/30 transition-all duration-300 hover:shadow-emerald-900/50"
            >
              {isOptimizing ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Optimizing Your Day...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <FiZap className="h-4 w-4" />
                  Optimize My Day
                </span>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Right Column - Quick Stats */}
      <div className="lg:col-span-2 space-y-4">
        {/* Productivity Score */}
        <Card className="border-border bg-card shadow-lg">
          <CardContent className="pt-6">
            {isOptimizing ? (
              <div className="space-y-3">
                <Skeleton className="h-8 w-24 bg-muted" />
                <Skeleton className="h-16 w-full bg-muted" />
              </div>
            ) : displayPlan ? (
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Productivity Score</p>
                <div className="flex items-end gap-2 mb-3">
                  <span className="text-5xl font-bold text-emerald-400 tracking-tight">{score}</span>
                  <span className="text-lg text-muted-foreground mb-1">/100</span>
                </div>
                {sparklineData.length > 1 && (
                  <div className="h-12">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={sparklineData}>
                        <Line type="monotone" dataKey="score" stroke="hsl(160, 70%, 40%)" strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
                <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                  <FiTrendingUp className="h-3 w-3 text-emerald-400" />
                  {sparklineData.length > 1 ? 'Trending upward this week' : 'Optimize daily to build trends'}
                </p>
              </div>
            ) : (
              <div className="text-center py-4">
                <FiTarget className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">Complete your check-in to see your score</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Today's Schedule Preview */}
        <Card className="border-border bg-card shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <FiClock className="h-4 w-4 text-emerald-400" />
              Today&apos;s Schedule
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isOptimizing ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex gap-3">
                    <Skeleton className="h-4 w-20 bg-muted" />
                    <Skeleton className="h-4 flex-1 bg-muted" />
                  </div>
                ))}
              </div>
            ) : timeline.length > 0 ? (
              <div className="space-y-3">
                {timeline.map((item, i) => (
                  <div key={i} className="flex items-start gap-3 text-sm">
                    <div className="flex flex-col items-center">
                      <div className={`w-2 h-2 rounded-full mt-1.5 ${item?.type === 'Focus' ? 'bg-emerald-400' : item?.type === 'Meeting' ? 'bg-blue-400' : item?.type === 'Wellness' ? 'bg-teal-400' : 'bg-muted-foreground'}`} />
                      {i < timeline.length - 1 && <div className="w-px h-6 bg-border mt-1" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">{item?.activity ?? 'Activity'}</p>
                      <p className="text-xs text-muted-foreground">{item?.time_slot ?? ''}</p>
                    </div>
                    {item?.priority === 'High' && <Badge variant="outline" className="text-emerald-400 border-emerald-400/30 text-xs shrink-0">High</Badge>}
                  </div>
                ))}
                {(displayPlan?.optimized_timeline?.length ?? 0) > 4 && (
                  <p className="text-xs text-muted-foreground text-center">+{(displayPlan?.optimized_timeline?.length ?? 0) - 4} more items</p>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground py-3 text-center">No schedule yet. Optimize your day to generate one.</p>
            )}
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="border-border bg-card shadow-md">
            <CardContent className="pt-4 pb-3 px-3 text-center">
              <FiTarget className="h-4 w-4 mx-auto text-emerald-400 mb-1" />
              <p className="text-lg font-bold">{displayPlan ? Math.round((displayPlan?.task_rankings?.length ?? 0) * 1.5) : 0}</p>
              <p className="text-xs text-muted-foreground">Focus Hrs</p>
            </CardContent>
          </Card>
          <Card className="border-border bg-card shadow-md">
            <CardContent className="pt-4 pb-3 px-3 text-center">
              <FiCheckCircle className="h-4 w-4 mx-auto text-emerald-400 mb-1" />
              <p className="text-lg font-bold">{displayPlan ? (displayPlan?.task_rankings?.length ?? 0) : 0}</p>
              <p className="text-xs text-muted-foreground">Tasks</p>
            </CardContent>
          </Card>
          <Card className="border-border bg-card shadow-md">
            <CardContent className="pt-4 pb-3 px-3 text-center">
              <FiTrendingUp className="h-4 w-4 mx-auto text-emerald-400 mb-1" />
              <p className="text-lg font-bold">{useSampleData ? 5 : (historyData.length > 0 ? historyData.length : 0)}</p>
              <p className="text-xs text-muted-foreground">Streak</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
