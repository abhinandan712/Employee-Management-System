import mongoose from 'mongoose';

const payrollSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true,
      index: true,
    },
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: true,
      min: 2020,
      max: 2100,
    },
    basicSalary: {
      type: Number,
      required: true,
      min: 0,
    },
    allowances: {
      type: Number,
      default: 0,
      min: 0,
    },
    bonus: {
      type: Number,
      default: 0,
      min: 0,
    },
    deductions: {
      type: Number,
      default: 0,
      min: 0,
    },
    tax: {
      type: Number,
      default: 0,
      min: 0,
    },
    netSalary: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['draft', 'processed', 'paid'],
      default: 'draft',
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ['bank-transfer', 'check', 'direct-deposit'],
      default: 'bank-transfer',
    },
    paidAt: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
  },
  { timestamps: true }
);

payrollSchema.index({ employee: 1, month: 1, year: 1 }, { unique: true });

payrollSchema.pre('validate', function computeNet(next) {
  const gross = (this.basicSalary || 0) + (this.allowances || 0) + (this.bonus || 0);
  const totalDeductions = (this.deductions || 0) + (this.tax || 0);
  this.netSalary = Math.max(0, Number((gross - totalDeductions).toFixed(2)));
  next();
});

export default mongoose.model('Payroll', payrollSchema);
