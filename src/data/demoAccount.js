// Public fixtures for the local UI preview.
export const demoAccount = {
  email: 'employee@example.com',
  password: 'Xentra@123',
  otp: '123456',
};

export function matchesDemoAccount(email, password) {
  return email.trim().toLowerCase() === demoAccount.email && password === demoAccount.password;
}

export function createDemoPunches(today = new Date()) {
  const shifts = [[2, 9, 18], [1, 9, 13], [1, 14, 18]];
  return shifts.map(([daysAgo, start, end]) => {
    const day = new Date(today);
    day.setDate(day.getDate() - daysAgo);
    const clockIn = day.setHours(start, 0, 0, 0);
    return {
      id: 'demo-' + clockIn,
      clockIn,
      clockOut: day.setHours(end, 0, 0, 0),
      location: { latitude: 13.0827, longitude: 80.2707, accuracy: 10 },
    };
  });
}
