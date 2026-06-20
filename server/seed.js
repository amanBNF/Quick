require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Worker = require('./models/Worker');
const Service = require('./models/Service');

const SERVICES = [
  // Home
  { name: 'House Cleaning', category: 'Home', icon: '🧹', basePrice: 300, priceUnit: 'per_job', description: 'Full home sweep, mopping, dusting and sanitizing.', tags: ['cleaning','home'] },
  { name: 'Deep Cleaning', category: 'Home', icon: '🫧', basePrice: 800, priceUnit: 'per_job', description: 'Intensive cleaning of kitchen, bathrooms, and all rooms.', tags: ['deep clean','home'] },
  { name: 'Laundry & Ironing', category: 'Home', icon: '👕', basePrice: 200, priceUnit: 'per_job', description: 'Washing, drying, and ironing clothes.', tags: ['laundry','home'] },
  { name: 'Kitchen Cleaning', category: 'Home', icon: '🍳', basePrice: 350, priceUnit: 'per_job', description: 'Deep clean of kitchen appliances, countertops, and cabinets.', tags: ['kitchen','home'] },
  // Errands
  { name: 'Grocery Shopping', category: 'Errands', icon: '🛒', basePrice: 150, priceUnit: 'per_job', description: 'Buy and deliver groceries from nearby stores.', tags: ['grocery','shopping'] },
  { name: 'Medicine Pickup', category: 'Errands', icon: '💊', basePrice: 100, priceUnit: 'per_job', description: 'Collect medicines from pharmacy on your behalf.', tags: ['medicine','pharmacy'] },
  { name: 'Parcel Delivery', category: 'Errands', icon: '📦', basePrice: 80, priceUnit: 'per_job', description: 'Pick up and deliver parcels locally.', tags: ['delivery','errand'] },
  { name: 'Bill Payment', category: 'Errands', icon: '🧾', basePrice: 50, priceUnit: 'per_job', description: 'Pay utility and other bills at local offices.', tags: ['bills','errand'] },
  // Repairs
  { name: 'Plumbing', category: 'Repairs', icon: '🔧', basePrice: 400, priceUnit: 'per_job', description: 'Fix leaks, pipes, taps, and drain issues.', tags: ['plumbing','repair'] },
  { name: 'Electrician', category: 'Repairs', icon: '⚡', basePrice: 500, priceUnit: 'per_job', description: 'Wiring, switch board fixing, fan & light installation.', tags: ['electrical','repair'] },
  { name: 'Painting', category: 'Repairs', icon: '🎨', basePrice: 200, priceUnit: 'per_hour', description: 'Interior and exterior wall painting.', tags: ['painting','home'] },
  { name: 'Carpentry', category: 'Repairs', icon: '🪚', basePrice: 350, priceUnit: 'per_hour', description: 'Furniture assembly, door, window, and shelf work.', tags: ['carpentry','repair'] },
  // Personal Care
  { name: 'Home Salon (Women)', category: 'Personal Care', icon: '💅', basePrice: 600, priceUnit: 'per_job', description: 'Haircut, facial, waxing and makeup at home.', tags: ['beauty','salon'] },
  { name: 'Home Salon (Men)', category: 'Personal Care', icon: '💈', basePrice: 250, priceUnit: 'per_job', description: 'Haircut, shave and grooming at home.', tags: ['grooming','salon'] },
  { name: 'Massage Therapy', category: 'Personal Care', icon: '💆', basePrice: 800, priceUnit: 'per_job', description: 'Relaxing body massage at your home.', tags: ['massage','wellness'] },
  // Outdoor
  { name: 'Car Wash', category: 'Outdoor', icon: '🚗', basePrice: 250, priceUnit: 'per_job', description: 'Full exterior and interior car cleaning.', tags: ['car','wash'] },
  { name: 'Bike Service', category: 'Outdoor', icon: '🏍️', basePrice: 200, priceUnit: 'per_job', description: 'Two-wheeler servicing, oil change and repair.', tags: ['bike','service'] },
  { name: 'Garden Maintenance', category: 'Outdoor', icon: '🌿', basePrice: 300, priceUnit: 'per_job', description: 'Trimming, watering, and garden cleanup.', tags: ['garden','outdoor'] },
  // Tech
  { name: 'AC Repair & Service', category: 'Appliances', icon: '❄️', basePrice: 600, priceUnit: 'per_job', description: 'AC servicing, gas refill, and repair.', tags: ['AC','appliance'] },
  { name: 'TV/Electronics Repair', category: 'Appliances', icon: '📺', basePrice: 400, priceUnit: 'per_job', description: 'Repair of TV, washing machine and other electronics.', tags: ['electronics','repair'] },
];

const USERS = [
  { name: 'Admin Quick', email: 'admin@quick.com', password: 'quick1234', role: 'admin', phone: '9000000000' },
  { name: 'Rahul Sharma', email: 'customer@quick.com', password: 'quick1234', role: 'customer', phone: '9111111111', address: 'Sector 18, Noida' },
  { name: 'Priya Patel', email: 'customer2@quick.com', password: 'quick1234', role: 'customer', phone: '9222222222', address: 'Koramangala, Bangalore' },
  { name: 'Suresh Kumar', email: 'worker@quick.com', password: 'quick1234', role: 'worker', phone: '9333333333' },
  { name: 'Ravi Singh', email: 'worker2@quick.com', password: 'quick1234', role: 'worker', phone: '9444444444' },
  { name: 'Meena Devi', email: 'worker3@quick.com', password: 'quick1234', role: 'worker', phone: '9555555555' },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected');

    await User.deleteMany({});
    await Worker.deleteMany({});
    await Service.deleteMany({});
    console.log('🗑️  Cleared');

    const services = await Service.insertMany(SERVICES);
    console.log(`✅ ${services.length} services created`);

    const created = {};
    for (const u of USERS) {
      const user = await User.create({ ...u, isApproved: u.role !== 'worker' });
      created[u.email] = user;
      console.log(`👤 ${u.name} (${u.role})`);
    }

    // Worker profiles
    const workerDefs = [
      { email: 'worker@quick.com', bio: 'Expert plumber with 5+ years experience.', skills: ['Plumbing','Electrician'], serviceNames: ['Plumbing','Electrician'], rating: 4.8, approved: true },
      { email: 'worker2@quick.com', bio: 'Professional home cleaner and handyman.', skills: ['House Cleaning','Deep Cleaning','Laundry & Ironing'], serviceNames: ['House Cleaning','Deep Cleaning','Laundry & Ironing'], rating: 4.5, approved: true },
      { email: 'worker3@quick.com', bio: 'Beautician and grooming expert.', skills: ['Home Salon (Women)','Massage Therapy'], serviceNames: ['Home Salon (Women)','Massage Therapy'], rating: 4.9, approved: false },
    ];

    for (const wd of workerDefs) {
      const user = created[wd.email];
      const serviceIds = services.filter(s => wd.serviceNames.includes(s.name)).map(s => s._id);
      await Worker.create({
        user: user._id,
        bio: wd.bio,
        skills: wd.skills,
        services: serviceIds,
        isApproved: wd.approved,
        isOnline: wd.approved,
        rating: wd.rating,
        totalReviews: Math.floor(Math.random() * 50) + 5,
        completedJobs: Math.floor(Math.random() * 100) + 10,
        totalEarnings: Math.floor(Math.random() * 50000) + 5000,
        experience: '3-5 years',
        hourlyRate: 300,
        location: { type: 'Point', coordinates: [77.391 + Math.random() * 0.1, 28.535 + Math.random() * 0.1] },
      });
      console.log(`🔧 Worker profile: ${wd.email}`);
    }

    console.log('\n🎉 Seed complete!\n');
    console.log('Demo accounts:');
    console.log('  Admin:    admin@quick.com    / quick1234');
    console.log('  Customer: customer@quick.com / quick1234');
    console.log('  Worker:   worker@quick.com   / quick1234\n');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();
