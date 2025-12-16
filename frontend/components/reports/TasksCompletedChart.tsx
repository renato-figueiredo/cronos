"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface TasksCompletedChartProps {
    data: {
        date: string
        count: number
    }[]
}

export function TasksCompletedChart({ data }: TasksCompletedChartProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Tasks Completed</CardTitle>
                <CardDescription>Daily task completion trend</CardDescription>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="count" fill="#3b82f6" />
                    </BarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    )
}
