import { Schema, model, Document, Types } from 'mongoose';

export interface ISkinToneProfile {
  skinTone: string;
  undertone: string;
  season: string;
  confidence: {
    tone: number;
    undertone: number;
  };
  dominantColors: Array<{
    role: string;
    rgb: number[];
    percentage: number;
  }>;
}

export interface IMeasurementProfile {
  raw_measurements: {
    shoulder?: number;
    chest?: number;
    waist?: number;
    hip?: number;
    arm_length?: number;
    leg_length?: number;
    inseam?: number;
  };
  recommended_sizes: {
    shirt_size?: string;
    trouser_size?: string;
    blazer_size?: string;
  };
  body_type?: string;
  confidence?: number;
}

export interface IAvatarProfile {
  avatar_id: string;
  avatar_url: string;
  version: number;
  generated_at: Date;
}

export interface IUserProfile extends Document {
  user_id: Types.ObjectId;
  skin_tone_profile?: ISkinToneProfile;
  measurement_profile?: IMeasurementProfile;
  avatar_profile?: IAvatarProfile;
  preferences?: {
    style?: string[];
    favorite_colors?: string[];
    avoid_colors?: string[];
  };
  fashion_history?: Array<{
    interaction_date: Date;
    context: string;
  }>;
  saved_products?: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const SkinToneSchema = new Schema<ISkinToneProfile>({
  skinTone: { type: String },
  undertone: { type: String },
  season: { type: String },
  confidence: {
    tone: { type: Number },
    undertone: { type: Number }
  },
  dominantColors: [{
    role: { type: String },
    rgb: { type: [Number] },
    percentage: { type: Number }
  }]
}, { _id: false });

const MeasurementSchema = new Schema<IMeasurementProfile>({
  raw_measurements: {
    shoulder: { type: Number },
    chest: { type: Number },
    waist: { type: Number },
    hip: { type: Number },
    arm_length: { type: Number },
    leg_length: { type: Number },
    inseam: { type: Number },
  },
  recommended_sizes: {
    shirt_size: { type: String },
    trouser_size: { type: String },
    blazer_size: { type: String },
  },
  body_type: { type: String },
  confidence: { type: Number }
}, { _id: false });

const AvatarProfileSchema = new Schema<IAvatarProfile>({
  avatar_id: { type: String },
  avatar_url: { type: String },
  version: { type: Number },
  generated_at: { type: Date }
}, { _id: false });

const UserProfileSchema = new Schema<IUserProfile>({
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
  skin_tone_profile: { type: SkinToneSchema, default: null },
  measurement_profile: { type: MeasurementSchema, default: null },
  avatar_profile: { type: AvatarProfileSchema, default: null },
  preferences: {
    style: { type: [String], default: [] },
    favorite_colors: { type: [String], default: [] },
    avoid_colors: { type: [String], default: [] },
  },
  fashion_history: [{
    interaction_date: { type: Date, default: Date.now },
    context: { type: String }
  }],
  saved_products: [{ type: Schema.Types.ObjectId, ref: 'Product' }]
}, { timestamps: true });

export const UserProfile = model<IUserProfile>('UserProfile', UserProfileSchema);
export default UserProfile;
