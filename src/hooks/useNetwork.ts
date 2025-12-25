import { useState, useCallback, useRef, useEffect } from 'react';
import { NetworkManager } from '../lib/simulation/NetworkManager';
import type { NetworkLog } from '../lib/simulation/NetworkManager';
import type { NetworkState, Node, PacketType } from '../lib/simulation/types';

export const useNetwork = (initialState: NetworkState) => {
  const [state, setState] = useState<NetworkState>(initialState);
  const [logs, setLogs] = useState<NetworkLog[]>([]);
  const managerRef = useRef<NetworkManager | null>(null);

  if (managerRef.current == null) {
    managerRef.current = new NetworkManager(initialState, (s: NetworkState, l: NetworkLog[]) => {
      setState(s);
      setLogs(l);
    });
  }

  const addNode = useCallback((node: Node) => {
    managerRef.current?.addNode(node);
  }, []);

  const connectNodes = useCallback((id1: string, id2: string) => {
    managerRef.current?.connectNodes(id1, id2);
  }, []);

  const broadcast = useCallback((fromId: string, type: PacketType, payloadId: string) => {
    managerRef.current?.broadcast(fromId, type, payloadId);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      managerRef.current?.updatePackets();
    }, 16);
    return () => clearInterval(interval);
  }, []);

  const reset = useCallback((newState: NetworkState) => {
    managerRef.current = new NetworkManager(newState, (s: NetworkState, l: NetworkLog[]) => {
      setState(s);
      setLogs(l);
    });
    setState(newState);
    setLogs([]);
  }, []);

  return {
    state,
    logs,
    addNode,
    connectNodes,
    broadcast,
    reset
  };
};
