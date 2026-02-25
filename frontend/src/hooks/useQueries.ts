import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { ObjectType, Position, Rotation, Scale, Color, Scene, SceneObject } from '../backend';

export const SCENE_QUERY_KEY = ['scene'];

export function useGetAllObjects() {
  const { actor, isFetching } = useActor();
  return useQuery<SceneObject[]>({
    queryKey: SCENE_QUERY_KEY,
    queryFn: async () => {
      if (!actor) return [];
      const scene = await actor.loadScene();
      return scene.objects;
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddObject() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      objectType, position, rotation, scale, color, name
    }: {
      objectType: ObjectType;
      position: Position;
      rotation: Rotation;
      scale: Scale;
      color: Color;
      name: string;
    }) => {
      if (!actor) throw new Error('Actor not ready');
      return actor.addObject(objectType, position, rotation, scale, color, name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SCENE_QUERY_KEY });
    },
  });
}

export function useUpdateObject() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id, position, rotation, scale, color, name
    }: {
      id: bigint;
      position: Position;
      rotation: Rotation;
      scale: Scale;
      color: Color;
      name: string;
    }) => {
      if (!actor) throw new Error('Actor not ready');
      return actor.updateObject(id, position, rotation, scale, color, name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SCENE_QUERY_KEY });
    },
  });
}

export function useRemoveObject() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not ready');
      return actor.removeObject(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SCENE_QUERY_KEY });
    },
  });
}

export function useSaveScene() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (scene: Scene) => {
      if (!actor) throw new Error('Actor not ready');
      return actor.saveScene(scene);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SCENE_QUERY_KEY });
    },
  });
}

export function useLoadScene() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not ready');
      return actor.loadScene();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SCENE_QUERY_KEY });
    },
  });
}
