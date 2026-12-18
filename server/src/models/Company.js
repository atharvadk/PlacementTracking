import mongoose from 'mongoose';

const roundSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['test', 'technical', 'hr', 'gd', 'custom'],
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'cleared', 'failed'],
    default: 'pending'
  },
  date: {
    type: Date
  },
  time: {
    type: String,
    validate: {
      validator: (v) => !v || /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(v),
      message: 'Time must be in HH:mm format'
    }
  },
  notes: {
    type: String,
    trim: true
  },
  clearedAt: {
    type: Date
  },
  order: {
    type: Number,
    default: 0
  }
}, { _id: true, timestamps: true });

const companySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  type: {
    type: String,
    enum: ['oncampus', 'offcampus'],
    required: true
  },
  packageLpa: {
    type: Number,
    min: 0
  },
  portalUrl: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['active', 'rejected', 'selected'],
    default: 'active',
    index: true
  },
  driveDate: {
    type: Date,
    index: true
  },
  driveTime: {
    type: String,
    validate: {
      validator: (v) => !v || /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(v),
      message: 'Time must be in HH:mm format'
    }
  },
  timezone: {
    type: String,
    default: 'Asia/Kolkata'
  },
  rounds: [roundSchema],
  calendarEventId: {
    type: String
  },
  finalStatus: {
    type: String,
    enum: ['rejected', 'selected'],
    default: null
  },
  rejectedAt: {
    type: Date
  },
  selectedAt: {
    type: Date
  },
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

companySchema.index({ userId: 1, status: 1 });
companySchema.index({ userId: 1, driveDate: 1 });
companySchema.index({ userId: 1, createdAt: -1 });

companySchema.methods.getActiveRounds = function() {
  return this.rounds.filter(r => r.status === 'pending').sort((a, b) => a.order - b.order);
};

companySchema.methods.getNextPendingRound = function() {
  const pending = this.getActiveRounds();
  return pending[0] || null;
};

companySchema.methods.archiveForRejection = function() {
  this.status = 'rejected';
  this.finalStatus = 'rejected';
  this.rejectedAt = new Date();
  this.rounds = [];
  this.driveDate = null;
  this.driveTime = null;
  this.calendarEventId = null;
};

companySchema.methods.archiveForSelection = function() {
  this.status = 'selected';
  this.finalStatus = 'selected';
  this.selectedAt = new Date();
  this.rounds = [];
  this.driveDate = null;
  this.driveTime = null;
  this.calendarEventId = null;
};

export default mongoose.model('Company', companySchema);