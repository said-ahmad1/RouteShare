import { RefreshTokenModel } from '../../models/refreshToken.model';
import { UserModel } from '../../models/user.model';

export const authRepository = {
  findUserByEmail: async (email: string): Promise<any> =>
    UserModel.findOne({
      email: email.trim().toLowerCase(),
    }).select('+passwordHash') as any,

  findUserById: async (id: string): Promise<any> => UserModel.findById(id).select('+passwordHash') as any,

  createUser: async (data: Record<string, unknown>): Promise<any> => UserModel.create(data),

  createRefreshToken: async (data: Record<string, unknown>): Promise<any> => RefreshTokenModel.create(data),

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
