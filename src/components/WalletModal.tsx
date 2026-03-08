'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { X } from 'lucide-react';

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function WalletModal({ isOpen, onClose }: WalletModalProps) {
  if (!isOpen) return null;

  const wallets = [
    {
      name: 'Phantom',
      url: 'https://phantom.app',
      icon: '👻',
      description: 'Most popular Solana wallet'
    },
    {
      name: 'Solflare',
      url: 'https://solflare.com',
      icon: '🔥',
      description: 'Feature-rich Solana wallet'
    },
    {
      name: 'Magic Eden',
      url: 'https://magiceden.io',
      icon: '✨',
      description: 'NFT marketplace with wallet'
    }
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="w-full max-w-md bg-[#0F1419] border-blue-900/30">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div>
            <CardTitle className="text-white">Connect Wallet</CardTitle>
            <CardDescription className="text-gray-400">Select a wallet to connect</CardDescription>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </CardHeader>
        <CardContent className="space-y-3">
          {wallets.map((wallet) => (
            <a
              key={wallet.name}
              href={wallet.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block p-4 rounded-lg border border-blue-900/20 hover:border-blue-500/50 hover:bg-blue-950/20 transition-all group"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{wallet.icon}</span>
                <div className="flex-1">
                  <div className="font-medium text-white group-hover:text-blue-400 transition-colors">
                    {wallet.name}
                  </div>
                  <div className="text-sm text-gray-400">{wallet.description}</div>
                </div>
                <span className="text-gray-500 group-hover:text-blue-400 transition-colors">→</span>
              </div>
            </a>
          ))}
          <p className="text-xs text-gray-500 text-center pt-2">
            No wallet SDK required. Click to visit official website.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
