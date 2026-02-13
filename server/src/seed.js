require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Property = require('./models/Property');
const Payment = require('./models/Payment');

const SAMPLE_IMAGES = [
  { url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800', publicId: 'seed-1' },
  { url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800', publicId: 'seed-2' },
  { url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800', publicId: 'seed-3' },
  { url: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800', publicId: 'seed-4' },
  { url: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800', publicId: 'seed-5' },
];

const getRandomImages = () => {
  const count = Math.floor(Math.random() * 3) + 1;
  const shuffled = [...SAMPLE_IMAGES].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

const PROPERTIES_DATA = [
  {
    title: 'Modern 2BR Apartment in Westlands',
    description: 'Spacious 2-bedroom apartment with modern finishes, open-plan kitchen, and balcony overlooking the city. Located near Sarit Centre with easy access to Waiyaki Way. 24-hour security, backup water, and parking included.',
    price: 45000,
    area: 'Westlands',
    subArea: 'Brookside',
    bedrooms: 2,
    bathrooms: 2,
    propertyType: 'apartment',
    amenities: ['parking', 'security', 'gym', 'elevator'],
  },
  {
    title: 'Cozy Studio in Kilimani',
    description: 'Well-furnished studio apartment perfect for young professionals. Walking distance to Yaya Centre and Prestige Plaza. Includes Wi-Fi ready connection, water heater, and modern kitchen.',
    price: 25000,
    area: 'Kilimani',
    subArea: 'Argwings Kodhek',
    bedrooms: 0,
    bathrooms: 1,
    propertyType: 'studio',
    amenities: ['security', 'water-heater', 'wifi-ready'],
  },
  {
    title: 'Elegant 3BR in Kileleshwa',
    description: 'Beautiful 3-bedroom apartment in a serene environment. Master ensuite, spacious living room, modern kitchen with granite countertops. Gated community with swimming pool and children\'s play area.',
    price: 75000,
    area: 'Kileleshwa',
    bedrooms: 3,
    bathrooms: 2,
    propertyType: 'apartment',
    amenities: ['parking', 'security', 'swimming-pool', 'playground'],
  },
  {
    title: 'Luxurious 4BR Villa in Karen',
    description: 'Stunning 4-bedroom villa on half an acre in Karen. Features a private garden, servant quarters, double garage, and panoramic views. Perfect for families seeking tranquility close to the city.',
    price: 180000,
    area: 'Karen',
    subArea: 'Karen Plains',
    bedrooms: 4,
    bathrooms: 3,
    propertyType: 'villa',
    amenities: ['parking', 'garden', 'servant-quarters', 'security'],
  },
  {
    title: "Affordable Bedsitter in Lang'ata",
    description: "Clean and well-maintained bedsitter near Lang'ata Road. Shared compound with ample parking. Close to T-Mall and public transport. Water and garbage collection included in rent.",
    price: 12000,
    area: "Lang'ata",
    bedrooms: 0,
    bathrooms: 1,
    propertyType: 'bedsitter',
    amenities: ['parking', 'water-included'],
  },
  {
    title: 'Spacious 1BR in South B',
    description: 'Bright one-bedroom apartment in South B. Tiled floors, fitted kitchen, and ample natural light. Walking distance to Capital Centre and major bus routes. Ideal for couples or singles.',
    price: 20000,
    area: 'South B',
    bedrooms: 1,
    bathrooms: 1,
    propertyType: 'one-bedroom',
    amenities: ['security', 'parking'],
  },
  {
    title: 'Family 3BR in South C',
    description: 'Well-maintained 3-bedroom apartment in a quiet South C estate. Large rooms, separate dining area, and balcony. Close to Mugoya shopping centre and schools.',
    price: 40000,
    area: 'South C',
    bedrooms: 3,
    bathrooms: 2,
    propertyType: 'three-bedroom',
    amenities: ['parking', 'security', 'backup-water'],
  },
  {
    title: 'New 2BR Apartment in Embakasi',
    description: 'Brand new 2-bedroom apartment in Embakasi. Modern finishes, spacious rooms, and secure compound. Near Jomo Kenyatta International Airport. Great for airport workers and families.',
    price: 22000,
    area: 'Embakasi',
    bedrooms: 2,
    bathrooms: 1,
    propertyType: 'two-bedroom',
    amenities: ['security', 'parking', 'water-tank'],
  },
  {
    title: 'Student-Friendly Bedsitter in Roysambu',
    description: 'Affordable bedsitter near Kenyatta University and TRM. Tiled, with own meter for electricity. Plenty of shopping options and matatu routes nearby.',
    price: 8000,
    area: 'Roysambu',
    subArea: 'Near TRM',
    bedrooms: 0,
    bathrooms: 1,
    propertyType: 'bedsitter',
    amenities: ['own-meter'],
  },
  {
    title: 'Modern 1BR in Kasarani',
    description: 'Newly built one-bedroom apartment along Kasarani-Mwiki road. Gated community, borehole water, and ample parking. Close to Kasarani Stadium and shopping centres.',
    price: 15000,
    area: 'Kasarani',
    bedrooms: 1,
    bathrooms: 1,
    propertyType: 'one-bedroom',
    amenities: ['parking', 'borehole', 'security'],
  },
  {
    title: 'Affordable 2BR in Donholm',
    description: 'Spacious 2-bedroom apartment in Donholm Phase 5. Well-maintained estate with 24-hour security. Near Caltex and major bus stops. Family-friendly neighbourhood.',
    price: 18000,
    area: 'Donholm',
    bedrooms: 2,
    bathrooms: 1,
    propertyType: 'two-bedroom',
    amenities: ['security', 'parking'],
  },
  {
    title: 'Executive 3BR in Ruaka',
    description: 'Executive 3-bedroom apartment in the heart of Ruaka. Modern kitchen, master ensuite, and DSQ. Close to Two Rivers Mall and the Northern Bypass.',
    price: 55000,
    area: 'Ruaka',
    bedrooms: 3,
    bathrooms: 2,
    propertyType: 'apartment',
    amenities: ['parking', 'security', 'dsq', 'elevator'],
  },
  {
    title: 'Spacious 2BR in Ruiru',
    description: 'Beautiful 2-bedroom apartment in Ruiru along Thika Superhighway. Gated community with children\'s play area. Near Ruiru town and Eastern Bypass.',
    price: 20000,
    area: 'Ruiru',
    bedrooms: 2,
    bathrooms: 1,
    propertyType: 'two-bedroom',
    amenities: ['parking', 'playground', 'security'],
  },
  {
    title: 'Modern 3BR in Syokimau',
    description: 'Elegant 3-bedroom apartment near Syokimau Railway Station. Perfect for commuters. Modern finishes, spacious rooms, and secure gated community.',
    price: 35000,
    area: 'Syokimau',
    bedrooms: 3,
    bathrooms: 2,
    propertyType: 'three-bedroom',
    amenities: ['parking', 'security', 'near-railway'],
  },
  {
    title: 'Townhouse in Ngong',
    description: '4-bedroom townhouse in Ngong with spectacular views of the Ngong Hills. Large garden, servant quarters, and double garage. Quiet residential area.',
    price: 65000,
    area: 'Ngong',
    bedrooms: 4,
    bathrooms: 3,
    propertyType: 'townhouse',
    amenities: ['garden', 'servant-quarters', 'garage', 'security'],
  },
  {
    title: 'Budget 1BR Along Thika Road',
    description: 'Affordable one-bedroom apartment along Thika Road near Garden City Mall. Easy access to the CBD via Thika Superhighway. Secure compound with parking.',
    price: 14000,
    area: 'Thika Road',
    subArea: 'Near Garden City',
    bedrooms: 1,
    bathrooms: 1,
    propertyType: 'one-bedroom',
    amenities: ['parking', 'security'],
  },
  {
    title: 'Classic 2BR in Parklands',
    description: 'Charming 2-bedroom apartment in Parklands. High ceilings, wooden floors, and spacious rooms. Walking distance to Aga Khan Hospital and Parklands Sports Club.',
    price: 40000,
    area: 'Parklands',
    bedrooms: 2,
    bathrooms: 1,
    propertyType: 'apartment',
    amenities: ['parking', 'security'],
  },
  {
    title: 'Premium 3BR in Lavington',
    description: 'Luxurious 3-bedroom apartment in Lavington. High-end finishes, walk-in closets, and a modern open kitchen. Rooftop terrace with city views. Near Lavington Mall.',
    price: 95000,
    area: 'Lavington',
    bedrooms: 3,
    bathrooms: 2,
    propertyType: 'apartment',
    amenities: ['parking', 'gym', 'rooftop-terrace', 'security', 'elevator'],
  },
  {
    title: 'Office Space in Upper Hill',
    description: 'Prime office space in Upper Hill business district. 2000 sq ft, partitioned, with reception area. Near CFC Stanbic and Kenyatta National Hospital. Ideal for corporate offices.',
    price: 120000,
    area: 'Upper Hill',
    bedrooms: 0,
    bathrooms: 2,
    propertyType: 'office',
    amenities: ['parking', 'elevator', 'security', 'backup-generator'],
  },
  {
    title: 'Affordable Single Room in Eastleigh',
    description: 'Clean single room in Eastleigh Section 3. Shared facilities. Near Eastleigh business district and Garissa Lodge. Very affordable for budget-conscious tenants.',
    price: 5000,
    area: 'Eastleigh',
    bedrooms: 0,
    bathrooms: 1,
    propertyType: 'single-room',
    amenities: ['water-included'],
  },
  {
    title: 'New 2BR in Utawala',
    description: 'Brand new 2-bedroom apartment in Utawala. Modern design, spacious rooms, and secure compound. Near Eastern Bypass and Mihango. Growing neighbourhood with great potential.',
    price: 18000,
    area: 'Utawala',
    bedrooms: 2,
    bathrooms: 1,
    propertyType: 'two-bedroom',
    amenities: ['parking', 'security', 'borehole'],
  },
  {
    title: 'Budget Bedsitter in Pipeline',
    description: 'Affordable bedsitter in Pipeline estate. Tiled floors, own kitchen space, and shared compound. Near Pipeline stage and major bus routes to CBD.',
    price: 7000,
    area: 'Pipeline',
    bedrooms: 0,
    bathrooms: 1,
    propertyType: 'bedsitter',
    amenities: ['own-meter'],
  },
  {
    title: 'Modern 1BR in Mirema',
    description: 'Stylish one-bedroom apartment in Mirema Drive. Near Thika Road Mall and Roysambu. Perfect for students and young professionals. Secure and well-maintained.',
    price: 16000,
    area: 'Mirema',
    bedrooms: 1,
    bathrooms: 1,
    propertyType: 'one-bedroom',
    amenities: ['security', 'parking'],
  },
  {
    title: 'Spacious 2BR in Zimmerman',
    description: 'Well-built 2-bedroom apartment in Zimmerman. Quiet neighbourhood, near Zimmerman shopping centre. Ample water supply and secure compound.',
    price: 15000,
    area: 'Zimmerman',
    bedrooms: 2,
    bathrooms: 1,
    propertyType: 'two-bedroom',
    amenities: ['security', 'water-tank'],
  },
  {
    title: 'Family 3BR in Kahawa West',
    description: 'Spacious 3-bedroom apartment in Kahawa West. Near Kenyatta University and Kahawa Barracks. Family-friendly estate with playground and ample parking.',
    price: 25000,
    area: 'Kahawa West',
    bedrooms: 3,
    bathrooms: 2,
    propertyType: 'three-bedroom',
    amenities: ['parking', 'playground', 'security'],
  },
  {
    title: 'Modern 1BR in Kahawa Sukari',
    description: 'Newly constructed one-bedroom apartment in Kahawa Sukari. Modern finishes, fitted kitchen, and secure gated community. Near Kahawa Sukari shopping centre.',
    price: 13000,
    area: 'Kahawa Sukari',
    bedrooms: 1,
    bathrooms: 1,
    propertyType: 'one-bedroom',
    amenities: ['security', 'parking', 'borehole'],
  },
  {
    title: 'Affordable Bedsitter in Githurai',
    description: 'Budget-friendly bedsitter in Githurai 45. Near Githurai market and matatu terminus. Own electricity meter and water included. Ideal for students.',
    price: 6000,
    area: 'Githurai',
    bedrooms: 0,
    bathrooms: 1,
    propertyType: 'bedsitter',
    amenities: ['own-meter', 'water-included'],
  },
  {
    title: 'Exclusive 4BR in Muthaiga',
    description: 'Prestigious 4-bedroom house in Muthaiga. Lush gardens, swimming pool, and servant quarters. One of Nairobi\'s most exclusive neighbourhoods. Perfect for diplomats and executives.',
    price: 250000,
    area: 'Muthaiga',
    bedrooms: 4,
    bathrooms: 4,
    propertyType: 'mansion',
    amenities: ['swimming-pool', 'garden', 'servant-quarters', 'security', 'garage'],
  },
  {
    title: 'Diplomatic 3BR in Gigiri',
    description: 'Elegant 3-bedroom apartment near the UN complex in Gigiri. High-end finishes, secure compound, and beautiful landscaping. Ideal for international staff.',
    price: 150000,
    area: 'Gigiri',
    bedrooms: 3,
    bathrooms: 2,
    propertyType: 'apartment',
    amenities: ['parking', 'security', 'garden', 'gym'],
  },
  {
    title: 'Affordable 2BR in Kitengela',
    description: 'Modern 2-bedroom apartment in Kitengela town. Near Kitengela Mall and EPZ. Growing town with excellent investment potential. Secure gated community.',
    price: 15000,
    area: 'Kitengela',
    bedrooms: 2,
    bathrooms: 1,
    propertyType: 'two-bedroom',
    amenities: ['parking', 'security', 'water-tank'],
  },
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([User.deleteMany({}), Property.deleteMany({}), Payment.deleteMany({})]);
    console.log('Cleared existing data');

    // Create admin user
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@nyumba.co.ke',
      password: 'admin123',
      role: 'admin',
      isVerified: true,
      paymentStatus: 'paid',
    });
    console.log('Admin created: admin@nyumba.co.ke / admin123');

    // Create sample landlords
    const landlord1 = await User.create({
      name: 'John Kamau',
      email: 'john@example.com',
      password: 'landlord123',
      phone: '0712345678',
      role: 'landlord',
      isVerified: true,
      paymentStatus: 'paid',
    });

    const landlord2 = await User.create({
      name: 'Mary Wanjiku',
      email: 'mary@example.com',
      password: 'landlord123',
      phone: '0723456789',
      role: 'landlord',
      isVerified: true,
      paymentStatus: 'paid',
    });

    const landlord3 = await User.create({
      name: 'Peter Ochieng',
      email: 'peter@example.com',
      password: 'landlord123',
      phone: '0734567890',
      role: 'landlord',
      isVerified: true,
      paymentStatus: 'paid',
    });

    console.log('Landlords created');

    // Create sample tenant
    await User.create({
      name: 'Jane Muthoni',
      email: 'jane@example.com',
      password: 'tenant123',
      role: 'tenant',
      isVerified: true,
    });
    console.log('Tenant created: jane@example.com / tenant123');

    // Create sample payments
    await Payment.create([
      {
        userId: landlord1._id,
        phoneNumber: '254712345678',
        amount: 2000,
        mpesaReceipt: 'QHJ7Y8K9L0',
        status: 'completed',
      },
      {
        userId: landlord2._id,
        phoneNumber: '254723456789',
        amount: 2000,
        mpesaReceipt: 'RKL8Z9M1N2',
        status: 'completed',
      },
      {
        userId: landlord3._id,
        phoneNumber: '254734567890',
        amount: 2000,
        mpesaReceipt: 'SMP9A0B2C3',
        status: 'completed',
      },
    ]);
    console.log('Payments created');

    // Create properties
    const landlords = [landlord1, landlord2, landlord3];
    const properties = PROPERTIES_DATA.map((prop, index) => ({
      ...prop,
      county: 'Nairobi',
      images: getRandomImages(),
      landlordId: landlords[index % landlords.length]._id,
      isApproved: true,
      isActive: true,
      contactPhone: landlords[index % landlords.length].phone,
      contactEmail: landlords[index % landlords.length].email,
    }));

    await Property.insertMany(properties);
    console.log(`${properties.length} properties created across all Nairobi areas`);

    console.log('\n--- Seed Complete ---');
    console.log('Admin:    admin@nyumba.co.ke / admin123');
    console.log('Landlord: john@example.com / landlord123');
    console.log('Landlord: mary@example.com / landlord123');
    console.log('Landlord: peter@example.com / landlord123');
    console.log('Tenant:   jane@example.com / tenant123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
