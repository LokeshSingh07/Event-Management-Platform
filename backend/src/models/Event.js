const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      enum: ['about', 'schedule', 'speakers', 'sponsors', 'venue', 'faqs', 'contact'],
      required: true,
    },
    title: { type: String, required: true },
    enabled: { type: Boolean, default: true },
    content: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

const formFieldSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    type: {
      type: String,
      enum: ['short_text', 'long_text', 'email', 'phone', 'number', 'dropdown', 'radio', 'checkbox', 'date'],
      required: true,
    },
    required: { type: Boolean, default: false },
    placeholder: { type: String, default: '' },
    options: [{ type: String }],
  },
  { _id: false }
);

const ticketCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1 },
    registeredCount: { type: Number, default: 0, min: 0 },
  }
);

const eventSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    // Basic details
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    mode: { type: String, enum: ['online', 'offline'], default: 'offline' },
    venue: { type: String, required: true },
    organizerDetails: { type: String, default: '' },
    contactInfo: { type: String, required: true },

    // Media
    banner: { type: String, default: '' },
    logo: { type: String, default: '' },

    // Status & Registration window
    status: {
      type: String,
      enum: ['draft', 'published', 'closed', 'cancelled'],
      default: 'draft',
    },
    maxCapacity: { type: Number, required: true, min: 1 },
    registrationStart: { type: Date, required: true },
    registrationEnd: { type: Date, required: true },

    // Landing Page Builder
    landingPage: {
      template: { type: String, enum: ['classic', 'modern'], default: 'classic' },
      heading: { type: String, default: '' },
      subheading: { type: String, default: '' },
      highlights: [{ type: String }],
      bannerImage: { type: String, default: '' },
      galleryImages: [{ type: String }],
      theme: {
        primaryColor: { type: String, default: '#2563eb' },
        backgroundColor: { type: String, default: '#ffffff' },
        textColor: { type: String, default: '#111827' },
        fontFamily: { type: String, default: 'Inter, system-ui, sans-serif' },
      },
      sections: [sectionSchema],
    },

    // Dynamic Registration Form Builder
    registrationForm: [formFieldSchema],

    // Ticket Categories
    ticketCategories: [ticketCategorySchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
