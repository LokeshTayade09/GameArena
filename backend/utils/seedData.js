const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Team = require('../models/Team');
const Tournament = require('../models/Tournament');
const Match = require('../models/Match');

// Load environment variables
dotenv.config({ path: './.env' });

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/gamearena';
    console.log(`Connecting to database at ${mongoUri}...`);
    await mongoose.connect(mongoUri);

    // Clear existing data
    console.log('Clearing database collections...');
    await User.deleteMany({});
    await Team.deleteMany({});
    await Tournament.deleteMany({});
    await Match.deleteMany({});
    console.log('Database cleared.');

    // 1. Create Users
    console.log('Seeding users...');
    const admin = await User.create({
      name: 'System Admin',
      username: 'admin',
      email: 'admin@gamearena.com',
      password: 'password123', // Will be hashed automatically by pre-save schema hook
      gamingId: 'ADMIN01',
      game: 'All',
      role: 'admin',
    });

    const player1 = await User.create({
      name: 'Lokesh Alpha',
      username: 'alpha_captain',
      email: 'lokesh@gamearena.com',
      password: 'password123',
      gamingId: 'ALPHA_CAP',
      game: 'BGMI',
      role: 'player',
    });

    const player2 = await User.create({
      name: 'Rohan Titan',
      username: 'titan_captain',
      email: 'rohan@gamearena.com',
      password: 'password123',
      gamingId: 'TITAN_CAP',
      game: 'BGMI',
      role: 'player',
    });

    const player3 = await User.create({
      name: 'Aditya Warrior',
      username: 'warrior_captain',
      email: 'aditya@gamearena.com',
      password: 'password123',
      gamingId: 'WAR_CAP',
      game: 'Valorant',
      role: 'player',
    });

    const player4 = await User.create({
      name: 'Siddharth Phoenix',
      username: 'phoenix_captain',
      email: 'siddharth@gamearena.com',
      password: 'password123',
      gamingId: 'PHX_CAP',
      game: 'Valorant',
      role: 'player',
    });

    const player5 = await User.create({
      name: 'Saurabh Alpha Member',
      username: 'alpha_m1',
      email: 'saurabh@gamearena.com',
      password: 'password123',
      gamingId: 'ALPHA_MEM1',
      game: 'BGMI',
      role: 'player',
    });

    const player6 = await User.create({
      name: 'Amit Titan Member',
      username: 'titan_m1',
      email: 'amit@gamearena.com',
      password: 'password123',
      gamingId: 'TITAN_MEM1',
      game: 'BGMI',
      role: 'player',
    });

    const player7 = await User.create({
      name: 'Karan Warrior Member',
      username: 'warrior_m1',
      email: 'karan@gamearena.com',
      password: 'password123',
      gamingId: 'WAR_MEM1',
      game: 'Valorant',
      role: 'player',
    });

    const player8 = await User.create({
      name: 'Vikas Phoenix Member',
      username: 'phoenix_m1',
      email: 'vikas@gamearena.com',
      password: 'password123',
      gamingId: 'PHX_MEM1',
      game: 'Valorant',
      role: 'player',
    });

    console.log('Users seeded.');

    // 2. Create Teams
    console.log('Seeding teams...');
    const teamAlpha = await Team.create({
      teamName: 'Team Alpha',
      teamTag: 'ALPHA',
      game: 'BGMI',
      captain: player1._id,
      members: [player1._id, player5._id],
      description: 'Elite BGMI squad focused on tactical execution and aggressive rushes.',
      logo: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=200&auto=format&fit=crop',
      wins: 10,
      losses: 5,
      points: 30,
      tournamentsPlayed: 3,
      tournamentsWon: 1,
    });

    const teamTitans = await Team.create({
      teamName: 'Team Titans',
      teamTag: 'TITAN',
      game: 'BGMI',
      captain: player2._id,
      members: [player2._id, player6._id],
      description: 'Unstoppable defensive squad with high survival rates.',
      logo: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=200&auto=format&fit=crop',
      wins: 8,
      losses: 7,
      points: 24,
      tournamentsPlayed: 3,
      tournamentsWon: 0,
    });

    const teamWarriors = await Team.create({
      teamName: 'Team Warriors',
      teamTag: 'WAR',
      game: 'Valorant',
      captain: player3._id,
      members: [player3._id, player7._id],
      description: 'Strategic Valorant team with perfect utility usage and site execution.',
      logo: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=200&auto=format&fit=crop',
      wins: 15,
      losses: 3,
      points: 45,
      tournamentsPlayed: 4,
      tournamentsWon: 2,
    });

    const teamPhoenix = await Team.create({
      teamName: 'Team Phoenix',
      teamTag: 'PHX',
      game: 'Valorant',
      captain: player4._id,
      members: [player4._id, player8._id],
      description: 'Rising from the ashes, a team dedicated to dynamic playstyles.',
      logo: 'https://images.unsplash.com/photo-1560253023-3ec5d502959f?q=80&w=200&auto=format&fit=crop',
      wins: 6,
      losses: 9,
      points: 18,
      tournamentsPlayed: 2,
      tournamentsWon: 0,
    });

    console.log('Teams seeded.');

    // 3. Create Tournaments
    console.log('Seeding tournaments...');
    const tournamentBgmi = await Tournament.create({
      title: 'BGMI Champions Cup',
      description: 'The ultimate showdown for national BGMI squad rankings. Register and fight for the massive prize pool!',
      game: 'BGMI',
      tournamentType: 'Knockout',
      mode: 'Squad',
      maxTeams: 8,
      entryFee: 0,
      prize: 150000,
      startDate: new Date('2026-09-01'),
      endDate: new Date('2026-09-05'),
      registrationDeadline: new Date('2026-08-28'),
      status: 'Ongoing',
      organizer: admin._id,
      participatingTeams: [teamAlpha._id, teamTitans._id],
    });

    const tournamentValorant = await Tournament.create({
      title: 'Valorant Masters',
      description: 'Premier Valorant championship for top tacticians. Standard league mode with point standings.',
      game: 'Valorant',
      tournamentType: 'League',
      mode: 'Squad',
      maxTeams: 4,
      entryFee: 100,
      prize: 250000,
      startDate: new Date('2026-10-10'),
      endDate: new Date('2026-10-25'),
      registrationDeadline: new Date('2026-10-05'),
      status: 'Registration Open',
      organizer: admin._id,
      participatingTeams: [teamWarriors._id, teamPhoenix._id],
    });

    const tournamentFreeFire = await Tournament.create({
      title: 'Free Fire Clash',
      description: 'Action-packed battle royale tournament. Ready up and jump into Bermuda!',
      game: 'Free Fire',
      tournamentType: 'Knockout',
      mode: 'Squad',
      maxTeams: 16,
      entryFee: 0,
      prize: 80000,
      startDate: new Date('2026-11-15'),
      endDate: new Date('2026-11-20'),
      registrationDeadline: new Date('2026-11-10'),
      status: 'Upcoming',
      organizer: admin._id,
      participatingTeams: [],
    });

    console.log('Tournaments seeded.');

    // 4. Create Matches
    console.log('Seeding matches...');
    
    // Ongoing Match in BGMI
    const matchBgmi = await Match.create({
      tournament: tournamentBgmi._id,
      round: 1,
      matchNumber: 1,
      teamA: teamAlpha._id,
      teamB: teamTitans._id,
      scheduledDate: new Date('2026-09-01'),
      scheduledTime: '18:00',
      status: 'Live',
      scoreA: 0,
      scoreB: 0,
      resultVerified: false,
    });

    // Completed Match in BGMI (simulated)
    const matchBgmiPast = await Match.create({
      tournament: tournamentBgmi._id,
      round: 1,
      matchNumber: 2,
      teamA: teamAlpha._id,
      teamB: teamTitans._id,
      scheduledDate: new Date('2026-08-10'),
      scheduledTime: '20:00',
      status: 'Completed',
      scoreA: 2,
      scoreB: 1,
      winner: teamAlpha._id,
      resultSubmittedBy: player1._id,
      resultVerified: true,
    });

    // Scheduled match for Valorant League (Upcoming)
    const matchValorant = await Match.create({
      tournament: tournamentValorant._id,
      round: 1,
      matchNumber: 1,
      teamA: teamWarriors._id,
      teamB: teamPhoenix._id,
      scheduledDate: new Date('2026-10-12'),
      scheduledTime: '19:00',
      status: 'Scheduled',
      scoreA: 0,
      scoreB: 0,
      resultVerified: false,
    });

    console.log('Matches seeded.');
    console.log('Database seeding successfully finished!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDB();
