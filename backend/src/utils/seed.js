/**
 * Seeds the demo accounts and a spread of sample tickets so the dashboards have
 * something to show. Safe to re-run: it only touches the two demo accounts and
 * the tickets belonging to them.
 *
 *   npm run seed
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Ticket from '../models/Ticket.js';
import Chat from '../models/Chat.js';

dotenv.config();

const ADMIN = {
  fullName: 'Admin User',
  email: 'admin@support.com',
  password: 'Admin@123',
  role: 'admin',
};

const TEST_USER = {
  fullName: 'Test User',
  email: 'user@test.com',
  password: 'User@123',
  role: 'user',
};

const SAMPLE_TICKETS = [
  {
    title: 'Unable to log in after password reset',
    description:
      'I requested a password reset yesterday and set a new password, but the login page keeps saying "Invalid email or password". I have tried clearing my browser cache and using a different browser with no luck.',
    category: 'Account Issue',
    priority: 'High',
    status: 'Open',
    assignedTo: 'Unassigned',
  },
  {
    title: 'Payment charged twice for the same invoice',
    description:
      'My card was charged twice for invoice INV-2291 on the same day. I can see both transactions on my bank statement. Please refund the duplicate charge.',
    category: 'Payment Issue',
    priority: 'High',
    status: 'In Progress',
    assignedTo: 'Priya Menon',
  },
  {
    title: 'Dashboard charts fail to load on mobile',
    description:
      'When I open the dashboard on my Android phone the statistics cards render but the charts stay blank. It works fine on desktop Chrome.',
    category: 'Technical Issue',
    priority: 'Medium',
    status: 'In Progress',
    assignedTo: 'Arjun Nair',
  },
  {
    title: 'Does the Pro plan include API access?',
    description:
      'I am evaluating the Pro plan for my team and I need to know whether REST API access and webhooks are included, or whether that requires the Enterprise tier.',
    category: 'Product Enquiry',
    priority: 'Low',
    status: 'Resolved',
    assignedTo: 'Sneha Kapoor',
  },
  {
    title: 'Request to change the email on my account',
    description:
      'I would like to change my registered email address from my personal address to my work address. Please advise on the process.',
    category: 'Account Issue',
    priority: 'Low',
    status: 'Resolved',
    assignedTo: 'Priya Menon',
  },
  {
    title: 'Export to CSV produces an empty file',
    description:
      'Exporting my ticket list to CSV downloads a file, but the file only contains the header row even though I have several tickets listed on screen.',
    category: 'Technical Issue',
    priority: 'Medium',
    status: 'Open',
    assignedTo: 'Unassigned',
  },
  {
    title: 'How do I add a teammate to my workspace?',
    description:
      'I cannot find the option to invite a colleague to my workspace. Could you point me to the right settings page or explain the steps?',
    category: 'General Support',
    priority: 'Low',
    status: 'Open',
    assignedTo: 'Unassigned',
  },
  {
    title: 'Notification emails are going to spam',
    description:
      'Every ticket update notification lands in my spam folder in Outlook. I have marked several as "not spam" but new ones keep getting filtered.',
    category: 'Other',
    priority: 'Medium',
    status: 'Open',
    assignedTo: 'Unassigned',
  },
];

/** Upserts a demo account and resets its password to the documented value. */
const upsertUser = async ({ fullName, email, password, role }) => {
  let user = await User.findOne({ email });

  if (user) {
    user.fullName = fullName;
    user.role = role;
    user.password = password; // pre-save hook re-hashes it
    await user.save();
    console.log(`↻ Updated ${role}: ${email} / ${password}`);
  } else {
    user = await User.create({ fullName, email, password, role });
    console.log(`✅ Created ${role}: ${email} / ${password}`);
  }

  return user;
};

const seed = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is not defined. Copy .env.example to .env first.');
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB\n');

    const admin = await upsertUser(ADMIN);
    const user = await upsertUser(TEST_USER);

    // Replace only the demo user's tickets so re-running does not pile up duplicates.
    await Ticket.deleteMany({ createdBy: user._id });
    await Chat.deleteMany({ userId: { $in: [user._id, admin._id] } });

    const created = await Ticket.insertMany(
      SAMPLE_TICKETS.map((ticket, index) => ({
        ...ticket,
        createdBy: user._id,
        // Stagger creation dates so the "recent tickets" lists look natural.
        createdAt: new Date(Date.now() - index * 36 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - index * 12 * 60 * 60 * 1000),
      })),
      { timestamps: false }
    );

    console.log(`\n✅ Inserted ${created.length} sample tickets`);
    console.log('\n─────────────────────────────────────────');
    console.log(' Test credentials');
    console.log('─────────────────────────────────────────');
    console.log(` Admin : ${ADMIN.email} / ${ADMIN.password}`);
    console.log(` User  : ${TEST_USER.email} / ${TEST_USER.password}`);
    console.log('─────────────────────────────────────────\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
};

seed();
