export interface Suggestion { day: number; dayName: string; startHour: number; startMin: number; endHour: number; endMin: number; availableCount: number; totalMembers: number; label: string }
export function bestTimes(people: { available_slots?: string[]; busy_slots?: string[] }[], durationSlots: number, limit?: number): Suggestion[]
