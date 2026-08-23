import { RefreshTokenModel } from '../../models/refreshToken.model';
import { PasswordResetTokenModel } from '../../models/passwordResetToken.model';
import { UserModel } from '../../models/user.model';

export const authRepository = {
  findUserByEmail: async (email: string): Promise<any> =>
    UserModel.findOne({
      email: email.trim().toLowerCase(),
    }).select('+passwordHash') as any,

  findUserById: async (id: string): Promise<any> => UserModel.findById(id).select('+passwordHash') as any,

  createUser: async (data: Record<string, unknown>): Promise<any> => UserModel.create(data),

  createRefreshToken: async (data: Record<string, unknown>): Promise<any> => RefreshTokenModel.create(data),

  createPasswordResetToken: async (data: Record<string, unknown>): Promise<any> =>
    PasswordResetTokenModel.create(data),

  findPasswordResetToken: async (tokenHash: string): Promise<any> =>
    PasswordResetTokenModel.findOne({
      tokenHash,
    }).populate({
      path: 'userId',
      select: '+passwordHash email fullName role status createdAt',
    } as any) as any,

  consumePasswordResetToken: async (id: string): Promise<any> =>
    PasswordResetTokenModel.findByIdAndUpdate(id, {
      usedAt: new Date(),
    }) as any,

  consumeOutstandingPasswordResetTokens: async (userId: string): Promise<any> =>
    PasswordResetTokenModel.updateMany(
      {
        userId,
        usedAt: null,
      },
      {
        usedAt: new Date(),
      }
    ) as any,

  updateUserPassword: async (userId: string, passwordHash: string): Promise<any> =>
    UserModel.findByIdAndUpdate(
      userId,
      {
        passwordHash,
      },
      {
        new: true,
      }
    ) as any,

  findRefreshToken: async (tokenHash: string): Promise<any> =>
    RefreshTokenModel.findOne({
      tokenHash,
    }).populate('userId' as any) as any,

  revokeRefreshToken: async (id: string): Promise<any> =>
    RefreshTokenModel.findByIdAndUpdate(id, {
      revokedAt: new Date(),
    }) as any,

  revokeAllForUser: async (userId: string): Promise<any> =>
    RefreshTokenModel.updateMany(
      {
        userId,
        revokedAt: null,
      },
      {
        revokedAt: new Date(),
      }
    ) as any,
};
