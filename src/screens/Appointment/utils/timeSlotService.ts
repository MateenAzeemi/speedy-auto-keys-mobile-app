import moment from 'moment';

interface TimeSlot {
    start: string;
    end: string;
    period: 'morning' | 'afternoon' | 'evening';
}

interface TimeWindow {
    period: 'morning' | 'afternoon' | 'evening';
    slots: TimeSlot[];
}

interface AvailabilitySchedule {
    day: string;
    start: string;
    end: string;
}

export const generateTimeWindows = (startTime: string, endTime: string): TimeWindow[] => {
    const start = moment(startTime, 'hh:mm A');
    const end = moment(endTime, 'hh:mm A');
    
    // If end time is AM of next day, add 24 hours to make calculation easier
    if (end.format('A') === 'AM' && start.format('A') === 'PM') {
        end.add(24, 'hours');
    }

    const slots: TimeSlot[] = [];
    let current = start.clone();

    // Generate 4-hour slots
    while (current.isBefore(end)) {
        const slotEnd = moment.min(current.clone().add(4, 'hours'), end);
        
        slots.push({
            start: current.format('hh:mm A'),
            end: slotEnd.format('hh:mm A'),
            period: getPeriod(current)
        });

        current = slotEnd;
    }

    // Group slots by period
    const windows: TimeWindow[] = [
        { period: 'morning', slots: [] },
        { period: 'afternoon', slots: [] },
        { period: 'evening', slots: [] }
    ];

    slots.forEach(slot => {
        const window = windows.find(w => w.period === slot.period);
        if (window) {
            window.slots.push(slot);
        }
    });

    return windows.filter(window => window.slots.length > 0);
};

const getPeriod = (time: moment.Moment): 'morning' | 'afternoon' | 'evening' => {
    const hour = time.hours();
    if (hour >= 5 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 17) return 'afternoon';
    return 'evening';
};

export const getNextAvailableDates = (schedule: AvailabilitySchedule[], count: number = 14): string[] => {
    const availableDates: string[] = [];
    let current = moment().startOf('day');
    
    // Create a set of available days for O(1) lookup
    const availableDays = new Set(schedule.map(s => s.day.toLowerCase()));
    
    // If today is one of the available days and we're past the available time window,
    // start from tomorrow
    const todaySchedule = schedule.find(s => s.day.toLowerCase() === current.format('dddd').toLowerCase());
    if (todaySchedule && current.hours() >= moment(todaySchedule.end, 'hh:mm A').hours()) {
        current.add(1, 'day');
    }
    
    // Find dates for the next few weeks
    while (availableDates.length < count) {
        const dayName = current.format('dddd').toLowerCase();
        if (availableDays.has(dayName)) {
            availableDates.push(current.format('YYYY-MM-DD'));
        }
        current.add(1, 'day');
        
        // Safety check to prevent infinite loop
        if (current.diff(moment().startOf('day'), 'days') > 30) {
            break;
        }
    }
    
    return availableDates;
};

export const formatTimeWindow = (window: TimeWindow): string => {
    const periodLabels = {
        morning: 'Morning',
        afternoon: 'Afternoon',
        evening: 'Evening'
    };
    
    return `${periodLabels[window.period]} (${window.slots[0].start} - ${window.slots[window.slots.length - 1].end})`;
}; 