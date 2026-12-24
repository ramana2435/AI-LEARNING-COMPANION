'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAppStore } from '@/store/app-store';
import { MainLayout } from '@/components/layout/MainLayout';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { LoadingScreen } from '@/components/LoadingScreen';
import type { DoubtTreeTransfer } from '@/types';

export default function HomePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { 
    currentTopic, 
    isLoading, 
    transferData,
    processTransfer,
    setError,
    setLoading 
  } = useAppStore();

  // Handle transfer from browser extension
  useEffect(() => {
    const transferId = searchParams.get('transferId');
    const source = searchParams.get('source');
    
    if (transferId && source === 'extension') {
      handleExtensionTransfer(transferId);
    }
  }, [searchParams]);

  const handleExtensionTransfer = async (transferId: string) => {
    try {
      setLoading(true);
      
      // Try to get transfer data from multiple sources
      let transfer = transferData;
      
      if (!transfer) {
        // Try to fetch from extension storage or API
        const result = await fetchTransferData(transferId);
        transfer = result || undefined;
      }
      
      if (transfer && transfer.transferId === transferId) {
        const topic = await processTransfer(transferId);
        
        if (topic) {
          // Navigate to the new topic
          router.push(`/topic/${encodeURIComponent(transfer.parentTopic)}/${encodeURIComponent(transfer.childTopic)}`);
        }
      } else {
        throw new Error('Transfer data not found or expired');
      }
    } catch (error) {
      console.error('Extension transfer failed:', error);
      setError(error instanceof Error ? error.message : 'Failed to process transfer from extension');
    } finally {
      setLoading(false);
    }
  };

  const fetchTransferData = async (transferId: string): Promise<DoubtTreeTransfer | null> => {
    // This would normally fetch from an API or extension storage
    // For now, we'll simulate the data structure
    console.log('Fetching transfer data for:', transferId);
    
    // In production, this would be:
    // const response = await fetch(`/api/transfers/${transferId}`);
    // return response.json();
    
    return null;
  };

  if (isLoading) {
    return <LoadingScreen message="Processing your doubt from browser extension..." />;
  }

  if (currentTopic) {
    return <MainLayout />;
  }

  return <WelcomeScreen />;
}