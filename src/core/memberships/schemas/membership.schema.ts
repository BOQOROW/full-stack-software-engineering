import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ timestamps: { createdAt: 'joinedAt', updatedAt: false } })
export class Membership {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  user: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Community', required: true })
  community: Types.ObjectId;

  @Prop({ enum: ['admin', 'member'], default: 'member' })
  role: string;
}

export type MembershipDocument = HydratedDocument<Membership>;
export const MembershipSchema = SchemaFactory.createForClass(Membership);
MembershipSchema.index({ user: 1, community: 1 }, { unique: true });
