const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    registrationId: { type: String, required: true, unique: true },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    ticketCategoryId: { type: mongoose.Schema.Types.ObjectId, required: true },
    ticketCategoryName: { type: String, required: true },
    participantName: { type: String, default: '' },
    participantEmail: { type: String, default: '', lowercase: true, trim: true },
    participantPhone: { type: String, default: '' },
    responses: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Registration', registrationSchema);
