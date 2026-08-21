-- ============================================================================
-- GameArena - Supabase Seed Data (PostgreSQL)
-- Password for all pre-seeded accounts is: password123
-- (Bcrypt hash: $2a$10$Vq0YmQ3e6z1r4LzW0XfISe5sU7iE0jJ.P1CvhMhIe8sR0/fHqK.7e)
-- ============================================================================

-- Clean existing data
TRUNCATE public.matches, public.tournament_teams, public.tournaments, public.team_members, public.teams, public.users CASCADE;

-- 1. Insert Users
INSERT INTO public.users (id, name, username, email, password_hash, gaming_id, game, role, matches_played, matches_won, matches_lost, tournament_wins, total_points) VALUES
('11111111-1111-1111-1111-111111111111', 'System Admin', 'admin', 'admin@gamearena.com', '$2a$10$qRgzg9k1sZ0vW9pXfA3p7O5jC7pM6fT0aB8mE2lY9qH3vX4uI7pKe', 'ADMIN01', 'All', 'admin', 0, 0, 0, 0, 0),
('22222222-2222-2222-2222-222222222222', 'Lokesh Alpha', 'alpha_captain', 'lokesh@gamearena.com', '$2a$10$qRgzg9k1sZ0vW9pXfA3p7O5jC7pM6fT0aB8mE2lY9qH3vX4uI7pKe', 'ALPHA_CAP', 'BGMI', 'player', 15, 10, 5, 1, 30),
('33333333-3333-3333-3333-333333333333', 'Rohan Titan', 'titan_captain', 'rohan@gamearena.com', '$2a$10$qRgzg9k1sZ0vW9pXfA3p7O5jC7pM6fT0aB8mE2lY9qH3vX4uI7pKe', 'TITAN_CAP', 'BGMI', 'player', 15, 8, 7, 0, 24),
('44444444-4444-4444-4444-444444444444', 'Aditya Warrior', 'warrior_captain', 'aditya@gamearena.com', '$2a$10$qRgzg9k1sZ0vW9pXfA3p7O5jC7pM6fT0aB8mE2lY9qH3vX4uI7pKe', 'WAR_CAP', 'Valorant', 'player', 18, 15, 3, 2, 45),
('55555555-5555-5555-5555-555555555555', 'Siddharth Phoenix', 'phoenix_captain', 'siddharth@gamearena.com', '$2a$10$qRgzg9k1sZ0vW9pXfA3p7O5jC7pM6fT0aB8mE2lY9qH3vX4uI7pKe', 'PHX_CAP', 'Valorant', 'player', 15, 6, 9, 0, 18),
('66666666-6666-6666-6666-666666666666', 'Saurabh Alpha Member', 'alpha_m1', 'saurabh@gamearena.com', '$2a$10$qRgzg9k1sZ0vW9pXfA3p7O5jC7pM6fT0aB8mE2lY9qH3vX4uI7pKe', 'ALPHA_MEM1', 'BGMI', 'player', 10, 7, 3, 1, 21),
('77777777-7777-7777-7777-777777777777', 'Amit Titan Member', 'titan_m1', 'amit@gamearena.com', '$2a$10$qRgzg9k1sZ0vW9pXfA3p7O5jC7pM6fT0aB8mE2lY9qH3vX4uI7pKe', 'TITAN_MEM1', 'BGMI', 'player', 10, 5, 5, 0, 15),
('88888888-8888-8888-8888-888888888888', 'Karan Warrior Member', 'warrior_m1', 'karan@gamearena.com', '$2a$10$qRgzg9k1sZ0vW9pXfA3p7O5jC7pM6fT0aB8mE2lY9qH3vX4uI7pKe', 'WAR_MEM1', 'Valorant', 'player', 12, 10, 2, 1, 30),
('99999999-9999-9999-9999-999999999999', 'Vikas Phoenix Member', 'phoenix_m1', 'vikas@gamearena.com', '$2a$10$qRgzg9k1sZ0vW9pXfA3p7O5jC7pM6fT0aB8mE2lY9qH3vX4uI7pKe', 'PHX_MEM1', 'Valorant', 'player', 10, 4, 6, 0, 12);

-- 2. Insert Teams
INSERT INTO public.teams (id, team_name, team_tag, game, captain_id, description, logo, wins, losses, points, tournaments_played, tournaments_won) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Team Alpha', 'ALPHA', 'BGMI', '22222222-2222-2222-2222-222222222222', 'Elite BGMI squad focused on tactical execution and aggressive rushes.', 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=200&auto=format&fit=crop', 10, 5, 30, 3, 1),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Team Titans', 'TITAN', 'BGMI', '33333333-3333-3333-3333-333333333333', 'Unstoppable defensive squad with high survival rates.', 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=200&auto=format&fit=crop', 8, 7, 24, 3, 0),
('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Team Warriors', 'WAR', 'Valorant', '44444444-4444-4444-4444-444444444444', 'Strategic Valorant team with perfect utility usage and site execution.', 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=200&auto=format&fit=crop', 15, 3, 45, 4, 2),
('dddddddd-dddd-dddd-dddd-dddddddddddd', 'Team Phoenix', 'PHX', 'Valorant', '55555555-5555-5555-5555-555555555555', 'Rising from the ashes, a team dedicated to dynamic playstyles.', 'https://images.unsplash.com/photo-1560253023-3ec5d502959f?q=80&w=200&auto=format&fit=crop', 6, 9, 18, 2, 0);

-- 3. Insert Team Members
INSERT INTO public.team_members (team_id, user_id) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '66666666-6666-6666-6666-666666666666'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '33333333-3333-3333-3333-333333333333'),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '77777777-7777-7777-7777-777777777777'),
('cccccccc-cccc-cccc-cccc-cccccccccccc', '44444444-4444-4444-4444-444444444444'),
('cccccccc-cccc-cccc-cccc-cccccccccccc', '88888888-8888-8888-8888-888888888888'),
('dddddddd-dddd-dddd-dddd-dddddddddddd', '55555555-5555-5555-5555-555555555555'),
('dddddddd-dddd-dddd-dddd-dddddddddddd', '99999999-9999-9999-9999-999999999999');

-- 4. Insert Tournaments
INSERT INTO public.tournaments (id, title, description, game, tournament_type, mode, max_teams, entry_fee, prize, start_date, end_date, registration_deadline, status, organizer_id) VALUES
('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'BGMI Champions Cup', 'The ultimate showdown for national BGMI squad rankings. Register and fight for the massive prize pool!', 'BGMI', 'Knockout', 'Squad', 8, 0, 150000, '2026-09-01T00:00:00Z', '2026-09-05T00:00:00Z', '2026-08-28T00:00:00Z', 'Ongoing', '11111111-1111-1111-1111-111111111111'),
('ffffffff-ffff-ffff-ffff-ffffffffffff', 'Valorant Masters', 'Premier Valorant championship for top tacticians. Standard league mode with point standings.', 'Valorant', 'League', 'Squad', 4, 100, 250000, '2026-10-10T00:00:00Z', '2026-10-25T00:00:00Z', '2026-10-05T00:00:00Z', 'Registration Open', '11111111-1111-1111-1111-111111111111'),
('12121212-1212-1212-1212-121212121212', 'Free Fire Clash', 'Action-packed battle royale tournament. Ready up and jump into Bermuda!', 'Free Fire', 'Knockout', 'Squad', 16, 0, 80000, '2026-11-15T00:00:00Z', '2026-11-20T00:00:00Z', '2026-11-10T00:00:00Z', 'Upcoming', '11111111-1111-1111-1111-111111111111');

-- 5. Insert Tournament Registrations
INSERT INTO public.tournament_teams (tournament_id, team_id) VALUES
('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'),
('ffffffff-ffff-ffff-ffff-ffffffffffff', 'cccccccc-cccc-cccc-cccc-cccccccccccc'),
('ffffffff-ffff-ffff-ffff-ffffffffffff', 'dddddddd-dddd-dddd-dddd-dddddddddddd');

-- 6. Insert Matches
INSERT INTO public.matches (id, tournament_id, round, match_number, team_a_id, team_b_id, scheduled_date, scheduled_time, score_a, score_b, winner_id, status, result_submitted_by, result_verified) VALUES
('34343434-3434-3434-3434-343434343434', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 1, 1, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '2026-09-01T18:00:00Z', '18:00', 0, 0, NULL, 'Live', NULL, FALSE),
('56565656-5656-5656-5656-565656565656', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 1, 2, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '2026-08-10T20:00:00Z', '20:00', 2, 1, 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Completed', '22222222-2222-2222-2222-222222222222', TRUE),
('78787878-7878-7878-7878-787878787878', 'ffffffff-ffff-ffff-ffff-ffffffffffff', 1, 1, 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'dddddddd-dddd-dddd-dddd-dddddddddddd', '2026-10-12T19:00:00Z', '19:00', 0, 0, NULL, 'Scheduled', NULL, FALSE);
