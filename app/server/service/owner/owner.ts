import type { Did } from "@atproto/did";

import type { IIdentityResolver } from "~/server/infrastructure/owner/identityResolver";
import type {
  AccountStateDto,
  IdentityDto,
  OwnerDto,
  ProfileDto,
} from "~/server/infrastructure/owner/ownerDto";
import type { IOwnerRepository } from "~/server/infrastructure/owner/ownerRepository";
import type { IProfileFetcher } from "~/server/infrastructure/owner/profileFetcher";

import type { IOwnerViewService, OwnerView } from "./ownerView";

export type EditorView = OwnerView & { synced: boolean };

export interface IOwnerService {
  findEditorView: (did: Did) => Promise<EditorView>;
  syncOwner: (did: Did, identity: IdentityDto | null) => Promise<OwnerDto>;
  syncOwnerIfStale: (did: Did) => Promise<void>;
  updateProfile: (
    did: Did,
    profile: ProfileDto | null,
  ) => Promise<OwnerDto | null>;
  refreshHandle: (did: Did) => Promise<OwnerDto | null>;
  updateAccountState: (did: Did, state: AccountStateDto) => Promise<void>;
}

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

const isHandleFresh = (owner: OwnerDto) => {
  if (!owner.handleCheckedAt) {
    return false;
  }
  const elapsed = Date.now() - owner.handleCheckedAt.getTime();
  return elapsed < (owner.handle === null ? HOUR_MS : DAY_MS);
};

export const ownerServiceFactory = ({
  ownerRepository,
  profileFetcher,
  identityResolver,
  ownerViewService,
}: {
  ownerRepository: IOwnerRepository;
  profileFetcher: IProfileFetcher;
  identityResolver: IIdentityResolver;
  ownerViewService: IOwnerViewService;
}): IOwnerService => {
  const syncOwner: IOwnerService["syncOwner"] = async (did, identity) => {
    if (!identity) {
      return await ownerRepository.upsert(did, { handle: null });
    }
    const profile = await profileFetcher.fetchProfile(did, identity.pds);
    if (profile instanceof Error) {
      return await ownerRepository.upsert(did, { handle: identity.handle });
    }
    return await ownerRepository.upsert(did, {
      handle: identity.handle,
      profile,
    });
  };

  return {
    async findEditorView(did) {
      const owner = await ownerRepository.findByDid(did);
      return { ...ownerViewService.toOwnerView(did, owner), synced: !!owner };
    },
    syncOwner,
    async syncOwnerIfStale(did) {
      const owner = await ownerRepository.findByDid(did);
      if (owner && isHandleFresh(owner)) {
        return;
      }
      await syncOwner(did, await identityResolver.resolve(did));
    },
    async updateProfile(did, profile) {
      const owner = await ownerRepository.findByDid(did);
      if (!owner) {
        return null;
      }
      if (isHandleFresh(owner)) {
        return await ownerRepository.updateProfile(did, { profile });
      }
      const identity = await identityResolver.resolve(did);
      return await ownerRepository.updateProfile(did, {
        handle: identity?.handle ?? null,
        profile,
      });
    },
    async refreshHandle(did) {
      if (!(await ownerRepository.findByDid(did))) {
        return null;
      }
      const identity = await identityResolver.resolve(did, { fresh: true });
      return await ownerRepository.updateHandle(did, identity?.handle ?? null);
    },
    async updateAccountState(did, state) {
      await ownerRepository.updateAccountState(did, state);
    },
  };
};
