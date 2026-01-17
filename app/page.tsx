"use client";

import { useState } from "react";
import { ADRForm } from "@/components/ADRForm";
import { Dashboard } from "@/components/Dashboard";
import { ADRCaseData } from "@/lib/gemini";
import { Activity, ShieldCheck } from "lucide-react";

export default function Home() {
  const [caseData, setCaseData] = useState<ADRCaseData | null>(null);

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Navbar */}
      <header className="sticky top-0 z-30 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <div className="mr-4 hidden md:flex">
            <a className="mr-6 flex items-center space-x-2" href="/">
              <ShieldCheck className="h-6 w-6 text-blue-600" />
              <span className="hidden font-bold sm:inline-block">AI ADR Processor</span>
            </a>
          </div>
          <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
            <div className="w-full flex-1 md:w-auto md:flex-none">
              <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-md">
                Powered by Multi-LLM AI
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="container py-8 md:py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">

          {/* Left Column: Input */}
          <div className="md:col-span-4 lg:col-span-4 space-y-6">
            <div className="md:sticky md:top-20">
              <div className="mb-4">
                <h1 className="text-3xl font-extrabold leading-tight tracking-tighter md:text-4xl">
                  Auto-Code <br className="hidden md:inline" />
                  Safety Cases
                </h1>
                <p className="max-w-[700px] text-lg text-muted-foreground mt-2">
                  Transform unstructured clinical text into structured format with MedDRA coding.
                </p>
              </div>
              <ADRForm onDataReceived={setCaseData} />

              <div className="mt-8 text-xs text-slate-400">
                <p className="flex items-center gap-1"><Activity className="h-3 w-3" /> HIPAA/GDPR Notice: Do not upload PII in this demo environment.</p>
              </div>
            </div>
          </div>

          {/* Right Column: Results */}
          <div className="md:col-span-8 lg:col-span-8">
            <Dashboard data={caseData} />
          </div>

        </div>
      </div>
    </main>
  );
}
