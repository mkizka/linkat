import type { Did } from "@atproto/did";

export type IdentityDto = { handle: string | null; pds: URL };

export type AccountStateDto = { active: boolean; status: string | null };

export type ProfileDto = {
  avatarCid: string | null;
  description: string | null;
  displayName: string | null;
};

export type OwnerDto = ProfileDto &
  AccountStateDto & {
    did: Did;
    handle: string | null;
    handleCheckedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
  };
