const mongoose = require('mongoose');

const positionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Position name is required'],
      unique: true,
      trim: true,
      maxlength: [100, 'Position name cannot exceed 100 characters'],
    },
    qualifications: {
      type: String,
      required: [true, 'Required qualifications are required'],
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Position', positionSchema);
