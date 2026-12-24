# Store Syntax Fix

The issue is with the Zustand persist configuration. The correct structure should be:

```typescript
export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => {
      // initialization code
      return {
        // state and actions
      };
    },
    {
      name: 'doubttree-app-store',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
```

## Current Issue
The return statement in the state creator is missing its closing structure.

## Quick Fix
Remove the complex storage configuration and use simple localStorage directly.