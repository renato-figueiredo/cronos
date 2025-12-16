import { create } from 'zustand'
import { Task } from '@/services/taskService'
import { connectSocket } from '@/lib/socket'

interface TimerState {
    activeTasks: Task[]
    elapsedTimes: Record<string, number> // taskId -> seconds
    isLoading: boolean

    // Actions
    syncActiveTasks: (tasks: Task[]) => void
    addActiveTask: (task: Task) => void
    removeActiveTask: (taskId: string) => void
    updateElapsedTime: (taskId: string, time: number) => void
    incrementAllTimers: () => void
    initializeSocket: () => void
}

export const useTimerStore = create<TimerState>((set, get) => ({
    activeTasks: [],
    elapsedTimes: {},
    isLoading: true,

    syncActiveTasks: (tasks) => {
        const times: Record<string, number> = {};
        const now = new Date().getTime();

        tasks.forEach(task => {
            if (task.startTime) {
                const start = new Date(task.startTime).getTime();
                times[task.id] = Math.floor((now - start) / 1000) + (task.duration || 0);
            } else {
                times[task.id] = task.duration || 0;
            }
        });

        set({ activeTasks: tasks, elapsedTimes: times, isLoading: false });
    },

    addActiveTask: (task) => {
        set((state) => {
            const existingIndex = state.activeTasks.findIndex(t => t.id === task.id);

            const now = new Date().getTime();
            const start = task.startTime ? new Date(task.startTime).getTime() : now;
            const initialElapsed = task.startTime ? Math.floor((now - start) / 1000) + (task.duration || 0) : (task.duration || 0);

            if (existingIndex >= 0) {
                const newActiveTasks = [...state.activeTasks];
                newActiveTasks[existingIndex] = task;
                return {
                    activeTasks: newActiveTasks,
                    // Update elapsed time if not set, or maybe we should trust the new task's start time?
                    // Let's trust the new task's start time for accuracy
                    elapsedTimes: { ...state.elapsedTimes, [task.id]: initialElapsed }
                };
            }

            return {
                activeTasks: [...state.activeTasks, task],
                elapsedTimes: { ...state.elapsedTimes, [task.id]: initialElapsed }
            };
        });
    },

    removeActiveTask: (taskId) => {
        set((state) => {
            const { [taskId]: _, ...remainingTimes } = state.elapsedTimes;
            return {
                activeTasks: state.activeTasks.filter(t => t.id !== taskId),
                elapsedTimes: remainingTimes
            };
        });
    },

    updateElapsedTime: (taskId, time) => {
        set((state) => ({
            elapsedTimes: { ...state.elapsedTimes, [taskId]: time }
        }));
    },

    incrementAllTimers: () => {
        set((state) => {
            const newTimes = { ...state.elapsedTimes };
            state.activeTasks.forEach(task => {
                if (newTimes[task.id] !== undefined) {
                    newTimes[task.id] += 1;
                }
            });
            return { elapsedTimes: newTimes };
        });
    },

    initializeSocket: () => {
        const socket = connectSocket();

        socket.on('connect', () => {
            console.log('Socket connected');
        });

        // Listen for ANY task start/stop to update local state
        socket.on('task:started', (task: Task) => {
            console.log('Task started event', task);
            get().addActiveTask(task);
        });

        socket.on('task:stopped', (task: Task) => {
            console.log('Task stopped event', task);
            get().removeActiveTask(task.id);
        });
    }
}))
