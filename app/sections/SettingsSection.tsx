'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { FiSettings, FiClock, FiHeart, FiCheckCircle, FiCalendar } from 'react-icons/fi'
import { BiEnvelope } from 'react-icons/bi'

interface Settings {
  workStart: string
  workEnd: string
  breakFrequency: string
  breakDuration: number[]
  notifyBreaks: boolean
  notifyHydration: boolean
  notifyTasks: boolean
  notifySummary: boolean
}

const DEFAULT_SETTINGS: Settings = {
  workStart: '08:00',
  workEnd: '17:00',
  breakFrequency: '60',
  breakDuration: [15],
  notifyBreaks: true,
  notifyHydration: true,
  notifyTasks: false,
  notifySummary: true,
}

interface SettingsSectionProps {
  useSampleData: boolean
}

export default function SettingsSection({ useSampleData }: SettingsSectionProps) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem('lifeflow_settings')
      if (stored) {
        const parsed = JSON.parse(stored)
        setSettings(prev => ({ ...prev, ...parsed }))
      }
    } catch { /* ignore */ }
  }, [])

  const handleSave = () => {
    try {
      localStorage.setItem('lifeflow_settings', JSON.stringify(settings))
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch { /* ignore */ }
  }

  const updateSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }))
    setSaved(false)
  }

  return (
    <div className="max-w-2xl space-y-6">
      {/* Work Hours */}
      <Card className="border-border bg-card shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <FiClock className="h-4 w-4 text-emerald-400" />
            Work Hours
          </CardTitle>
          <p className="text-xs text-muted-foreground">Set your typical working hours so the AI can schedule tasks appropriately</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="workStart" className="text-sm">Start Time</Label>
              <Input
                id="workStart"
                type="time"
                value={settings.workStart}
                onChange={(e) => updateSetting('workStart', e.target.value)}
                className="bg-secondary border-border"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="workEnd" className="text-sm">End Time</Label>
              <Input
                id="workEnd"
                type="time"
                value={settings.workEnd}
                onChange={(e) => updateSetting('workEnd', e.target.value)}
                className="bg-secondary border-border"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Break Preferences */}
      <Card className="border-border bg-card shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <FiHeart className="h-4 w-4 text-teal-400" />
            Break Preferences
          </CardTitle>
          <p className="text-xs text-muted-foreground">Configure how often and how long your wellness breaks should be</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label className="text-sm">Break Frequency</Label>
            <Select value={settings.breakFrequency} onValueChange={(v) => updateSetting('breakFrequency', v)}>
              <SelectTrigger className="bg-secondary border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">Every 30 minutes</SelectItem>
                <SelectItem value="45">Every 45 minutes</SelectItem>
                <SelectItem value="60">Every 60 minutes</SelectItem>
                <SelectItem value="90">Every 90 minutes</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm">Break Duration</Label>
              <span className="text-sm font-medium text-emerald-400">{settings.breakDuration[0]} min</span>
            </div>
            <Slider
              value={settings.breakDuration}
              onValueChange={(v) => updateSetting('breakDuration', v)}
              min={5}
              max={30}
              step={5}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>5 min</span><span>15 min</span><span>30 min</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Integration Status */}
      <Card className="border-border bg-card shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <FiSettings className="h-4 w-4 text-emerald-400" />
            Integrations
          </CardTitle>
          <p className="text-xs text-muted-foreground">Connected services used by the Task Execution Agent</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 border border-border">
              <div className="flex items-center gap-3">
                <FiCalendar className="h-5 w-5 text-blue-400" />
                <div>
                  <p className="text-sm font-medium">Google Calendar</p>
                  <p className="text-xs text-muted-foreground">Create & manage events</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                <Badge variant="outline" className="text-xs text-emerald-400 border-emerald-500/30">Connected</Badge>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 border border-border">
              <div className="flex items-center gap-3">
                <BiEnvelope className="h-5 w-5 text-red-400" />
                <div>
                  <p className="text-sm font-medium">Gmail</p>
                  <p className="text-xs text-muted-foreground">Send agenda & notification emails</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                <Badge variant="outline" className="text-xs text-emerald-400 border-emerald-500/30">Connected</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card className="border-border bg-card shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <FiCheckCircle className="h-4 w-4 text-emerald-400" />
            Notification Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Break Reminders</p>
              <p className="text-xs text-muted-foreground">Get notified when it is time for a break</p>
            </div>
            <Switch checked={settings.notifyBreaks} onCheckedChange={(v) => updateSetting('notifyBreaks', v)} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Hydration Reminders</p>
              <p className="text-xs text-muted-foreground">Water intake reminders throughout the day</p>
            </div>
            <Switch checked={settings.notifyHydration} onCheckedChange={(v) => updateSetting('notifyHydration', v)} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Task Completion Alerts</p>
              <p className="text-xs text-muted-foreground">Notify when tasks are completed or need attention</p>
            </div>
            <Switch checked={settings.notifyTasks} onCheckedChange={(v) => updateSetting('notifyTasks', v)} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Daily Summary Email</p>
              <p className="text-xs text-muted-foreground">Receive a daily recap via email</p>
            </div>
            <Switch checked={settings.notifySummary} onCheckedChange={(v) => updateSetting('notifySummary', v)} />
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex items-center gap-3">
        <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-lg shadow-emerald-900/30">
          <FiCheckCircle className="h-4 w-4 mr-2" />
          Save Preferences
        </Button>
        {saved && (
          <span className="text-sm text-emerald-400 flex items-center gap-1">
            <FiCheckCircle className="h-3 w-3" /> Saved successfully
          </span>
        )}
      </div>
    </div>
  )
}
