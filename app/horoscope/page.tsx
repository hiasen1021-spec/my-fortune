"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Check, ChevronRight, History, Calendar as CalendarIcon } from "lucide-react";
import { UserButton, SignedIn, SignedOut, RedirectToSignIn } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card } from "@/components/ui/card"; // Assuming Card component exists or use div
import { ScrollArea } from "@/components/ui/scroll-area"; // Recommended for history list

// Types
type Topic = {
    id: string;
    label: string;
    emoji: string;
};

const TOPICS: Topic[] = [
    { id: "커리어/진로", label: "커리어/진로", emoji: "💼" },
    { id: "재물/금전운", label: "재물/금전운", emoji: "💰" },
    { id: "연애/인간관계", label: "연애/인간관계", emoji: "💕" },
    { id: "건강", label: "건강", emoji: "🏃" },
    { id: "학업/성장", label: "학업/성장", emoji: "📚" },
    { id: "종합운세", label: "종합운세", emoji: "✨" },
];

export default function HoroscopeFunnel() {
    const [step, setStep] = useState(0);
    const [name, setName] = useState("");
    const [birthDate, setBirthDate] = useState<Date | undefined>(undefined);
    const [topic, setTopic] = useState("");
    const [result, setResult] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    // Convex hooks
    const saveHoroscope = useMutation(api.horoscope.save);
    const history = useQuery(api.horoscope.list);

    const steps = ["name", "date", "topic", "result"];

    const handleNext = () => setStep((prev) => Math.min(prev + 1, steps.length - 1));
    const handleBack = () => setStep((prev) => Math.max(prev - 1, 0));

    const submitHoroscope = async (topicOverride?: string) => {
        setIsLoading(true);
        setStep(3); // Result step

        const currentTopic = topicOverride || topic;

        try {
            const payload = {
                name,
                birthDate: birthDate ? format(birthDate, "yyyy-MM-dd") : "",
                topic: currentTopic,
            };

            console.log("Submitting horoscope with data:", payload);

            const response = await fetch("/api/horoscope", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                // Try to parse error message
                const errorData = await response.json().catch(() => ({}));
                const errorMsg = errorData.details || errorData.error || "운세 생성에 실패했습니다.";
                throw new Error(errorMsg);
            }

            const reader = response.body?.getReader();
            const decoder = new TextDecoder();
            let accumulatedText = "";

            if (reader) {
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    const chunk = decoder.decode(value, { stream: true });
                    accumulatedText += chunk;
                    setResult(accumulatedText);
                }

                // Save to Convex DB after generation is complete
                if (accumulatedText) {
                    await saveHoroscope({
                        name,
                        birthDate: birthDate ? format(birthDate, "yyyy-MM-dd") : "",
                        topic: currentTopic,
                        result: accumulatedText,
                    });
                }
            }
        } catch (error) {
            console.error("Horoscope error:", error);
            const errorMessage = error instanceof Error ? error.message : "알 수 없는 오류가 발생했습니다.";
            setResult(`❌ ${errorMessage}\n\n💡 Google AI API 키가 .env.local 파일에 올바르게 설정되어 있는지 확인해주세요.`);
        } finally {
            setIsLoading(false);
        }
    };

    const variants = {
        enter: (direction: number) => ({
            x: direction > 0 ? 50 : -50,
            opacity: 0,
        }),
        center: {
            zIndex: 1,
            x: 0,
            opacity: 1,
        },
        exit: (direction: number) => ({
            zIndex: 0,
            x: direction < 0 ? 50 : -50,
            opacity: 0,
        }),
    };

    return (
        <>
            <SignedOut>
                <RedirectToSignIn />
            </SignedOut>
            <SignedIn>
                <div className="min-h-screen bg-[#F9FAFB] flex flex-col items-center p-6">
                    <div className="w-full max-w-[600px] flex-1 flex flex-col cursor-default">
                        {/* Header */}
                        <header className="flex items-center justify-between h-14 mb-8">
                            <div>
                                {step > 0 && step < 3 && (
                                    <button
                                        onClick={handleBack}
                                        className="p-2 -ml-2 hover:bg-gray-100 rounded-full transition-colors"
                                    >
                                        <ArrowLeft className="w-6 h-6 text-gray-800" />
                                    </button>
                                )}
                            </div>
                            <div>
                                <UserButton afterSignOutUrl="/" />
                            </div>
                        </header>

                        {/* Funnel Content */}
                        <div className="flex-1 relative overflow-hidden">
                            <AnimatePresence mode="wait" custom={1}>

                                {/* Step 0: Name */}
                                {step === 0 && (
                                    <motion.div
                                        key="name"
                                        custom={1}
                                        variants={variants}
                                        initial="enter"
                                        animate="center"
                                        exit="exit"
                                        transition={{ duration: 0.4, type: "spring", stiffness: 100, damping: 20 }}
                                        className="space-y-8"
                                    >
                                        <h2 className="text-3xl font-bold text-gray-900 leading-tight">
                                            반가워요!<br />이름이 무엇인가요?
                                        </h2>
                                        <div className="space-y-2">
                                            <Input
                                                autoFocus
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                placeholder="이름 입력"
                                                className="text-2xl h-16 px-4 bg-transparent border-b-2 border-gray-200 rounded-none focus-visible:ring-0 focus-visible:border-blue-500 transition-colors placeholder:text-gray-300"
                                            />
                                        </div>
                                        <div className="pt-8">
                                            <Button
                                                onClick={handleNext}
                                                disabled={!name.trim()}
                                                className="w-full h-14 text-lg bg-[#3182F6] hover:bg-[#1B64DA] rounded-2xl disabled:bg-gray-200 disabled:text-gray-400"
                                            >
                                                다음
                                            </Button>
                                        </div>
                                    </motion.div>
                                )}

                                {/* Step 1: Date */}
                                {step === 1 && (
                                    <motion.div
                                        key="date"
                                        custom={1}
                                        variants={variants}
                                        initial="enter"
                                        animate="center"
                                        exit="exit"
                                        transition={{ duration: 0.4 }}
                                        className="space-y-8"
                                    >
                                        <div className="space-y-2">
                                            <p className="text-[#3182F6] font-medium text-lg">{name}님,</p>
                                            <h2 className="text-3xl font-bold text-gray-900 leading-tight">
                                                언제 태어나셨나요?
                                            </h2>
                                        </div>
                                        <div className="flex justify-center bg-white p-4 rounded-3xl shadow-sm border border-gray-100">
                                            <Calendar
                                                mode="single"
                                                selected={birthDate}
                                                onSelect={setBirthDate}
                                                disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                                                initialFocus
                                                className="p-0"
                                            />
                                        </div>
                                        <div className="pt-4">
                                            <Button
                                                onClick={handleNext}
                                                disabled={!birthDate}
                                                className="w-full h-14 text-lg bg-[#3182F6] hover:bg-[#1B64DA] rounded-2xl disabled:bg-gray-200 disabled:text-gray-400"
                                            >
                                                다음
                                            </Button>
                                        </div>
                                    </motion.div>
                                )}

                                {/* Step 2: Topic */}
                                {step === 2 && (
                                    <motion.div
                                        key="topic"
                                        custom={1}
                                        variants={variants}
                                        initial="enter"
                                        animate="center"
                                        exit="exit"
                                        transition={{ duration: 0.4 }}
                                        className="space-y-8"
                                    >
                                        <h2 className="text-3xl font-bold text-gray-900 leading-tight">
                                            무엇이 가장<br />궁금하신가요?
                                        </h2>
                                        <div className="grid grid-cols-2 gap-3">
                                            {TOPICS.map((t) => (
                                                <button
                                                    key={t.id}
                                                    onClick={() => {
                                                        setTopic(t.id);
                                                        submitHoroscope(t.id);
                                                    }}
                                                    className={`p-6 rounded-2xl text-left transition-all border-2 ${topic === t.id
                                                        ? "border-[#3182F6] bg-blue-50"
                                                        : "border-transparent bg-white hover:bg-gray-50 shadow-sm"
                                                        }`}
                                                >
                                                    <div className="text-3xl mb-2">{t.emoji}</div>
                                                    <div className={`font-semibold ${topic === t.id ? "text-[#3182F6]" : "text-gray-700"}`}>
                                                        {t.label}
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}

                                {/* Step 3: Result */}
                                {step === 3 && (
                                    <motion.div
                                        key="result"
                                        custom={1}
                                        variants={variants}
                                        initial="enter"
                                        animate="center"
                                        exit="exit"
                                        transition={{ duration: 0.4 }}
                                        className="space-y-6 pb-12"
                                    >
                                        <div className="space-y-2">
                                            <h2 className="text-3xl font-bold text-gray-900 leading-tight">
                                                2026년 {name}님의<br />
                                                <span className="text-[#3182F6]">{topic}</span> 운세입니다
                                            </h2>
                                        </div>

                                        <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-gray-100 min-h-[300px]">
                                            {isLoading && !result ? (
                                                <div className="h-full flex flex-col items-center justify-center space-y-4 py-12">
                                                    <div className="w-10 h-10 border-4 border-gray-100 border-t-[#3182F6] rounded-full animate-spin" />
                                                    <p className="text-gray-400 animate-pulse">운세를 분석하고 있어요...</p>
                                                </div>
                                            ) : (
                                                <div className="prose prose-lg text-gray-700 leading-relaxed whitespace-pre-wrap animate-in fade-in duration-1000">
                                                    {result}
                                                </div>
                                            )}
                                        </div>

                                        {!isLoading && (
                                            <Button
                                                onClick={() => {
                                                    setStep(0);
                                                    setName("");
                                                    setBirthDate(undefined);
                                                    setTopic("");
                                                    setResult("");
                                                }}
                                                className="w-full h-14 text-lg bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-2xl"
                                            >
                                                처음으로
                                            </Button>
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
                {/* History Section */}
                <div className="w-full max-w-[600px] mt-12 mb-20">
                    <div className="flex items-center gap-2 mb-6 px-4">
                        <History className="w-5 h-5 text-gray-500" />
                        <h3 className="text-lg font-semibold text-gray-700">내 운세 기록</h3>
                    </div>

                    {!history ? (
                        <div className="text-center py-12">
                            <div className="w-8 h-8 border-4 border-gray-100 border-t-[#3182F6] rounded-full animate-spin mx-auto" />
                        </div>
                    ) : history.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-3xl border border-gray-100 mx-4">
                            <p className="text-gray-400">아직 운세 기록이 없어요</p>
                        </div>
                    ) : (
                        <div className="space-y-4 px-4 pb-12">
                            {history.map((item) => (
                                <motion.div
                                    key={item._id}
                                    layout
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    onClick={() => {
                                        setName(item.name);
                                        setBirthDate(new Date(item.birthDate));
                                        setTopic(item.topic);
                                        setResult(item.result);
                                        setStep(3); // Result view
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                    className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all cursor-pointer group active:scale-[0.98]"
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <div className="flex items-center gap-2">
                                            <span className="text-2xl">{TOPICS.find(t => t.id === item.topic)?.emoji}</span>
                                            <span className="font-bold text-gray-900">{item.topic}</span>
                                        </div>
                                        <span className="text-sm text-gray-400">
                                            {format(item._creationTime, "yyyy.MM.dd")}
                                        </span>
                                    </div>
                                    <p className="text-gray-600 line-clamp-2 text-sm leading-relaxed">
                                        {item.result}
                                    </p>
                                    <div className="mt-4 flex items-center text-[#3182F6] text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                                        다시 보기 <ChevronRight className="w-4 h-4 ml-1" />
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </SignedIn>
        </>
    );
}
