'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { FiTrendingUp, FiClock, FiTarget, FiZap, FiBarChart2 } from 'react-icons/fi'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

interface InsightsSectionProps {
  useSampleData: boolean
}

interface HistoryEntry {
  day: string
  score: number
  timestamp: number
}

const SAMPLE_WEEKLY = [
  { day: 'Mon', score: 72 },
  { day: 'Tue', score: 78 },
  { day: 'Wed', score: 81 },
  { day: 'Thu', score: 75 },
  { day: 'Fri', score: 87 },
  { day: 'Sat', score: 68 },
  { day: 'Sun', score: 82 },
]

const SAMPLE_FOCUS = [
  { hour: '8 AM', minutes: 50 },
  { hour: '9 AM', minutes: 55 },
  { hour: '10 AM', minutes: 60 },
  { hour: '11 AM', minutes: 45 },
  { hour: '12 PM', minutes: 15 },
  { hour: '1 PM', minutes: 30 },
  { hour: '2 PM', minutes: 45 },
  { hour: '3 PM', minutes: 40 },
  { hour: '4 PM', minutes: 25 },
  { hour: '5 PM', minutes: 10 },
]

const SAMPLE_PRODUCTIVE_SLOTS = [
  { slot: '9-10 AM', hours: 5.2 },
  { slot: '10-11 AM', hours: 4.8 },
  { slot: '8-9 AM', hours: 4.5 },
  { slot: '2-3 PM', hours: 3.8 },
  { slot: '3-4 PM', hours: 3.2 },
]

const SAMPLE_HABITS = [
  { name: 'Morning Check-in', streak: 7, active: true },
  { name: 'Hydration Goals', streak: 5, active: true },
  { name: 'Break Compliance', streak: 3, active: true },
  { name: 'End-of-day Review', streak: 4, active: false },
]

export default function InsightsSection({ useSampleData }: InsightsSectionProps) {
  const [history, setHistory] = useState<HistoryEntry[]>([])

  useEffect(() => {
    try {
      const stored = localStorage.getItem('lifeflow_history')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) setHistory(parsed)
      }
    } catch { /* ignore */ }
  }, [])

  const weeklyData = useSampleData ? SAMPLE_WEEKLY : history.slice(-7).map((e) => ({ day: e.day, score: e.score }))
  const focusData = useSampleData ? SAMPLE_FOCUS : []
  const productiveSlots = useSampleData ? SAMPLE_PRODUCTIVE_SLOTS : []
  const habits = useSampleData ? SAMPLE_HABITS : []

  const avgScore = weeklyData.length > 0 ? Math.round(weeklyData.reduce((a, b) => a + b.score, 0) / weeklyData.length) : 0
  const totalFocus = useSampleData ? 6.3 : Math.round(weeklyData.length * 1.5 * 10) / 10
  const tasksPerWeek = useSampleData ? 24 : weeklyData.length * 3
  const currentStreak = useSampleData ? 7 : history.length

  const hasData = useSampleData || history.length > 0

  if (!hasData) {
    return (
      <div className="space-y-6">
        <Card className="border-border bg-card shadow-lg">
          <CardContent className="py-16 text-center">
            <FiBarChart2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Insights Yet</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">Start optimizing your days to build productivity trends. Each time you run &quot;Optimize My Day,&quot; your data is saved for analysis.</p>
            <p className="text-xs text-muted-foreground">Toggle &quot;Sample Data&quot; in the header to see example insights.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border bg-card shadow-lg">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center justify-between mb-2">
              <FiClock className="h-4 w-4 text-emerald-400" />
              <Badge variant="outline" className="text-xs text-emerald-400 border-emerald-500/30">+12%</Badge>
            </div>
            <p className="text-2xl font-bold tracking-tight">{totalFocus}h</p>
            <p className="text-xs text-muted-foreground mt-0.5">Avg Focus Time / Day</p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card shadow-lg">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center justify-between mb-2">
              <FiTarget className="h-4 w-4 text-emerald-400" />
              <Badge variant="outline" className="text-xs text-emerald-400 border-emerald-500/30">+8%</Badge>
            </div>
            <p className="text-2xl font-bold tracking-tight">{tasksPerWeek}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Tasks / Week</p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card shadow-lg">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center justify-between mb-2">
              <FiTrendingUp className="h-4 w-4 text-emerald-400" />
              <Badge variant="outline" className="text-xs text-emerald-400 border-emerald-500/30">+5pts</Badge>
            </div>
            <p className="text-2xl font-bold tracking-tight">{avgScore}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Avg Score</p>
          </CardContent>
        </Card>
        <Card className="border-border bg-card shadow-lg">
          <CardContent className="pt-5 pb-4">
            <div className="flex items-center justify-between mb-2">
              <FiZap className="h-4 w-4 text-emerald-400" />
              <Badge variant="outline" className="text-xs text-amber-400 border-amber-500/30">Active</Badge>
            </div>
            <p className="text-2xl font-bold tracking-tight">{currentStreak}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Day Streak</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Productivity Trend */}
        <Card className="border-border bg-card shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Weekly Productivity Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(160, 22%, 15%)" />
                  <XAxis dataKey="day" tick={{ fill: 'hsl(160, 15%, 60%)', fontSize: 12 }} axisLine={{ stroke: 'hsl(160, 22%, 15%)' }} />
                  <YAxis domain={[0, 100]} tick={{ fill: 'hsl(160, 15%, 60%)', fontSize: 12 }} axisLine={{ stroke: 'hsl(160, 22%, 15%)' }} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(160, 30%, 6%)', border: '1px solid hsl(160, 22%, 15%)', borderRadius: '0.5rem', color: 'hsl(160, 20%, 95%)' }} />
                  <Line type="monotone" dataKey="score" stroke="hsl(160, 70%, 40%)" strokeWidth={2.5} dot={{ fill: 'hsl(160, 70%, 40%)', r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Focus Time Distribution */}
        <Card className="border-border bg-card shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Focus Time by Hour</CardTitle>
          </CardHeader>
          <CardContent>
            {focusData.length > 0 ? (
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={focusData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(160, 22%, 15%)" />
                    <XAxis dataKey="hour" tick={{ fill: 'hsl(160, 15%, 60%)', fontSize: 11 }} axisLine={{ stroke: 'hsl(160, 22%, 15%)' }} />
                    <YAxis tick={{ fill: 'hsl(160, 15%, 60%)', fontSize: 12 }} axisLine={{ stroke: 'hsl(160, 22%, 15%)' }} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(160, 30%, 6%)', border: '1px solid hsl(160, 22%, 15%)', borderRadius: '0.5rem', color: 'hsl(160, 20%, 95%)' }} />
                    <Bar dataKey="minutes" radius={[4, 4, 0, 0]}>
                      {focusData.map((entry, i) => (
                        <Cell key={i} fill={entry.minutes >= 50 ? 'hsl(160, 70%, 40%)' : entry.minutes >= 30 ? 'hsl(160, 50%, 30%)' : 'hsl(160, 22%, 20%)'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-52 flex items-center justify-center text-sm text-muted-foreground">Optimize more days to see focus distribution</div>
            )}
          </CardContent>
        </Card>

        {/* Top Productive Time Slots */}
        <Card className="border-border bg-card shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Top Productive Time Slots</CardTitle>
          </CardHeader>
          <CardContent>
            {productiveSlots.length > 0 ? (
              <div className="space-y-3">
                {productiveSlots.map((slot, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-20 shrink-0">{slot.slot}</span>
                    <div className="flex-1 h-6 bg-secondary/50 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 flex items-center justify-end pr-2 transition-all duration-500" style={{ width: `${Math.round((slot.hours / 6) * 100)}%` }}>
                        <span className="text-xs font-medium text-white">{slot.hours}h</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-40 flex items-center justify-center text-sm text-muted-foreground">More data needed</div>
            )}
          </CardContent>
        </Card>

        {/* Habit Streak Tracker */}
        <Card className="border-border bg-card shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Habit Streaks</CardTitle>
          </CardHeader>
          <CardContent>
            {habits.length > 0 ? (
              <div className="space-y-4">
                {habits.map((habit, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${habit.active ? 'bg-emerald-400' : 'bg-muted-foreground'}`} />
                      <span className="text-sm">{habit.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex gap-0.5">
                        {Array.from({ length: 7 }).map((_, d) => (
                          <div key={d} className={`w-4 h-4 rounded-sm ${d < habit.streak ? 'bg-emerald-500/60' : 'bg-secondary/50'}`} />
                        ))}
                      </div>
                      <span className="text-xs font-medium text-muted-foreground ml-1">{habit.streak}d</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-40 flex items-center justify-center text-sm text-muted-foreground">Track habits by optimizing daily</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
