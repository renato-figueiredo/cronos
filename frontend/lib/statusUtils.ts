/**
 * Get badge variant based on statusId
 * @param statusId - 1=PENDING, 2=IN_PROGRESS, 3=COMPLETED
 * @param isRunning - Whether the task is currently running (shows "In Progress" when true)
 */
export function getStatusVariant(statusId: number, isRunning: boolean = false): 'completed' | 'inProgress' | 'pending' {
    // When running, always show IN_PROGRESS variant
    if (isRunning) {
        return 'inProgress';
    }

    switch (statusId) {
        case 3: // COMPLETED
            return 'completed';
        case 2: // IN_PROGRESS
            return 'inProgress';
        case 1: // PENDING
        default:
            return 'pending';
    }
}
