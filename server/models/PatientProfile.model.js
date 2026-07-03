import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const ObjectId = Schema.Types.ObjectId;

const patientProfileSchema = new Schema(
  {
    patientId: { type: ObjectId, ref: 'User', required: true, unique: true },
    phone: { type: String, default: null },
    condition: { type: String, default: null },
    injuryDate: { type: Date, default: null },
    affectedArea: { type: String, default: null },
    notes: { type: String, default: null },
  },
  { timestamps: true }
);

export default model('PatientProfile', patientProfileSchema);
