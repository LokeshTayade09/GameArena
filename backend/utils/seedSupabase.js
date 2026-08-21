const bcrypt = require('bcryptjs');
const { supabase, isSupabaseConfigured } = require('../config/supabase');

const seedSupabaseDB = async () => {
  if (!isSupabaseConfigured()) {
    console.error('\n❌ Supabase is not properly configured in .env.');
    console.error('Please configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY or SUPABASE_ANON_KEY first.\n');
    process.exit(1);
  }

  try {
    console.log('Connecting to Supabase and clearing existing records...');
    
    // Clear in child-first order
    await supabase.from('matches').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('tournament_teams').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('tournaments').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('team_members').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('teams').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('users').delete().neq('id', '00000000-0000-0000-0000-000000000000');

    console.log('Existing data cleared.');

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash('password123', salt);

    console.log('Seeding Supabase Users...');
    const usersData = [
      {
        id: '11111111-1111-1111-1111-111111111111',
        name: 'System Admin',
        username: 'admin',
        email: 'admin@gamearena.com',
        password_hash,
        gaming_id: 'ADMIN01',
        game: 'All',
        role: 'admin',
      },
      {
        id: '22222222-2222-2222-2222-222222222222',
        name: 'Lokesh Alpha',
        username: 'alpha_captain',
        email: 'lokesh@gamearena.com',
        password_hash,
        gaming_id: 'ALPHA_CAP',
        game: 'BGMI',
        role: 'player',
        matches_played: 15,
        matches_won: 10,
        matches_lost: 5,
        tournament_wins: 1,
        total_points: 30,
      },
      {
        id: '33333333-3333-3333-3333-333333333333',
        name: 'Rohan Titan',
        username: 'titan_captain',
        email: 'rohan@gamearena.com',
        password_hash,
        gaming_id: 'TITAN_CAP',
        game: 'BGMI',
        role: 'player',
        matches_played: 15,
        matches_won: 8,
        matches_lost: 7,
        total_points: 24,
      },
      {
        id: '44444444-4444-4444-4444-444444444444',
        name: 'Aditya Warrior',
        username: 'warrior_captain',
        email: 'aditya@gamearena.com',
        password_hash,
        gaming_id: 'WAR_CAP',
        game: 'Valorant',
        role: 'player',
        matches_played: 18,
        matches_won: 15,
        matches_lost: 3,
        tournament_wins: 2,
        total_points: 45,
      },
      {
        id: '55555555-5555-5555-5555-555555555555',
        name: 'Siddharth Phoenix',
        username: 'phoenix_captain',
        email: 'siddharth@gamearena.com',
        password_hash,
        gaming_id: 'PHX_CAP',
        game: 'Valorant',
        role: 'player',
        matches_played: 15,
        matches_won: 6,
        matches_lost: 9,
        total_points: 18,
      },
      {
        id: '66666666-6666-6666-6666-666666666666',
        name: 'Saurabh Alpha Member',
        username: 'alpha_m1',
        email: 'saurabh@gamearena.com',
        password_hash,
        gaming_id: 'ALPHA_MEM1',
        game: 'BGMI',
        role: 'player',
        matches_played: 10,
        matches_won: 7,
        matches_lost: 3,
        tournament_wins: 1,
        total_points: 21,
      },
      {
        id: '77777777-7777-7777-7777-777777777777',
        name: 'Amit Titan Member',
        username: 'titan_m1',
        email: 'amit@gamearena.com',
        password_hash,
        gaming_id: 'TITAN_MEM1',
        game: 'BGMI',
        role: 'player',
        matches_played: 10,
        matches_won: 5,
        matches_lost: 5,
        total_points: 15,
      },
      {
        id: '88888888-8888-8888-8888-888888888888',
        name: 'Karan Warrior Member',
        username: 'warrior_m1',
        email: 'karan@gamearena.com',
        password_hash,
        gaming_id: 'WAR_MEM1',
        game: 'Valorant',
        role: 'player',
        matches_played: 12,
        matches_won: 10,
        matches_lost: 2,
        tournament_wins: 1,
        total_points: 30,
      },
      {
        id: '99999999-9999-9999-9999-999999999999',
        name: 'Vikas Phoenix Member',
        username: 'phoenix_m1',
        email: 'vikas@gamearena.com',
        password_hash,
        gaming_id: 'PHX_MEM1',
        game: 'Valorant',
        role: 'player',
        matches_played: 10,
        matches_won: 4,
        matches_lost: 6,
        total_points: 12,
      },
    ];

    const { error: userErr } = await supabase.from('users').insert(usersData);
    if (userErr) throw userErr;

    console.log('Seeding Supabase Teams...');
    const teamsData = [
      {
        id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        team_name: 'Team Alpha',
        team_tag: 'ALPHA',
        game: 'BGMI',
        captain_id: '22222222-2222-2222-2222-222222222222',
        description: 'Elite BGMI squad focused on tactical execution and aggressive rushes.',
        logo: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=200&auto=format&fit=crop',
        wins: 10,
        losses: 5,
        points: 30,
        tournaments_played: 3,
        tournaments_won: 1,
      },
      {
        id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        team_name: 'Team Titans',
        team_tag: 'TITAN',
        game: 'BGMI',
        captain_id: '33333333-3333-3333-3333-333333333333',
        description: 'Unstoppable defensive squad with high survival rates.',
        logo: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=200&auto=format&fit=crop',
        wins: 8,
        losses: 7,
        points: 24,
        tournaments_played: 3,
        tournaments_won: 0,
      },
      {
        id: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
        team_name: 'Team Warriors',
        team_tag: 'WAR',
        game: 'Valorant',
        captain_id: '44444444-4444-4444-4444-444444444444',
        description: 'Strategic Valorant team with perfect utility usage and site execution.',
        logo: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=200&auto=format&fit=crop',
        wins: 15,
        losses: 3,
        points: 45,
        tournaments_played: 4,
        tournaments_won: 2,
      },
      {
        id: 'dddddddd-dddd-dddd-dddd-dddddddddddd',
        team_name: 'Team Phoenix',
        team_tag: 'PHX',
        game: 'Valorant',
        captain_id: '55555555-5555-5555-5555-555555555555',
        description: 'Rising from the ashes, a team dedicated to dynamic playstyles.',
        logo: 'https://images.unsplash.com/photo-1560253023-3ec5d502959f?q=80&w=200&auto=format&fit=crop',
        wins: 6,
        losses: 9,
        points: 18,
        tournaments_played: 2,
        tournaments_won: 0,
      },
    ];

    const { error: teamErr } = await supabase.from('teams').insert(teamsData);
    if (teamErr) throw teamErr;

    console.log('Seeding Supabase Team Members...');
    const membersData = [
      { team_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', user_id: '22222222-2222-2222-2222-222222222222' },
      { team_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', user_id: '66666666-6666-6666-6666-666666666666' },
      { team_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', user_id: '33333333-3333-3333-3333-333333333333' },
      { team_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', user_id: '77777777-7777-7777-7777-777777777777' },
      { team_id: 'cccccccc-cccc-cccc-cccc-cccccccccccc', user_id: '44444444-4444-4444-4444-444444444444' },
      { team_id: 'cccccccc-cccc-cccc-cccc-cccccccccccc', user_id: '88888888-8888-8888-8888-888888888888' },
      { team_id: 'dddddddd-dddd-dddd-dddd-dddddddddddd', user_id: '55555555-5555-5555-5555-555555555555' },
      { team_id: 'dddddddd-dddd-dddd-dddd-dddddddddddd', user_id: '99999999-9999-9999-9999-999999999999' },
    ];

    const { error: memberErr } = await supabase.from('team_members').insert(membersData);
    if (memberErr) throw memberErr;

    console.log('Seeding Supabase Tournaments...');
    const tournamentsData = [
      {
        id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
        title: 'BGMI Champions Cup',
        description: 'The ultimate showdown for national BGMI squad rankings. Register and fight for the massive prize pool!',
        game: 'BGMI',
        tournament_type: 'Knockout',
        mode: 'Squad',
        max_teams: 8,
        entry_fee: 0,
        prize: 150000,
        start_date: '2026-09-01T00:00:00Z',
        end_date: '2026-09-05T00:00:00Z',
        registration_deadline: '2026-08-28T00:00:00Z',
        status: 'Ongoing',
        organizer_id: '11111111-1111-1111-1111-111111111111',
      },
      {
        id: 'ffffffff-ffff-ffff-ffff-ffffffffffff',
        title: 'Valorant Masters',
        description: 'Premier Valorant championship for top tacticians. Standard league mode with point standings.',
        game: 'Valorant',
        tournament_type: 'League',
        mode: 'Squad',
        max_teams: 4,
        entry_fee: 100,
        prize: 250000,
        start_date: '2026-10-10T00:00:00Z',
        end_date: '2026-10-25T00:00:00Z',
        registration_deadline: '2026-10-05T00:00:00Z',
        status: 'Registration Open',
        organizer_id: '11111111-1111-1111-1111-111111111111',
      },
      {
        id: '12121212-1212-1212-1212-121212121212',
        title: 'Free Fire Clash',
        description: 'Action-packed battle royale tournament. Ready up and jump into Bermuda!',
        game: 'Free Fire',
        tournament_type: 'Knockout',
        mode: 'Squad',
        max_teams: 16,
        entry_fee: 0,
        prize: 80000,
        start_date: '2026-11-15T00:00:00Z',
        end_date: '2026-11-20T00:00:00Z',
        registration_deadline: '2026-11-10T00:00:00Z',
        status: 'Upcoming',
        organizer_id: '11111111-1111-1111-1111-111111111111',
      },
    ];

    const { error: tourneyErr } = await supabase.from('tournaments').insert(tournamentsData);
    if (tourneyErr) throw tourneyErr;

    console.log('Seeding Supabase Tournament Registrations...');
    const regData = [
      { tournament_id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', team_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa' },
      { tournament_id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', team_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb' },
      { tournament_id: 'ffffffff-ffff-ffff-ffff-ffffffffffff', team_id: 'cccccccc-cccc-cccc-cccc-cccccccccccc' },
      { tournament_id: 'ffffffff-ffff-ffff-ffff-ffffffffffff', team_id: 'dddddddd-dddd-dddd-dddd-dddddddddddd' },
    ];

    const { error: regErr } = await supabase.from('tournament_teams').insert(regData);
    if (regErr) throw regErr;

    console.log('Seeding Supabase Matches...');
    const matchesData = [
      {
        id: '34343434-3434-3434-3434-343434343434',
        tournament_id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
        round: 1,
        match_number: 1,
        team_a_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        team_b_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        scheduled_date: '2026-09-01T18:00:00Z',
        scheduled_time: '18:00',
        score_a: 0,
        score_b: 0,
        winner_id: null,
        status: 'Live',
        result_verified: false,
      },
      {
        id: '56565656-5656-5656-5656-565656565656',
        tournament_id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
        round: 1,
        match_number: 2,
        team_a_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        team_b_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        scheduled_date: '2026-08-10T20:00:00Z',
        scheduled_time: '20:00',
        score_a: 2,
        score_b: 1,
        winner_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        status: 'Completed',
        result_submitted_by: '22222222-2222-2222-2222-222222222222',
        result_verified: true,
      },
      {
        id: '78787878-7878-7878-7878-787878787878',
        tournament_id: 'ffffffff-ffff-ffff-ffff-ffffffffffff',
        round: 1,
        match_number: 1,
        team_a_id: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
        team_b_id: 'dddddddd-dddd-dddd-dddd-dddddddddddd',
        scheduled_date: '2026-10-12T19:00:00Z',
        scheduled_time: '19:00',
        score_a: 0,
        score_b: 0,
        winner_id: null,
        status: 'Scheduled',
        result_verified: false,
      },
    ];

    const { error: matchErr } = await supabase.from('matches').insert(matchesData);
    if (matchErr) throw matchErr;

    console.log('✅ Supabase database successfully seeded with GameArena platform data!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding Supabase database:', error);
    process.exit(1);
  }
};

seedSupabaseDB();
