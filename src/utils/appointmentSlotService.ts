// utlis/appointmentSlotService.ts
const parseTimeToMinutes = (time: string): number => {
    const [timePart, period] = time.split(' ');
    const [hours, minutes] = timePart.split(':').map(Number);
    let hoursInMinutes = hours % 12;
    if (period === 'PM' && hours !== 12) hoursInMinutes += 12;
    if (period === 'AM' && hours === 12) hoursInMinutes = 0;
    return hoursInMinutes * 60 + minutes;
  };
  
  export const parseAvailabilitySchedule = (schedule: any[]): any[] => {
    const validDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    const morningStart = parseTimeToMinutes('9:00 AM');
    const morningEnd = parseTimeToMinutes('1:00 PM');
    const afternoonStart = parseTimeToMinutes('12:00 PM');
    const afternoonEnd = parseTimeToMinutes('4:00 PM');
  
    return schedule
      .filter((slot) => validDays.includes(slot.day.toLowerCase()))
      .map((slot) => {
        const startMinutes = parseTimeToMinutes(slot.start);
        const endMinutes = parseTimeToMinutes(slot.end);
        const windows: { window: string; start: string; end: string }[] = [];
  
        // Check if slot overlaps with morning window (9 AM - 1 PM)
        if (startMinutes <= morningEnd && endMinutes >= morningStart) {
          windows.push({ window: 'Morning', start: '9:00 AM', end: '1:00 PM' });
        }
        // Check if slot overlaps with afternoon window (12 PM - 4 PM)
        if (startMinutes <= afternoonEnd && endMinutes >= afternoonStart) {
          windows.push({ window: 'Afternoon', start: '12:00 PM', end: '4:00 PM' });
        }
        return { day: slot.day, windows };
      })
      .filter((slot) => slot.windows.length > 0);
  };
  
  export const generateAppointmentSlots = (availability: any[], startDate: Date): any[] => {
    const slots: { date: string; day: string; window: string; start: string; end: string }[] = [];
    const today = new Date(startDate);
    today.setHours(0, 0, 0, 0); // Normalize to start of day
    const endDate = new Date(today);
    endDate.setDate(today.getDate() + 30); // Generate slots for 30 days
  
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  
    for (let date = new Date(today); date <= endDate; date.setDate(date.getDate() + 1)) {
      const dayName = dayNames[date.getDay()].toLowerCase();
      const matchingDay = availability.find((slot) => slot.day.toLowerCase() === dayName);
      if (matchingDay) {
        const dateString = date.toISOString().split('T')[0]; // YYYY-MM-DD format
        matchingDay.windows.forEach((window: { window: string; start: string; end: string }) => {
          slots.push({
            date: dateString,
            day: matchingDay.day,
            window: window.window,
            start: window.start,
            end: window.end,
          });
        });
      }
    }
    return slots;
  };