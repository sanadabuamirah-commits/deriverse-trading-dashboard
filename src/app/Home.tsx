'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, BarChart3, BookOpen, TrendingUp, AlertTriangle } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0A0F1C] to-[#0F1419]">
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">Deriverse Trading Analytics</h1>
            <p className="text-xl text-gray-300 mb-8">
              Professional trading dashboard for Solana-based derivatives. Track PnL, analyze performance, and manage risk with institutional-grade metrics.
            </p>
            <Link href="/dashboard">
              <Button size="lg" className="gap-2 bg-blue-600 hover:bg-blue-700">
                Open Dashboard <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
            <Card className="bg-[#0F1419] border-blue-900/30">
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <TrendingUp className="w-6 h-6 text-green-400" />
                  <CardTitle className="text-white">Real-Time Analytics</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-400">
                  Track total, realized, and unrealized PnL with visual performance indicators. Monitor equity curves and drawdown analysis in real-time.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="bg-[#0F1419] border-blue-900/30">
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <BarChart3 className="w-6 h-6 text-blue-400" />
                  <CardTitle className="text-white">Performance Metrics</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-400">
                  Calculate Sharpe ratio, Sortino ratio, profit factor, expectancy, and Kelly criterion for comprehensive strategy evaluation.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="bg-[#0F1419] border-blue-900/30">
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <BookOpen className="w-6 h-6 text-purple-400" />
                  <CardTitle className="text-white">Trading Journal</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-400">
                  Document emotions, strategies, and lessons learned. Track behavioral patterns and improve trading discipline over time.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="bg-[#0F1419] border-blue-900/30">
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <AlertTriangle className="w-6 h-6 text-red-400" />
                  <CardTitle className="text-white">Risk Management</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-gray-400">
                  Monitor liquidation risk, drawdown levels, and position sizing. Detect behavioral patterns that increase risk.
                </CardDescription>
              </CardContent>
            </Card>
          </div>

          {/* CTA Section */}
          <div className="text-center">
            <p className="text-gray-400 mb-4">Ready to analyze your trading performance?</p>
            <Link href="/dashboard">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                Launch Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
