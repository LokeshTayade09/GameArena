const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a tournament title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please add a tournament description'],
    },
    game: {
      type: String,
      required: [true, 'Please specify the game'],
    },
    tournamentType: {
      type: String,
      required: [true, 'Please select a tournament format'],
      enum: ['Knockout', 'League', 'Round Robin'],
    },
    mode: {
      type: String,
      required: [true, 'Please specify mode (e.g. Squad, Duo, Solo)'],
      default: 'Squad',
    },
    maxTeams: {
      type: Number,
      required: [true, 'Please specify the maximum number of teams'],
    },
    entryFee: {
      type: Number,
      default: 0,
    },
    prize: {
      type: Number,
      required: [true, 'Please specify the prize pool'],
    },
    startDate: {
      type: Date,
      required: [true, 'Please specify the start date'],
    },
    endDate: {
      type: Date,
      required: [true, 'Please specify the end date'],
    },
    registrationDeadline: {
      type: Date,
      required: [true, 'Please specify the registration deadline'],
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Registration Open', 'Registration Closed', 'Ongoing', 'Completed'],
      default: 'Upcoming',
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    participatingTeams: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team',
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Tournament', tournamentSchema);
