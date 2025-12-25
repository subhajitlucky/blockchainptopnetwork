export type NodeType = 'full' | 'light' | 'miner';
export type PacketType = 'transaction' | 'block';

export interface Node {
  id: string;
  type: NodeType;
  x?: number;
  y?: number;
  peers: string[]; // IDs of connected nodes
  mempool: string[]; // IDs of known transactions
  chain: string[]; // IDs of known blocks
  latency: number; // Base latency for this node in ms
  isMalicious?: boolean;
}

export interface Connection {
  id: string;
  from: string;
  to: string;
  latency: number;
}

export interface Packet {
  id: string;
  type: PacketType;
  payloadId: string;
  from: string;
  to: string;
  startTime: number;
  duration: number;
  progress: number; // 0 to 1
}

export interface NetworkState {
  nodes: Node[];
  connections: Connection[];
  packets: Packet[];
}