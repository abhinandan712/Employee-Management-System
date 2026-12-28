import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema(
  {
    employeeId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      maxlength: 60,
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
      maxlength: 60,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required'],
      index: true,
    },
    designation: {
      type: String,
      required: [true, 'Designation is required'],
      trim: true,
      maxlength: 100,
    },
    employmentType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'intern'],
      default: 'full-time',
    },
    status: {
      type: String,
      enum: ['active', 'on-leave', 'probation', 'terminated'],
      default: 'active',
      index: true,
    },
    joinDate: {
      type: Date,
      required: [true, 'Join date is required'],
      default: Date.now,
    },
    salary: {
      basic: { type: Number, required: true, min: 0, default: 0 },
      allowances: { type: Number, min: 0, default: 0 },
      deductions: { type: Number, min: 0, default: 0 },
    },
    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
    },
    location: {
      type: String,
      trim: true,
      default: 'Remote',
    },
    address: {
      street: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      country: { type: String, default: '' },
      zipCode: { type: String, default: '' },
    },
    emergencyContact: {
      name: { type: String, default: '' },
      relationship: { type: String, default: '' },
      phone: { type: String, default: '' },
    },
    leaveBalance: {
      annual: { type: Number, default: 18, min: 0 },
      sick: { type: Number, default: 10, min: 0 },
      casual: { type: Number, default: 6, min: 0 },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

employeeSchema.virtual('fullName').get(function fullName() {
  return `${this.firstName} ${this.lastName}`.trim();
});

employeeSchema.virtual('netBaseSalary').get(function netBaseSalary() {
  const { basic = 0, allowances = 0, deductions = 0 } = this.salary || {};
  return Math.max(0, basic + allowances - deductions);
});

employeeSchema.index({ firstName: 'text', lastName: 'text', email: 'text', employeeId: 'text', designation: 'text' });

export default mongoose.model('Employee', employeeSchema);
