export const SERVICES = [
  { id: "cleaning", name: "Home Cleaning", price: 449, icon: "🧹", category: "Home" },
  { id: "plumbing", name: "Plumbing & Repair", price: 349, icon: "🔧", category: "Home" },
  { id: "electrical", name: "Electrical Work", price: 399, icon: "⚡", category: "Home" },
  { id: "carpentry", name: "Carpentry", price: 499, icon: "🪚", category: "Home" },
  { id: "gardening", name: "Gardening & Outdoor", price: 299, icon: "🌱", category: "Outdoor" },
  { id: "appliance", name: "Appliance Repair", price: 379, icon: "🔌", category: "Home" },
  { id: "painting", name: "Painting", price: 599, icon: "🎨", category: "Home" },
  { id: "pest", name: "Pest Control", price: 449, icon: "🐛", category: "Home" },
];

const now = new Date();
const fmt = (offset) => {
  const d = new Date(now - offset * 60000);
  return `${d.getDate()} Sept, ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")} ${d.getHours() >= 12 ? "pm" : "am"}`;
};

export const initialState = {
  bookings: [
    { id: "b1", service: "Home Cleaning", price: 449, status: "in_progress", worker: "Meena Kumari", requestedAt: fmt(10), paid: false, reviewed: false },
    { id: "b2", service: "Plumbing & Repair", price: 349, status: "matched", worker: "Deepak Rana", requestedAt: fmt(12), paid: false, reviewed: false },
    { id: "b3", service: "Home Cleaning", price: 449, status: "completed", worker: "Meena Kumari", requestedAt: fmt(90), paid: true, reviewed: true, rating: 5, review: "Excellent work, very thorough!", commission: 45, workerEarning: 404 },
    { id: "b4", service: "Electrical Work", price: 399, status: "completed", worker: "Suresh Pillai", requestedAt: fmt(95), paid: true, reviewed: false, commission: 40, workerEarning: 359 },
    { id: "b5", service: "Carpentry", price: 499, status: "completed", worker: "Meena Kumari", requestedAt: fmt(100), paid: true, reviewed: true, rating: 4, review: "Good quality carpentry work.", commission: 50, workerEarning: 449 },
    { id: "b6", service: "Gardening & Outdoor", price: 299, status: "completed", worker: "Raghav Iyer", requestedAt: fmt(110), paid: true, reviewed: false, commission: 30, workerEarning: 269 },
  ],
  workerTasks: [
    { id: "t1", service: "Home Cleaning", customer: "You", price: 449, status: "in_progress", requestedAt: fmt(10) },
    { id: "t2", service: "Home Cleaning", customer: "You", price: 449, status: "matched", requestedAt: fmt(12) },
    { id: "t3", service: "Carpentry", customer: "Rohan Mehta", price: 499, status: "matched", requestedAt: fmt(15) },
    { id: "t4", service: "Home Cleaning", customer: "You", price: 449, status: "completed", requestedAt: fmt(90), workerEarning: 404 },
    { id: "t5", service: "Home Cleaning", customer: "You", price: 449, status: "completed", requestedAt: fmt(95), workerEarning: 404 },
    { id: "t6", service: "Carpentry", customer: "Priya Sharma", price: 499, status: "completed", requestedAt: fmt(100), workerEarning: 449 },
    { id: "t7", service: "Electrical Work", customer: "Arjun Nair", price: 399, status: "completed", requestedAt: fmt(105), workerEarning: 359 },
  ],
  availableJobs: [
    { id: "j1", service: "Painting", price: 599, location: "Anna Nagar, Chennai", distance: "3.2 km", customer: "Kavya Reddy" },
    { id: "j2", service: "Pest Control", price: 449, location: "T. Nagar, Chennai", distance: "1.8 km", customer: "Rahul Sharma" },
    { id: "j3", service: "Appliance Repair", price: 379, location: "Adyar, Chennai", distance: "4.5 km", customer: "Sneha Rao" },
  ],
  workers: [
    { id: "w1", name: "Meena Kumari", skills: ["Home Cleaning", "Carpentry"], rating: 4.8, jobs: 146, earnings: 58942, status: "active", hoursThisWeek: 4, poolBalance: 545 },
    { id: "w2", name: "Deepak Rana", skills: ["Plumbing & Repair", "Electrical Work"], rating: 4.6, jobs: 89, earnings: 31200, status: "active", hoursThisWeek: 2, poolBalance: 320 },
    { id: "w3", name: "Suresh Pillai", skills: ["Electrical Work"], rating: 4.7, jobs: 112, earnings: 44600, status: "active", hoursThisWeek: 3, poolBalance: 410 },
    { id: "w4", name: "Raghav Iyer", skills: ["Gardening & Outdoor", "Pest Control"], rating: 4.5, jobs: 67, earnings: 19800, status: "active", hoursThisWeek: 0, poolBalance: 230 },
    { id: "w5", name: "Ananya Das", skills: ["Home Cleaning", "Painting"], rating: 4.7, jobs: 98, earnings: 39100, status: "suspended", hoursThisWeek: 0, poolBalance: 280 },
    { id: "w6", name: "Farida Begum", skills: ["Appliance Repair"], rating: 4.4, jobs: 54, earnings: 20500, status: "active", hoursThisWeek: 1, poolBalance: 180 },
  ],
  customers: [
    { id: "c1", name: "Priya Sharma", email: "priya@demo.com", bookings: 6, totalSpent: 2394, flags: 0 },
    { id: "c2", name: "Rohan Mehta", email: "rohan@demo.com", bookings: 3, totalSpent: 1248, flags: 0 },
    { id: "c3", name: "Kavya Reddy", email: "kavya@demo.com", bookings: 8, totalSpent: 3192, flags: 1 },
  ],
  proposals: [
    { id: "p1", title: "Lower the platform commission from 10% to 8%", description: "Reduce the cooperative's commission on completed bookings to grow member take-home pay, funded by higher booking volume this quarter.", votesFor: 3, votesAgainst: 1, status: "active", workerVoted: null },
    { id: "p2", title: "Add a night-shift fairness multiplier", description: "Give a small matching-priority boost to members who take bookings after 8pm, since fewer workers are available then.", votesFor: 3, votesAgainst: 0, status: "active", workerVoted: "for" },
    { id: "p3", title: "Fund a shared tool-and-equipment locker", description: "Use 5% of the quarterly profit pool to buy shared plumbing and electrical equipment members can borrow instead of buying individually.", votesFor: 6, votesAgainst: 0, status: "passed", workerVoted: "for" },
  ],
  solidarityPool: 545,
  poolHistory: [45, 45, 45, 40, 35, 45, 45, 45],
  reviews: [
    { id: "r1", customer: "Priya Sharma", rating: 5, text: "Excellent work, very thorough!", service: "Home Cleaning", date: fmt(90) },
    { id: "r2", customer: "Rohan Mehta", rating: 4, text: "Good quality carpentry work.", service: "Carpentry", date: fmt(100) },
    { id: "r3", customer: "Kavya Reddy", rating: 5, text: "Arrived on time, great attention to detail.", service: "Home Cleaning", date: fmt(200) },
  ],
  sosIncidents: [],
  workerSkills: ["Home Cleaning", "Carpentry"],
  workerAvailable: true,
};
