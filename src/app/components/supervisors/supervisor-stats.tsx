'use client';

import React, { useState, useEffect } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { supervisionsApi } from '../../lib/api/supervisions-api';
import { assessmentsApi } from '../../lib/api/assessments-api';
import { LoadingSpinner } from '../../components/shared/loading-spinner';
import { Calendar, TrendingUp, PieChart as PieChartIcon, BarChart3 } from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

interface SupervisorStatsProps {
    supervisorId: string;
}

export function SupervisorStats({ supervisorId }: SupervisorStatsProps) {
    const [loading, setLoading] = useState(true);
    const [supervisionStats, setSupervisionStats] = useState<any>(null);
    const [assessmentData, setAssessmentData] = useState<any[]>([]);
    const [monthlyData, setMonthlyData] = useState<any[]>([]);

    useEffect(() => {
        fetchStats();
    }, [supervisorId]);

    const fetchStats = async () => {
        try {
            setLoading(true);

            const [supervisionStatsRes, assessmentsRes] = await Promise.all([
                supervisionsApi.getStats(supervisorId),
                assessmentsApi.getAll(0, 100, { supervisorId }),
            ]);

            setSupervisionStats(supervisionStatsRes);

            // Process assessment data
            if (assessmentsRes.data.length > 0) {
                const aspectData = assessmentsRes.data.reduce((acc: any, assessment) => {
                    const aspect = assessment.aspectName;
                    if (!acc[aspect]) {
                        acc[aspect] = {
                            name: aspect,
                            score: 0,
                            count: 0,
                        };
                    }
                    acc[aspect].score += assessment.score;
                    acc[aspect].count += 1;
                    return acc;
                }, {});

                const aspectArray = Object.values(aspectData).map((item: any) => ({
                    ...item,
                    average: item.score / item.count,
                }));

                setAssessmentData(aspectArray);

                // Generate monthly data
                const monthlyMap: Record<string, any> = {};
                assessmentsRes.data.forEach((assessment: any) => {
                    const month = new Date(assessment.createdAt).toLocaleDateString('id-ID', {
                        month: 'short',
                    });
                    if (!monthlyMap[month]) {
                        monthlyMap[month] = {
                            month,
                            supervisi: 0,
                            penilaian: 0,
                            rataNilai: 0,
                            totalScore: 0,
                            count: 0,
                        };
                    }
                    monthlyMap[month].penilaian += 1;
                    monthlyMap[month].totalScore += assessment.score;
                    monthlyMap[month].count += 1;
                });

                // Add supervision data to months
                if (supervisionStatsRes.byMonth) {
                    Object.entries(supervisionStatsRes.byMonth).forEach(([month, count]: [string, any]) => {
                        const monthName = new Date(month + '-01').toLocaleDateString('id-ID', {
                            month: 'short',
                        });
                        if (monthlyMap[monthName]) {
                            monthlyMap[monthName].supervisi += count;
                        }
                    });
                }

                const monthlyArray = Object.values(monthlyMap).map((item: any) => ({
                    ...item,
                    rataNilai: item.totalScore / item.count,
                }));

                setMonthlyData(monthlyArray);
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <LoadingSpinner message="Memuat statistik..." />;
    }

    const supervisionTypeData = supervisionStats?.byType ?
        Object.entries(supervisionStats.byType).map(([name, value]) => ({
            name,
            value,
        })) : [];

    const supervisionStatusData = supervisionStats?.byStatus ?
        Object.entries(supervisionStats.byStatus).map(([name, value]) => ({
            name,
            value,
        })) : [];

    return (
        <div className="space-y-6">
            <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="overview">
                        <TrendingUp className="mr-2 h-4 w-4" />
                        Overview
                    </TabsTrigger>
                    <TabsTrigger value="supervisions">
                        <Calendar className="mr-2 h-4 w-4" />
                        Supervisi
                    </TabsTrigger>
                    <TabsTrigger value="assessments">
                        <BarChart3 className="mr-2 h-4 w-4" />
                        Penilaian
                    </TabsTrigger>
                    <TabsTrigger value="monthly">
                        <PieChartIcon className="mr-2 h-4 w-4" />
                        Bulanan
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Distribusi Tipe Supervisi</CardTitle>
                                <CardDescription>Berdasarkan metode supervisi</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <PieChart>
                                        <Pie
                                            data={supervisionTypeData}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                                            outerRadius={80}
                                            fill="#8884d8"
                                            dataKey="value"
                                        >
                                            {supervisionTypeData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Status Supervisi</CardTitle>
                                <CardDescription>Distribusi status supervisi</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={supervisionStatusData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" />
                                        <YAxis />
                                        <Tooltip />
                                        <Bar dataKey="value" fill="#8884d8" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="supervisions">
                    <Card>
                        <CardHeader>
                            <CardTitle>Statistik Supervisi</CardTitle>
                            <CardDescription>Data supervisi berdasarkan waktu</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {monthlyData.length > 0 ? (
                                <ResponsiveContainer width="100%" height={400}>
                                    <LineChart data={monthlyData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="month" />
                                        <YAxis yAxisId="left" />
                                        <YAxis yAxisId="right" orientation="right" />
                                        <Tooltip />
                                        <Legend />
                                        <Line
                                            yAxisId="left"
                                            type="monotone"
                                            dataKey="supervisi"
                                            stroke="#8884d8"
                                            name="Jumlah Supervisi"
                                        />
                                        <Line
                                            yAxisId="right"
                                            type="monotone"
                                            dataKey="penilaian"
                                            stroke="#82ca9d"
                                            name="Jumlah Penilaian"
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="text-center py-12 text-muted-foreground">
                                    <Calendar className="h-12 w-12 mx-auto mb-3" />
                                    <p>Belum ada data supervisi</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="assessments">
                    <Card>
                        <CardHeader>
                            <CardTitle>Analisis Aspek Penilaian</CardTitle>
                            <CardDescription>Rata-rata nilai per aspek penilaian</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {assessmentData.length > 0 ? (
                                <ResponsiveContainer width="100%" height={400}>
                                    <BarChart data={assessmentData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" />
                                        <YAxis domain={[0, 5]} />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="average" name="Rata-rata Nilai" fill="#8884d8" />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="text-center py-12 text-muted-foreground">
                                    <BarChart3 className="h-12 w-12 mx-auto mb-3" />
                                    <p>Belum ada data penilaian</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="monthly">
                    <Card>
                        <CardHeader>
                            <CardTitle>Trend Bulanan</CardTitle>
                            <CardDescription>Perkembangan supervisi dan penilaian per bulan</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {monthlyData.length > 0 ? (
                                <ResponsiveContainer width="100%" height={400}>
                                    <LineChart data={monthlyData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="month" />
                                        <YAxis yAxisId="left" />
                                        <YAxis yAxisId="right" orientation="right" />
                                        <Tooltip />
                                        <Legend />
                                        <Line
                                            yAxisId="left"
                                            type="monotone"
                                            dataKey="supervisi"
                                            stroke="#8884d8"
                                            name="Supervisi"
                                            strokeWidth={2}
                                        />
                                        <Line
                                            yAxisId="right"
                                            type="monotone"
                                            dataKey="rataNilai"
                                            stroke="#ff7300"
                                            name="Rata-rata Nilai"
                                            strokeWidth={2}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="text-center py-12 text-muted-foreground">
                                    <TrendingUp className="h-12 w-12 mx-auto mb-3" />
                                    <p>Belum ada data bulanan</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}