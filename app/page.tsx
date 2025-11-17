"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Send,
  Plane,
  Calendar,
  Users,
  BookOpen,
  ThumbsUp,
  ThumbsDown,
  Clock,
  MapPin,
  CalendarClock,
} from "lucide-react"

type Message = {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
  data?: any
}

type QuickAction = {
  label: string
  query: string
  icon: any
}

const quickActions: QuickAction[] = [
  { label: "Find Pairing", query: "Show me pairing 1234", icon: Plane },
  { label: "Compare Months", query: "Compare January vs February", icon: Calendar },
  { label: "Crew Rules", query: "What are the rest requirements?", icon: BookOpen },
  { label: "Duty Limits", query: "What are the duty time limits?", icon: Clock },
  { label: "Bidding", query: "When does bidding close for November?", icon: CalendarClock },
]

const mockPairingData = {
  pairingNumber: "1234",
  aircraft: "B737-800",
  crewBase: "LAX",
  startDate: "2025-01-15",
  endDate: "2025-01-18",
  totalDutyHours: "32.5",
  legs: [
    { flight: "AA101", from: "LAX", to: "DFW", departure: "06:00", arrival: "11:30", date: "2025-01-15" },
    { flight: "AA202", from: "DFW", to: "MIA", departure: "13:00", arrival: "17:15", date: "2025-01-15" },
    { flight: "AA303", from: "MIA", to: "ORD", departure: "08:30", arrival: "11:45", date: "2025-01-16" },
    { flight: "AA404", from: "ORD", to: "LAX", departure: "14:00", arrival: "16:30", date: "2025-01-16" },
  ],
}

const mockMonthComparison = {
  january: { totalPairings: 145, avgDutyHours: 28.5, crewUtilization: "87%" },
  february: { totalPairings: 132, avgDutyHours: 26.2, crewUtilization: "82%" },
}

// Helper function to extract airport codes from query
const extractAirportCode = (query: string): string | null => {
  const upperQuery = query.toUpperCase()
  const airportCodes = ["MEL", "LAX", "DFW", "ORD", "JFK", "SFO", "MIA", "ATL", "BOS", "SEA", "SYD", "LHR"]
  for (const code of airportCodes) {
    if (upperQuery.includes(code)) {
      return code
    }
  }
  return null
}

// Helper to detect if user wants multiple results
const wantsMultipleResults = (query: string): boolean => {
  const lowerQuery = query.toLowerCase()
  return lowerQuery.includes("all") || lowerQuery.includes("list") || lowerQuery.includes("show me all")
}

// Helper to extract pairing number from query
const extractPairingNumber = (query: string): string | null => {
  const match = query.match(/pairing\s+(\d+)/i)
  return match ? match[1] : null
}

// Helper to generate mock pairings based on airport
const generateMockPairings = (baseAirport: string, count = 1, requestedPairingNumber?: string) => {
  const destinations = {
    MEL: ["SYD", "BNE", "PER", "ADL"],
    LAX: ["DFW", "MIA", "ORD", "JFK"],
    DFW: ["LAX", "MIA", "ORD", "ATL"],
    SYD: ["MEL", "BNE", "PER", "AKL"],
  }

  const aircraft = ["B737-800", "B787-9", "A320", "A330-300"]
  const dests = destinations[baseAirport as keyof typeof destinations] || ["JFK", "LAX", "ORD", "MIA"]

  const pairings = []
  for (let i = 0; i < count; i++) {
    const pairingNum = requestedPairingNumber && i === 0 ? requestedPairingNumber : (5600 + i).toString()
    const dest1 = dests[i % dests.length]
    const dest2 = dests[(i + 1) % dests.length]

    pairings.push({
      pairingNumber: pairingNum,
      aircraft: aircraft[i % aircraft.length],
      crewBase: baseAirport,
      startDate: `2025-02-${String(10 + i).padStart(2, "0")}`,
      endDate: `2025-02-${String(13 + i).padStart(2, "0")}`,
      totalDutyHours: (28 + Math.random() * 8).toFixed(1),
      hasLayover: true,
      layoverDays: 2,
      legs: [
        {
          flight: `AA${101 + i * 100}`,
          from: baseAirport,
          to: dest1,
          departure: "06:00",
          arrival: "11:30",
          date: `2025-02-${String(10 + i).padStart(2, "0")}`,
        },
        {
          flight: `AA${202 + i * 100}`,
          from: dest1,
          to: dest2,
          departure: "13:00",
          arrival: "17:15",
          date: `2025-02-${String(10 + i).padStart(2, "0")}`,
        },
        {
          flight: `AA${303 + i * 100}`,
          from: dest2,
          to: baseAirport,
          departure: "08:30",
          arrival: "14:45",
          date: `2025-02-${String(12 + i).padStart(2, "0")}`,
        },
      ],
    })
  }

  return pairings
}

const extractMonths = (query: string): { first: string | null; second: string | null } => {
  const months = [
    "january",
    "february",
    "march",
    "april",
    "may",
    "june",
    "july",
    "august",
    "september",
    "october",
    "november",
    "december",
  ]
  const lowerQuery = query.toLowerCase()
  const foundMonths: string[] = []

  for (const month of months) {
    if (lowerQuery.includes(month)) {
      foundMonths.push(month.charAt(0).toUpperCase() + month.slice(1))
    }
  }

  return {
    first: foundMonths[0] || null,
    second: foundMonths[1] || null,
  }
}

const extractMonth = (query: string): string | null => {
  const months = [
    "january",
    "february",
    "march",
    "april",
    "may",
    "june",
    "july",
    "august",
    "september",
    "october",
    "november",
    "december",
  ]
  const lowerQuery = query.toLowerCase()
  for (const month of months) {
    if (lowerQuery.includes(month)) {
      return month.charAt(0).toUpperCase() + month.slice(1)
    }
  }
  return null
}

const extractAircraft = (query: string): string | null => {
  const upperQuery = query.toUpperCase()
  const aircraftTypes = ["A320", "A330", "A350", "B737", "B747", "B777", "B787"]
  for (const type of aircraftTypes) {
    if (upperQuery.includes(type)) {
      return type
    }
  }
  return null
}

const generateMonthComparison = (previousMonth: string, currentMonth: string, aircraft?: string, base?: string) => {
  const prevPairings = 42
  const currPairings = 50
  const pairingIncrease = currPairings - prevPairings
  const pairingPercent = ((pairingIncrease / prevPairings) * 100).toFixed(0)

  const prevAvgHours = 31.2
  const currAvgHours = 28.5
  const hoursDelta = (currAvgHours - prevAvgHours).toFixed(1)

  const prevUtilPct = 84
  const currUtilPct = 89
  const availableHours = 21600
  const prevAssignedHours = Math.round((availableHours * prevUtilPct) / 100)
  const currAssignedHours = Math.round((availableHours * currUtilPct) / 100)

  const prevRestCompliance = 92
  const currRestCompliance = 97

  const aircraftLabel = aircraft || "A320"
  const baseLabel = base || "SYD"

  // Generate route names based on base
  const routeMap: Record<string, string[]> = {
    SYD: ["SYD–CNS", "SYD–ADL", "SYD–BNE"],
    MEL: ["MEL–SYD", "MEL–BNE", "MEL–PER"],
    LAX: ["LAX–SFO", "LAX–SEA", "LAX–PHX"],
  }
  const newRoutes = routeMap[baseLabel] || ["Route A", "Route B", "Route C"]

  return {
    previousMonth,
    currentMonth,
    aircraft: aircraftLabel,
    base: baseLabel,
    metrics: {
      pairings: {
        prev: prevPairings,
        curr: currPairings,
        change: pairingIncrease,
        changePercent: pairingPercent,
      },
      avgCreditHours: {
        prev: prevAvgHours,
        curr: currAvgHours,
        delta: hoursDelta,
      },
      newRoutes: {
        count: 3,
        routes: newRoutes,
      },
      utilization: {
        prevPercent: prevUtilPct,
        currPercent: currUtilPct,
        availableHours,
        prevAssignedHours,
        currAssignedHours,
      },
      restCompliance: {
        prevPercent: prevRestCompliance,
        currPercent: currRestCompliance,
        threshold: 12,
        violations: 0,
      },
    },
    sources: ["Pairings list (Sep/Oct)", "Crew roster capacity sheet", "Rules page (rest minima)"],
    notes:
      "Reduced avg credit hours reflects more 2-day patterns; utilization improvement driven by higher pairing count with stable headcount.",
  }
}

export default function FlightOpsCopilot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content:
        "Hello! I'm your Flight Ops Roster Copilot. I can help you find pairing information, answer crew rules questions, compare monthly rosters, and more. How can I assist you today?",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const [showFeedback, setShowFeedback] = useState<string | null>(null)

  const handleSend = (query?: string) => {
    const messageText = query || input
    if (!messageText.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: messageText,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")

    // Simulate AI response
    setTimeout(() => {
      const response = generateResponse(messageText)
      setMessages((prev) => [...prev, response])
      setShowFeedback(response.id)
    }, 800)
  }

  const generateResponse = (query: string): Message => {
    const lowerQuery = query.toLowerCase()
    const airportCode = extractAirportCode(query)
    const wantsMultiple = wantsMultipleResults(query)
    const month = extractMonth(query)
    const aircraft = extractAircraft(query)
    const pairingNumber = extractPairingNumber(query)

    if (
      lowerQuery.includes("changed") ||
      lowerQuery.includes("compare") ||
      lowerQuery.includes("difference") ||
      lowerQuery.includes("since") ||
      (month && (lowerQuery.includes("vs") || lowerQuery.includes("versus")))
    ) {
      const { first, second } = extractMonths(query)
      const previousMonth = first || "September"
      const currentMonth = second || "October"

      const comparisonData = generateMonthComparison(
        previousMonth,
        currentMonth,
        aircraft || undefined,
        airportCode || undefined,
      )

      const m = comparisonData.metrics

      const responseText = `${comparisonData.aircraft} @ ${comparisonData.base}: ${previousMonth} → ${currentMonth} changes

1. Pairings: ${m.pairings.prev} → ${m.pairings.curr} (+${m.pairings.change}, +${m.pairings.changePercent}%)

2. Avg credit hours per pairing: ${m.avgCreditHours.prev}h → ${m.avgCreditHours.curr}h (${m.avgCreditHours.delta}h)

3. New ${comparisonData.base} routes added (${m.newRoutes.count} pairings): ${m.newRoutes.routes.join(", ")}

4. Crew utilization (assigned duty hrs ÷ available): ${m.utilization.prevPercent}% → ${m.utilization.currPercent}%
   • Available: ${m.utilization.availableHours.toLocaleString()}h
   • Assigned: ${m.utilization.prevAssignedHours.toLocaleString()}h → ${m.utilization.currAssignedHours.toLocaleString()}h

5. Rest compliance: pairings with ≥${m.restCompliance.threshold}h layover rest ${m.restCompliance.prevPercent}% → ${m.restCompliance.currPercent}%; ${m.restCompliance.violations} rest exceptions in both months

Sources: ${comparisonData.sources.join(", ")}

Notes: ${comparisonData.notes}`

      return {
        id: Date.now().toString(),
        role: "assistant",
        content: responseText,
        timestamp: new Date(),
        data: { type: "monthChange", data: comparisonData },
      }
    }

    if (lowerQuery.includes("bidding") || lowerQuery.includes("bid")) {
      const targetMonth = month || "November"

      // Calculate bidding period dates based on target month
      const monthIndex = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ].indexOf(targetMonth)

      const prevMonthIndex = monthIndex > 0 ? monthIndex - 1 : 11
      const prevMonth = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ][prevMonthIndex]

      return {
        id: Date.now().toString(),
        role: "assistant",
        content: `Bidding for ${targetMonth} closes on ${prevMonth} 25th at 23:59 local time.\n\nKey dates:\n• Bid opening: ${prevMonth} 15th\n• Bid closing: ${prevMonth} 25th, 23:59\n• Awards published: ${prevMonth} 28th\n• Roster effective: ${targetMonth} 1st\n\nRemember to submit your preferences before the deadline!`,
        timestamp: new Date(),
      }
    }

    if (lowerQuery.includes("duty limit") || lowerQuery.includes("duty time") || lowerQuery.includes("maximum duty")) {
      return {
        id: Date.now().toString(),
        role: "assistant",
        content: `Flight Duty Period (FDP) limits per FAR Part 117:\n\n• 2 sectors: 13 hours maximum\n• 3-4 sectors: 12 hours maximum\n• 5-6 sectors: 11 hours maximum\n• 7+ sectors: 10 hours maximum\n\nThese limits vary based on:\n• Report time (acclimatized)\n• Number of flight segments\n• Augmented vs. non-augmented crew\n\nSource: FAR 117.13 - Flight Duty Period Limitations`,
        timestamp: new Date(),
      }
    }

    // Handle pairing queries
    if (lowerQuery.includes("pairing") || airportCode) {
      const baseAirport = airportCode || "LAX"
      const count = wantsMultiple ? 3 : 1
      const pairings = generateMockPairings(baseAirport, count, pairingNumber || undefined)

      const responseText = wantsMultiple
        ? `I found ${count} ${baseAirport} pairings${lowerQuery.includes("layover") ? " with two-day layovers" : ""} next month:`
        : `I found pairing ${pairings[0].pairingNumber}. Here are the details:`

      return {
        id: Date.now().toString(),
        role: "assistant",
        content: responseText,
        timestamp: new Date(),
        data: { type: "pairing", data: wantsMultiple ? pairings : pairings[0] },
      }
    }

    if (lowerQuery.includes("rest") || lowerQuery.includes("crew rule") || lowerQuery.includes("regulation")) {
      return {
        id: Date.now().toString(),
        role: "assistant",
        content: `Based on FAR Part 117, crew rest requirements are:\n\n• Minimum 10 hours rest between duty periods\n• Must include 8 hours of uninterrupted sleep opportunity\n• Rest facility requirements vary by flight duration\n• Maximum flight duty period: 9-13 hours depending on start time and sectors\n\nAdditional requirements:\n• 30 consecutive hours rest in any 168-hour period\n• Cumulative limitations apply for extended operations\n\nSource: FAR 117.25 - Flight Duty Period Limitations`,
        timestamp: new Date(),
      }
    }

    // Default fallback
    return {
      id: Date.now().toString(),
      role: "assistant",
      content: `I can help you with pairing lookups, crew rules, roster comparisons, and more. Try asking about a specific pairing number, comparing months, or crew regulations.`,
      timestamp: new Date(),
    }
  }

  const handleFeedback = (messageId: string, isPositive: boolean) => {
    console.log(`Feedback for ${messageId}: ${isPositive ? "positive" : "negative"}`)
    setShowFeedback(null)
  }

  return (
    <div className="flex h-screen flex-col bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <header className="shrink-0 border-b border-slate-200 bg-white px-6 py-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
            <Plane className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Flight Ops Roster Copilot</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">Crew scheduling assistant</p>
          </div>
        </div>
      </header>

      {/* Quick Actions */}
      <div className="shrink-0 border-b border-slate-200 bg-white px-6 py-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap gap-2">
          {quickActions.map((action) => (
            <Button
              key={action.label}
              variant="outline"
              size="sm"
              onClick={() => handleSend(action.query)}
              className="gap-2"
            >
              <action.icon className="h-4 w-4" />
              {action.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
        <div className="mx-auto max-w-3xl space-y-6">
          {messages.map((message) => (
            <div key={message.id} className={`flex gap-4 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
              {message.role === "assistant" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600">
                  <Plane className="h-4 w-4 text-white" />
                </div>
              )}

              <div className={`flex-1 space-y-3 ${message.role === "user" ? "max-w-md" : ""}`}>
                <Card
                  className={`p-4 ${message.role === "user" ? "bg-blue-600 text-white" : "bg-white dark:bg-slate-900"}`}
                >
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                </Card>

                {message.data?.type === "pairing" && (
                  <div className="space-y-3">
                    {Array.isArray(message.data.data) ? (
                      // Multiple pairings
                      message.data.data.map((pairing: any) => (
                        <Card key={pairing.pairingNumber} className="overflow-hidden">
                          <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                                  Pairing {pairing.pairingNumber}
                                </h3>
                                <p className="text-sm text-slate-600 dark:text-slate-400">
                                  {pairing.aircraft} • {pairing.crewBase}
                                </p>
                              </div>
                              <div className="flex gap-2">
                                <Badge variant="secondary">{pairing.totalDutyHours}h duty</Badge>
                                {pairing.hasLayover && (
                                  <Badge variant="outline">{pairing.layoverDays}-day layover</Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="p-4">
                            <div className="space-y-3">
                              {pairing.legs.map((leg: any, idx: number) => (
                                <div
                                  key={idx}
                                  className="flex items-center gap-4 rounded-lg border border-slate-200 p-3 dark:border-slate-800"
                                >
                                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950">
                                    <Plane className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                                        {leg.flight}
                                      </span>
                                      <span className="text-sm text-slate-600 dark:text-slate-400">{leg.date}</span>
                                    </div>
                                    <div className="mt-1 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                                      <MapPin className="h-3 w-3" />
                                      <span>{leg.from}</span>
                                      <span>→</span>
                                      <span>{leg.to}</span>
                                      <span className="ml-2">
                                        {leg.departure} - {leg.arrival}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </Card>
                      ))
                    ) : (
                      // Single pairing
                      <Card className="overflow-hidden">
                        <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                                Pairing {message.data.data.pairingNumber}
                              </h3>
                              <p className="text-sm text-slate-600 dark:text-slate-400">
                                {message.data.data.aircraft} • {message.data.data.crewBase}
                              </p>
                            </div>
                            <Badge variant="secondary">{message.data.data.totalDutyHours}h duty</Badge>
                          </div>
                        </div>
                        <div className="p-4">
                          <div className="space-y-3">
                            {message.data.data.legs.map((leg: any, idx: number) => (
                              <div
                                key={idx}
                                className="flex items-center gap-4 rounded-lg border border-slate-200 p-3 dark:border-slate-800"
                              >
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950">
                                  <Plane className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                                      {leg.flight}
                                    </span>
                                    <span className="text-sm text-slate-600 dark:text-slate-400">{leg.date}</span>
                                  </div>
                                  <div className="mt-1 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                                    <MapPin className="h-3 w-3" />
                                    <span>{leg.from}</span>
                                    <span>→</span>
                                    <span>{leg.to}</span>
                                    <span className="ml-2">
                                      {leg.departure} - {leg.arrival}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </Card>
                    )}
                  </div>
                )}

                {/* Data Visualizations */}
                {message.data?.type === "comparison" && (
                  <Card className="overflow-hidden">
                    <Tabs defaultValue="january" className="w-full">
                      <TabsList className="w-full rounded-none border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
                        <TabsTrigger value="january" className="flex-1">
                          January
                        </TabsTrigger>
                        <TabsTrigger value="february" className="flex-1">
                          February
                        </TabsTrigger>
                      </TabsList>
                      <TabsContent value="january" className="p-4">
                        <div className="grid gap-4 sm:grid-cols-3">
                          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                            <p className="text-sm text-slate-600 dark:text-slate-400">Total Pairings</p>
                            <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">
                              {message.data.data.metrics.pairings.prev}
                            </p>
                          </div>
                          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                            <p className="text-sm text-slate-600 dark:text-slate-400">Avg Duty Hours</p>
                            <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">
                              {message.data.data.metrics.avgCreditHours.prev}h
                            </p>
                          </div>
                          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                            <p className="text-sm text-slate-600 dark:text-slate-400">Crew Utilization</p>
                            <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">
                              {message.data.data.metrics.utilization.prevPercent}%
                            </p>
                          </div>
                        </div>
                      </TabsContent>
                      <TabsContent value="february" className="p-4">
                        <div className="grid gap-4 sm:grid-cols-3">
                          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                            <p className="text-sm text-slate-600 dark:text-slate-400">Total Pairings</p>
                            <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">
                              {message.data.data.metrics.pairings.curr}
                            </p>
                          </div>
                          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                            <p className="text-sm text-slate-600 dark:text-slate-400">Avg Duty Hours</p>
                            <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">
                              {message.data.data.metrics.avgCreditHours.curr}h
                            </p>
                          </div>
                          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                            <p className="text-sm text-slate-600 dark:text-slate-400">Crew Utilization</p>
                            <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">
                              {message.data.data.metrics.utilization.currPercent}%
                            </p>
                          </div>
                        </div>
                      </TabsContent>
                    </Tabs>
                  </Card>
                )}

                {/* Feedback */}
                {message.role === "assistant" && showFeedback === message.id && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-600 dark:text-slate-400">Was this helpful?</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleFeedback(message.id, true)}
                      className="h-7 gap-1 px-2"
                    >
                      <ThumbsUp className="h-3 w-3" />
                      Yes
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleFeedback(message.id, false)}
                      className="h-7 gap-1 px-2"
                    >
                      <ThumbsDown className="h-3 w-3" />
                      No
                    </Button>
                  </div>
                )}
              </div>

              {message.role === "user" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-200 dark:bg-slate-800">
                  <Users className="h-4 w-4 text-slate-700 dark:text-slate-300" />
                </div>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="shrink-0 border-t border-slate-200 bg-white px-6 py-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-3xl">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Ask about pairings, rules, or roster comparisons..."
              className="flex-1"
            />
            <Button onClick={() => handleSend()} size="icon">
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-500">
            This is a prototype with mock data for demonstration purposes
          </p>
        </div>
      </div>
    </div>
  )
}
