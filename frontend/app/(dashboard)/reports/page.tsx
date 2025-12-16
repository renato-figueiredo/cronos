"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, FileSpreadsheet, Table as TableIcon } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { reportService, DetailedTask } from "@/services/reportService"
import { TasksCompletedChart } from "@/components/reports/TasksCompletedChart"
import { HoursWorkedChart } from "@/components/reports/HoursWorkedChart"
import { DataTable } from "@/components/ui/data-table"
import { detailedReportColumns } from "@/components/reports/detailed-report-columns"
import { exportToExcel, exportToCSV, openInGoogleSheets } from "@/lib/exportUtils"
import { toastService } from "@/lib/toastService"

export default function ReportsPage() {
    const [period, setPeriod] = useState("7")
    const [tasksCompleted, setTasksCompleted] = useState<any>({ summary: [] })
    const [hoursWorked, setHoursWorked] = useState<any>({ summary: [] })
    const [monthlySummary, setMonthlySummary] = useState<any>(null)
    const [detailedData, setDetailedData] = useState<DetailedTask[]>([])
    const [loading, setLoading] = useState(true)

    const fetchData = async () => {
        setLoading(true)
        try {
            const [completed, hours, monthly, detailed] = await Promise.all([
                reportService.getTasksCompleted(period),
                reportService.getHoursWorked(period),
                reportService.getMonthlySummary(),
                reportService.getDetailedReport(period),
            ])

            setTasksCompleted(completed)
            setHoursWorked(hours)
            setMonthlySummary(monthly)
            setDetailedData(detailed)
        } catch (error) {
            console.error("Failed to fetch reports", error)
            toastService.error("Failed to load reports", "Please try again")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [period])

    const handleExportExcel = () => {
        exportToExcel(detailedData, `cronos-report-${period}days`)
        toastService.success("Exported to Excel", "Report downloaded successfully")
    }

    const handleExportCSV = () => {
        exportToCSV(detailedData, `cronos-report-${period}days`)
        toastService.success("Exported to CSV", "Report downloaded successfully")
    }

    const handleOpenGoogleSheets = () => {
        openInGoogleSheets(detailedData, `Cronos Report - ${period} days`)
        toastService.info("Opening Google Sheets", "Opening in new tab...")
    }

    if (loading) {
        return <div className="text-center py-10">Loading reports...</div>
    }

    return (
        <div className="flex-1 space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Reports</h2>
                <Select value={period} onValueChange={setPeriod}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Select period" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="7">Last 7 days</SelectItem>
                        <SelectItem value="14">Last 14 days</SelectItem>
                        <SelectItem value="30">Last 30 days</SelectItem>
                        <SelectItem value="60">Last 60 days</SelectItem>
                        <SelectItem value="90">Last 90 days</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Monthly Summary Card */}
            {monthlySummary && (
                <Card>
                    <CardHeader>
                        <CardTitle>Monthly Summary - {monthlySummary.month}</CardTitle>
                        <CardDescription>Overview of this month's activity</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Completed Tasks</p>
                                <p className="text-2xl font-bold">{monthlySummary.completedTasks}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Total Tasks</p>
                                <p className="text-2xl font-bold">{monthlySummary.totalTasks}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Total Hours</p>
                                <p className="text-2xl font-bold">{monthlySummary.totalHours}h</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Avg Hours/Day</p>
                                <p className="text-2xl font-bold">{monthlySummary.averageHoursPerDay}h</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Charts */}
            <div className="grid gap-6 md:grid-cols-2">
                <TasksCompletedChart data={tasksCompleted.summary} />
                <HoursWorkedChart data={hoursWorked.summary} />
            </div>

            {/* Detailed Report Table */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Detailed Report</CardTitle>
                            <CardDescription>All tasks in the selected period</CardDescription>
                        </div>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={handleExportCSV}>
                                <TableIcon className="h-4 w-4 mr-2" />
                                CSV
                            </Button>
                            <Button variant="outline" size="sm" onClick={handleExportExcel}>
                                <Download className="h-4 w-4 mr-2" />
                                Excel
                            </Button>
                            <Button variant="outline" size="sm" onClick={handleOpenGoogleSheets}>
                                <FileSpreadsheet className="h-4 w-4 mr-2" />
                                Google Sheets
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <DataTable
                        columns={detailedReportColumns}
                        data={detailedData}
                        searchPlaceholder="Search tasks..."
                        searchColumn="title"
                    />
                </CardContent>
            </Card>
        </div>
    )
}
