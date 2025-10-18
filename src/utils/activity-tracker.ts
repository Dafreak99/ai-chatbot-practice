// Types for the activity tracker
export interface Activity {
  type: 'research' | 'analysis' | 'generation' | 'validation' | 'completion'
  status: 'started' | 'in-progress' | 'completed' | 'error'
  message: string
}

export interface ResearchState {
  completedSteps: number
  tokenUsed: number
}

// AI SDK V5 compatible activity tracker
export const createActivityTracker = (
  writer: any,
  researchState: ResearchState,
) => {
  return {
    // Add activity with persistent data (will be stored in message history)
    add: (
      type: Activity['type'],
      status: Activity['status'],
      message: Activity['message'],
      id?: string,
    ) => {
      writer.write({
        type: 'data-activity',
        id: id || `activity-${Date.now()}`,
        data: {
          type,
          status,
          message,
          timestamp: Date.now(),
          completedSteps: researchState.completedSteps,
          tokenUsed: researchState.tokenUsed,
        },
      })
    },

    // Add transient notification (won't be stored in message history)
    notify: (message: string, level: 'info' | 'warning' | 'error' = 'info') => {
      writer.write({
        type: 'data-notification',
        data: { message, level },
        transient: true,
      })
    },

    // Update existing activity by ID (for progress updates)
    update: (id: string, status: Activity['status'], message?: string) => {
      writer.write({
        type: 'data-activity',
        id,
        data: {
          status,
          message: message || '',
          timestamp: Date.now(),
          completedSteps: researchState.completedSteps,
          tokenUsed: researchState.tokenUsed,
        },
      })
    },

    // Add source reference
    addSource: (sourceId: string, url: string, title: string) => {
      writer.write({
        type: 'data-source-url',
        data: {
          sourceId,
          url,
          title,
        },
      })
    },
  }
}
