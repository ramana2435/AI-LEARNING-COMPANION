'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAppStore } from '@/store/app-store';
import { MainLayout } from '@/components/layout/MainLayout';
import { LoadingScreen } from '@/components/LoadingScreen';
import { ErrorScreen } from '@/components/ErrorScreen';
import type { DoubtTreeTransfer } from '@/types';

export default function TopicPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { 
    topics,
    currentTopic,
    setCurrentTopic,
    addTopic,
    isLoading,
    error,
    setLoading,
    setError,
    processTransfer,
    transferData,
    setTransferData
  } = useAppStore();

  useEffect(() => {
    const parent = searchParams.get('parent');
    const child = searchParams.get('child');
    const transferId = searchParams.get('transferId');
    const source = searchParams.get('source');

    if (parent && child) {
      handleTopicNavigation(parent, child, transferId, source);
    }
  }, [searchParams]);

  const handleTopicNavigation = async (
    parentTopic: string, 
    childTopic: string, 
    transferId?: string | null,
    source?: string | null
  ) => {
    try {
      setLoading(true);
      setError(undefined);

      const decodedParent = decodeURIComponent(parentTopic);
      const decodedChild = decodeURIComponent(childTopic);

      // Check if topic already exists
      const existingTopic = topics.find(
        t => t.name === decodedChild && 
        (t.parentTopicId === decodedParent || 
         (!t.parentTopicId && decodedParent === 'General Learning'))
      );

      if (existingTopic) {
        setCurrentTopic(existingTopic);
        return;
      }

      // Handle extension transfer
      if (transferId && source === 'extension') {
        await handleExtensionTransfer(transferId, decodedParent, decodedChild);
        return;
      }

      // Create new topic if it doesn't exist
      const newTopic = addTopic({
        name: decodedChild,
        description: `Learning about ${decodedChild} under ${decodedParent}`,
        parentTopicId: decodedParent !== 'General Learning' ? decodedParent : undefined,
        tags: ['manual-creation'],
        notes: [],
        flashcards: [],
        chatHistory: [],
        status: 'active' as const,
      });

      // Add welcome message
      useAppStore.getState().addMessage(newTopic.id, {
        role: 'assistant',
        content: `Welcome to your ${decodedChild} learning space! 

This topic was created manually. What would you like to learn about ${decodedChild}?

I can help you with:
• Explanations and definitions
• Examples and use cases  
• Related concepts
• Practice questions
• Notes and summaries

What's your first question?`,
      });

    } catch (error) {
      console.error('Topic navigation failed:', error);
      setError(error instanceof Error ? error.message : 'Failed to load topic');
    } finally {
      setLoading(false);
    }
  };

  const handleExtensionTransfer = async (transferId: string, parentTopic: string, childTopic: string) => {
    try {
      // First try to get transfer data from store
      let transfer = transferData;

      // If not in store, try to fetch from browser extension storage
      if (!transfer) {
        transfer = await fetchTransferFromExtension(transferId) as DoubtTreeTransfer | undefined;
      }

      // If still no transfer, try to fetch from API/backend
      if (!transfer) {
        transfer = await fetchTransferFromAPI(transferId);
      }

      if (transfer && transfer.transferId === transferId) {
        // Set transfer data and process it
        setTransferData(transfer);
        const topic = await processTransfer(transferId);

        if (topic) {
          console.log('✅ Extension transfer successful:', {
            transferId,
            topicId: topic.id,
            topicName: topic.name,
            source: transfer.source.platform
          });
        }
      } else {
        throw new Error(`Transfer data not found for ID: ${transferId}. The transfer may have expired or been processed already.`);
      }
    } catch (error) {
      console.error('Extension transfer failed:', error);
      
      // Fallback: create basic topic without transfer data
      console.log('Creating fallback topic without transfer data');
      
      const fallbackTopic = addTopic({
        name: childTopic,
        description: `Topic created from browser extension (transfer failed)`,
        parentTopicId: parentTopic !== 'General Learning' ? parentTopic : undefined,
        tags: ['extension-fallback'],
        notes: [],
        flashcards: [],
        chatHistory: [],
        status: 'active' as const,
      });

      // Add error message
      useAppStore.getState().addMessage(fallbackTopic.id, {
        role: 'assistant',
        content: `⚠️ **Transfer Issue**: I couldn't retrieve the full context from your browser extension, but I've created your ${childTopic} learning space anyway.

**What happened:** ${error instanceof Error ? error.message : 'Transfer data not available'}

**No problem!** You can still:
• Ask me questions about ${childTopic}
• Add your own notes and context
• Continue learning normally

What would you like to know about ${childTopic}?`,
      });
      
      throw error; // Re-throw to show error screen with option to continue
    }
  };

  const fetchTransferFromExtension = async (transferId: string): Promise<DoubtTreeTransfer | null> => {
    // Try to communicate with browser extension
    if (typeof window !== 'undefined') {
      try {
        console.log('🔌 Attempting to get transfer data from extension:', transferId);
        
        // Method 1: Try direct window messaging (for same-origin communication)
        const messagePromise = new Promise<any>((resolve) => {
          const timeout = setTimeout(() => resolve(null), 3000); // 3 second timeout
          
          const handleMessage = (event: MessageEvent) => {
            if (event.data?.action === 'transferDataResponse' && 
                event.data?.transferId === transferId) {
              clearTimeout(timeout);
              window.removeEventListener('message', handleMessage);
              resolve(event.data.data);
            }
          };
          
          window.addEventListener('message', handleMessage);
          
          // Request transfer data
          window.postMessage({
            action: 'getTransferData',
            transferId: transferId,
            source: 'doubttree-web'
          }, '*');
        });
        
        const messageResult = await messagePromise;
        if (messageResult) {
          console.log('✅ Got transfer data via window messaging');
          return messageResult;
        }
        
        // Method 2: Try Chrome extension API if available
        if ((window as any).chrome?.runtime) {
          console.log('🔌 Trying Chrome extension API...');
          
          const extensionResult = await new Promise<any>((resolve) => {
            const timeout = setTimeout(() => resolve(null), 3000);
            
            (window as any).chrome.runtime.sendMessage(
              { 
                action: 'getTransferData', 
                transferId: transferId 
              },
              (response: any) => {
                clearTimeout(timeout);
                if ((window as any).chrome.runtime.lastError) {
                  console.log('Chrome runtime error:', (window as any).chrome.runtime.lastError);
                  resolve(null);
                } else {
                  resolve(response?.success ? response.data : null);
                }
              }
            );
          });
          
          if (extensionResult) {
            console.log('✅ Got transfer data via Chrome API');
            return extensionResult;
          }
        }
        
        console.log('❌ No extension communication methods worked');
        return null;
        
      } catch (error) {
        console.log('Extension communication failed:', error);
        return null;
      }
    }
    return null;
  };

  const fetchTransferFromAPI = async (transferId: string) => {
    // In production, fetch from API endpoint
    try {
      const response = await fetch(`/api/transfers/${transferId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        return await response.json();
      }
      
      return null;
    } catch (error) {
      console.log('API fetch failed:', error);
      return null;
    }
  };

  if (isLoading) {
    const transferId = searchParams.get('transferId');
    const message = transferId 
      ? "Processing your doubt from browser extension..." 
      : "Loading your learning space...";
    
    return <LoadingScreen message={message} />;
  }

  if (error) {
    const transferId = searchParams.get('transferId');
    const canContinue = currentTopic !== undefined;
    
    return (
      <ErrorScreen 
        title="Transfer Issue"
        message={error}
        showRetry={!!transferId}
        onRetry={() => window.location.reload()}
        canContinue={canContinue}
        onContinue={canContinue ? () => setError(undefined) : undefined}
      />
    );
  }

  if (!currentTopic) {
    return <LoadingScreen message="Setting up your learning space..." />;
  }

  return <MainLayout />;
}