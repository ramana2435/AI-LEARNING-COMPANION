// Enhanced Chat Persistence System
// Ensures chat data is never lost with multiple backup mechanisms

interface ChatTab {
  id: string;
  title: string;
  topicId: string;
  isActive: boolean;
  messages: any[];
  lastActivity: number;
  doubtKeywords: string[];
}

interface ChatBackup {
  tabs: ChatTab[];
  timestamp: number;
  version: string;
  totalMessages: number;
  totalTabs: number;
}

export class ChatPersistence {
  private static readonly STORAGE_KEY = 'doubttree-chat-tabs';
  private static readonly BACKUP_KEY = 'doubttree-tabs-backup';
  private static readonly HISTORY_KEY = 'doubttree-chat-history';
  
  // Save chat data with multiple redundancy
  static saveChatData(tabs: ChatTab[]): boolean {
    try {
      const backup: ChatBackup = {
        tabs,
        timestamp: Date.now(),
        version: '2.0.0',
        totalMessages: tabs.reduce((sum, tab) => sum + tab.messages.length, 0),
        totalTabs: tabs.length
      };

      // Primary storage
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(tabs));
      
      // Backup storage
      localStorage.setItem(this.BACKUP_KEY, JSON.stringify(backup));
      
      // Maintain history of last 5 saves
      this.updateChatHistory(backup);
      
      // IndexedDB backup (if available)
      this.saveToIndexedDB(backup);
      
      console.log(`✅ Chat data saved: ${tabs.length} tabs, ${backup.totalMessages} messages`);
      return true;
      
    } catch (error) {
      console.error('❌ Failed to save chat data:', error);
      
      // Try emergency save with reduced data
      try {
        const essentialData = tabs.map(tab => ({
          id: tab.id,
          title: tab.title,
          messages: tab.messages,
          lastActivity: tab.lastActivity
        }));
        
        localStorage.setItem(this.STORAGE_KEY + '-emergency', JSON.stringify(essentialData));
        console.log('🚨 Emergency save completed');
        return false;
      } catch (emergencyError) {
        console.error('💥 Emergency save failed:', emergencyError);
        return false;
      }
    }
  }

  // Load chat data with fallback recovery
  static loadChatData(): ChatTab[] {
    try {
      // Try primary storage
      const primaryData = localStorage.getItem(this.STORAGE_KEY);
      if (primaryData) {
        const tabs = JSON.parse(primaryData);
        console.log(`✅ Loaded ${tabs.length} chat tabs from primary storage`);
        return tabs;
      }
      
      // Try backup storage
      const backupData = localStorage.getItem(this.BACKUP_KEY);
      if (backupData) {
        const backup: ChatBackup = JSON.parse(backupData);
        console.log(`🔄 Recovered ${backup.tabs.length} chat tabs from backup`);
        return backup.tabs;
      }
      
      // Try emergency storage
      const emergencyData = localStorage.getItem(this.STORAGE_KEY + '-emergency');
      if (emergencyData) {
        const tabs = JSON.parse(emergencyData);
        console.log(`🚨 Recovered ${tabs.length} chat tabs from emergency backup`);
        return tabs;
      }
      
      // Try chat history
      const historyTabs = this.recoverFromHistory();
      if (historyTabs.length > 0) {
        console.log(`📜 Recovered ${historyTabs.length} chat tabs from history`);
        return historyTabs;
      }
      
      console.log('ℹ️ No existing chat data found, starting fresh');
      return [];
      
    } catch (error) {
      console.error('❌ Failed to load chat data:', error);
      return [];
    }
  }

  // Maintain rolling history of chat saves
  private static updateChatHistory(backup: ChatBackup): void {
    try {
      const historyData = localStorage.getItem(this.HISTORY_KEY);
      let history: ChatBackup[] = historyData ? JSON.parse(historyData) : [];
      
      // Add new backup to history
      history.unshift(backup);
      
      // Keep only last 5 saves
      history = history.slice(0, 5);
      
      localStorage.setItem(this.HISTORY_KEY, JSON.stringify(history));
    } catch (error) {
      console.error('Failed to update chat history:', error);
    }
  }

  // Recover from history if main storage fails
  private static recoverFromHistory(): ChatTab[] {
    try {
      const historyData = localStorage.getItem(this.HISTORY_KEY);
      if (historyData) {
        const history: ChatBackup[] = JSON.parse(historyData);
        if (history.length > 0) {
          return history[0].tabs; // Return most recent backup
        }
      }
    } catch (error) {
      console.error('Failed to recover from history:', error);
    }
    return [];
  }

  // Save to IndexedDB for additional redundancy
  private static async saveToIndexedDB(backup: ChatBackup): Promise<void> {
    try {
      const dbName = 'DoubtTreeChatDB';
      const version = 1;
      
      return new Promise((resolve, reject) => {
        const request = indexedDB.open(dbName, version);
        
        request.onerror = () => reject(request.error);
        
        request.onsuccess = () => {
          const db = request.result;
          const transaction = db.transaction(['chatBackups'], 'readwrite');
          const store = transaction.objectStore('chatBackups');
          
          store.put({
            id: 'latest',
            backup,
            timestamp: Date.now()
          });
          
          transaction.oncomplete = () => {
            db.close();
            resolve();
          };
        };
        
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains('chatBackups')) {
            db.createObjectStore('chatBackups', { keyPath: 'id' });
          }
        };
      });
    } catch (error) {
      console.error('IndexedDB backup failed:', error);
    }
  }

  // Export all chat data as downloadable backup
  static exportChatBackup(tabs: ChatTab[]): void {
    const exportData = {
      metadata: {
        exportedAt: Date.now(),
        version: '2.0.0',
        totalTabs: tabs.length,
        totalMessages: tabs.reduce((sum, tab) => sum + tab.messages.length, 0),
        exportedBy: 'DoubtTree AI Learning Platform'
      },
      chatData: {
        tabs,
        lastSaved: localStorage.getItem('doubttree-last-save'),
        backupHistory: localStorage.getItem(this.HISTORY_KEY)
      }
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json'
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `doubttree-complete-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    console.log('📦 Complete chat backup exported');
  }

  // Import chat data from backup file
  static importChatBackup(file: File): Promise<ChatTab[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (event) => {
        try {
          const importData = JSON.parse(event.target?.result as string);
          
          if (importData.chatData && importData.chatData.tabs) {
            const tabs: ChatTab[] = importData.chatData.tabs;
            console.log(`📥 Imported ${tabs.length} chat tabs from backup`);
            resolve(tabs);
          } else {
            reject(new Error('Invalid backup file format'));
          }
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  }

  // Get storage statistics
  static getStorageStats(): {
    totalTabs: number;
    totalMessages: number;
    storageUsed: string;
    lastSave: string;
    backupsAvailable: number;
  } {
    try {
      const tabs = this.loadChatData();
      const totalMessages = tabs.reduce((sum, tab) => sum + tab.messages.length, 0);
      
      const storageUsed = new Blob([JSON.stringify(tabs)]).size;
      const lastSaveTime = localStorage.getItem('doubttree-last-save');
      
      const historyData = localStorage.getItem(this.HISTORY_KEY);
      const backupsAvailable = historyData ? JSON.parse(historyData).length : 0;
      
      return {
        totalTabs: tabs.length,
        totalMessages,
        storageUsed: `${(storageUsed / 1024).toFixed(1)} KB`,
        lastSave: lastSaveTime ? new Date(parseInt(lastSaveTime)).toLocaleString() : 'Never',
        backupsAvailable
      };
    } catch (error) {
      console.error('Failed to get storage stats:', error);
      return {
        totalTabs: 0,
        totalMessages: 0,
        storageUsed: '0 KB',
        lastSave: 'Unknown',
        backupsAvailable: 0
      };
    }
  }
}

export default ChatPersistence;