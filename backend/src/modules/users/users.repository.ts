import { AppError } from '../../utils/errors';
import { UserModel } from '../../models/user.model';
import { toPublicUser } from '../../utils/users';

export const usersRepository = {
  findById: async (id: string): Promise<any> => {
    const user = await UserModel.findById(id);
    return toPublicUser(user as any);
  },

  findPublicById: async (id: string): Promise<any> => {
    const user = await UserModel.findById(id).select('email fullName photoUri role status createdAt');
    return toPublicUser(user as any);
  },

  updateProfile: async (
    id: string,
    data: { fullName?: string; email?: string; photoUri?: string | null }
  ) => {
    const updates: Record<string, unknown> = {};

    if (data.fullName !== undefined) {
      updates.fullName = data.fullName;
    }

    if (data.email !== undefined) {
      const existing = await UserModel.findOne({
        email: data.email.trim().toLowerCase(),
        _id: {
          $ne: id,
        },
      });

      if (existing) {
        throw new AppError(409, 'That email is already in use.', 'EMAIL_IN_USE');
      }

      updates.email = data.email.trim().toLowerCase();
    }

    if (data.photoUri !== undefined) {
      updates.photoUri = data.photoUri;
    }

    const user = await UserModel.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    return toPublicUser(user as any);
  },

  findAuthUserById: async (id: string): Promise<any> => UserModel.findById(id).select('+passwordHash') as any,

  findPushTokensByUserId: async (id: string): Promise<string[]> => {
    const user = await UserModel.findById(id).select('+pushTokens');
    return ((user as any)?.pushTokens ?? []).map((entry: { token: string }) => entry.token).filter(Boolean);
  },

  registerPushToken: async (
    id: string,
    data: { token: string; platform?: string; deviceId?: string }
  ): Promise<any> => {
    await UserModel.updateOne(
      {
        _id: id,
      },
      {
        $pull: {
          pushTokens: {
            token: data.token,
          },
        },
      }
    );

    return UserModel.updateOne(
      {
        _id: id,
      },
      {
        $push: {
          pushTokens: {
            token: data.token,
            platform: data.platform ?? 'unknown',
            deviceId: data.deviceId,
            updatedAt: new Date(),
          },
        },
      }
    );
  },

  unregisterPushToken: async (id: string, token: string): Promise<any> =>
    UserModel.updateOne(
      {
        _id: id,
      },
      {
        $pull: {
          pushTokens: {
            token,
          },
        },
      }
    ),
};
