"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { processCaseAction } from "@/app/actions";
import { ADRCaseData } from "@/lib/gemini";
import { Loader2, Upload } from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

// import { useToast } from "@/components/ui/use-toast"; // Manual toast implementation pending or we use basic alert for MVP

interface ADRFormProps {
    onDataReceived: (data: ADRCaseData) => void;
}

const SAMPLE_CASE = `76-year-old female patient experienced severe abdominal pain and nausea 2 days after starting Metformin 500mg BID. She was admitted to the ER and diagnosed with Lactic Acidosis. The drug was discontinued, and she recovered after supportive care. Patient weight is 65kg.`;

export function ADRForm({ onDataReceived }: ADRFormProps) {
    const [text, setText] = useState("");
    const [provider, setProvider] = useState("Auto");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!text) return;

        setIsLoading(true);
        setError(null);

        const result = await processCaseAction(text, provider);

        if (result.success && result.data) {
            onDataReceived(result.data);
        } else {
            setError(result.error || "An unknown error occurred.");
        }

        setIsLoading(false);
    };

    const loadSample = () => {
        setText(SAMPLE_CASE);
    };

    return (
        <Card className="w-full">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle>Case Intake</CardTitle>
                        <CardDescription>Enter clinical narrative or adverse event description.</CardDescription>
                    </div>
                    <div className="w-[140px]">
                        <Select value={provider} onValueChange={setProvider}>
                            <SelectTrigger>
                                <SelectValue placeholder="Model" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Auto">Auto (Smart)</SelectItem>
                                <SelectItem value="OpenAI">OpenAI (GPT-4o)</SelectItem>
                                <SelectItem value="DeepSeek">DeepSeek</SelectItem>
                                <SelectItem value="Groq">Groq (Llama 3)</SelectItem>
                                <SelectItem value="Gemini">Gemini</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </CardHeader>
            <form onSubmit={handleSubmit}>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="case-text">Clinical Narrative</Label>
                            <Button type="button" variant="ghost" size="sm" onClick={loadSample} className="h-6 text-xs text-blue-600">Load Sample</Button>
                        </div>
                        <Textarea
                            id="case-text"
                            placeholder="Paste patient case details, clinical notes, or AE report here..."
                            className="min-h-[200px] font-mono text-sm leading-relaxed"
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            disabled={isLoading}
                        />
                    </div>

                    <div className="rounded-md border border-dashed p-4 flex flex-col items-center justify-center text-muted-foreground bg-muted/20 cursor-not-allowed opacity-60">
                        <Upload className="h-6 w-6 mb-2" />
                        <span className="text-xs">Drag & drop PDF/Docx files (Coming Soon)</span>
                    </div>

                    {error && (
                        <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive font-medium">
                            {error}
                        </div>
                    )}

                </CardContent>
                <CardFooter className="flex justify-between">
                    <Button variant="outline" type="button" onClick={() => setText("")} disabled={isLoading}>
                        Clear
                    </Button>
                    <Button type="submit" disabled={isLoading || !text}>
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Processing...
                            </>
                        ) : (
                            "Process Case"
                        )}
                    </Button>
                </CardFooter>
            </form>
        </Card>
    );
}
