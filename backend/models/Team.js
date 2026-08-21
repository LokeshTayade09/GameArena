const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema(
  {
    teamName: {
      type: String,
      required: [true, 'Please add a team name'],
      unique: true,
      trim: true,
    },
    teamTag: {
      type: String,
      required: [true, 'Please add a team tag'],
      trim: true,
    },
    game: {
      type: String,
      required: [true, 'Please select a game for the team'],
    },
    captain: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    logo: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      default: '',
    },
    wins: {
      type: Number,
      default: 0,
    },
    losses: {
      type: Number,
      default: 0,
    },
    points: {
      type: Number,
      default: 0,
    },
    tournamentsPlayed: {
      type: Number,
      default: 0,
    },
    tournamentsWon: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Team', teamSchema);
