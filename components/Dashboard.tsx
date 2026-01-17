"use client";

import { ADRCaseData } from "@/lib/gemini";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle, User, Pill, FileText, CheckCircle } from "lucide-react";

interface DashboardProps {
    data: ADRCaseData | null;
}

export function Dashboard({ data }: DashboardProps) {
    if (!data) {
        return (
            <div className="flex h-full flex-col items-center justify-center p-8 text-center text-muted-foreground border-2 border-dashed rounded-lg">
                <FileText className="h-12 w-12 opacity-50 mb-4" />
                <h3 className="text-lg font-medium">No Case Processed</h3>
                <p>Submit a clinical narrative to see the analysis here.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-500">

            {/* Patient & Summary */}
            <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Patient Demographics</CardTitle>
                        <div className="flex items-center gap-2">
                            {data.provider && (
                                <span className="text-[10px] uppercase font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full dark:bg-slate-800 dark:text-slate-300">
                                    {data.provider}
                                </span>
                            )}
                            <User className="h-4 w-4 text-muted-foreground" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{data.patientDemographics.age || "N/A"} / {data.patientDemographics.gender || "Unknown"}</div>
                        <p className="text-xs text-muted-foreground">
                            Weight: {data.patientDemographics.weight || "Not reported"}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Suspect Drugs</CardTitle>
                        <Pill className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col gap-1">
                            {data.suspectDrugs.map((drug, i) => (
                                <div key={i} className="font-bold text-lg">{drug.name} <span className="text-xs font-normal text-muted-foreground">({drug.dosage || "?"})</span></div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Adverse Events Table */}
            <Card className="col-span-2">
                <CardHeader>
                    <CardTitle>Adverse Events & MedDRA Coding</CardTitle>
                    <CardDescription>Auto-coded events with seriousness criteria</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Verbatim Term</TableHead>
                                <TableHead>MedDRA PT (Preferred Term)</TableHead>
                                <TableHead>SOC (System Organ Class)</TableHead>
                                <TableHead>Seriousness</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {data.adverseEvents.map((event, index) => (
                                <TableRow key={index}>
                                    <TableCell className="font-medium">{event.term}</TableCell>
                                    <TableCell className="text-blue-600 font-medium">{event.meddra.pt || "Uncoded"}</TableCell>
                                    <TableCell className="text-xs text-muted-foreground">{event.meddra.soc || "Uncoded"}</TableCell>
                                    <TableCell>
                                        {event.seriousnessCriteria.length > 0 ? (
                                            <div className="flex flex-wrap gap-1">
                                                {event.seriousnessCriteria.map(c => (
                                                    <span key={c} className="inline-flex items-center rounded-full border border-red-200 bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
                                                        {c}
                                                    </span>
                                                ))}
                                            </div>
                                        ) : (
                                            <span className="text-xs text-muted-foreground">Non-serious</span>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Narrative & Missing Info */}
            <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm">Generated Narrative</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                            {data.narrativeSummary}
                        </p>
                    </CardContent>
                </Card>

                <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-950/20 dark:border-yellow-900">
                    <CardHeader className="flex flex-row items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-500" />
                        <CardTitle className="text-sm text-yellow-800 dark:text-yellow-500">Missing Information</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="list-disc pl-4 text-sm text-yellow-800 dark:text-yellow-400">
                            {data.missingInformation.length > 0 ? (
                                data.missingInformation.map((item, i) => (
                                    <li key={i}>{item}</li>
                                ))
                            ) : (
                                <li>No critical information missing.</li>
                            )}
                        </ul>
                    </CardContent>
                </Card>
            </div>

        </div>
    );
}
