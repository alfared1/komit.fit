import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Challenge, ChallengeId, Participant, UserProfile } from '../backend';

export function useGetAllChallenges() {
  const { actor, isFetching } = useActor();

  return useQuery<Challenge[]>({
    queryKey: ['challenges'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllChallenges();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetChallenge(challengeId: ChallengeId) {
  const { actor, isFetching } = useActor();

  return useQuery<Challenge | null>({
    queryKey: ['challenge', challengeId.toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getChallenge(challengeId);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetUserChallenges() {
  const { actor, isFetching } = useActor();

  return useQuery<Challenge[]>({
    queryKey: ['userChallenges'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserChallenges();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetParticipant() {
  const { actor, isFetching } = useActor();

  return useQuery<Participant | null>({
    queryKey: ['participant'],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getParticipant();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useCreateChallenge() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      title,
      description,
      rules,
      stakeAmount,
      durationDays,
    }: {
      title: string;
      description: string;
      rules: string;
      stakeAmount: bigint;
      durationDays: bigint;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.createChallenge(title, description, rules, stakeAmount, durationDays);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['challenges'] });
    },
  });
}

export function useJoinChallenge() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (challengeId: ChallengeId) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.joinChallenge(challengeId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['challenges'] });
      queryClient.invalidateQueries({ queryKey: ['userChallenges'] });
      queryClient.invalidateQueries({ queryKey: ['participant'] });
    },
  });
}

export function useCheckIn() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (challengeId: ChallengeId) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.checkIn(challengeId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['participant'] });
      queryClient.invalidateQueries({ queryKey: ['userChallenges'] });
    },
  });
}
