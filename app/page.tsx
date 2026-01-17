"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { UserButton, SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F9FAFB] p-6">
      {/* Header with User Button */}
      <div className="absolute top-6 right-6">
        <SignedIn>
          <UserButton afterSignOutUrl="/" />
        </SignedIn>
      </div>

      <div className="w-full max-w-[600px] flex flex-col justify-between min-h-[80vh]">
        <div className="flex-1 flex flex-col justify-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="space-y-4"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-[1.3] tracking-tight">
              2026년 운세,
              <br />
              지금 확인해보세요
            </h1>
            <p className="text-xl text-gray-500 font-medium">
              AI가 분석하는 나만의 신년 가이드
            </p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Link href="/horoscope" className="block w-full">
            <Button
              size="lg"
              className="w-full h-14 text-lg font-semibold bg-[#3182F6] hover:bg-[#1B64DA] text-white rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
            >
              내 운세 보기
            </Button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
