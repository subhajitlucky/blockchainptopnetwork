import type { Node, Packet, NetworkState, PacketType } from './types';

export interface NetworkLog {
  id: string;
  timestamp: number;
  message: string;
  type: 'info' | 'success' | 'warning';
}

export class NetworkManager {
  private state: NetworkState;
  private logs: NetworkLog[] = [];
  private onStateChange: (state: NetworkState, logs: NetworkLog[]) => void;

  constructor(initialState: NetworkState, onStateChange: (state: NetworkState, logs: NetworkLog[]) => void) {
    this.state = JSON.parse(JSON.stringify(initialState)); // Deep clone to avoid mutating original
    this.onStateChange = onStateChange;
    this.addLog('Network initialized', 'info');
  }

  private addLog(message: string, type: 'info' | 'success' | 'warning' = 'info') {
    const log: NetworkLog = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      message,
      type
    };
    this.logs = [log, ...this.logs].slice(0, 50);
    this.notify();
  }

  public addNode(node: Node) {
    // Immutable update
    this.state = {
      ...this.state,
      nodes: [...this.state.nodes, { ...node }]
    };
    this.addLog(`Added node ${node.id}`, 'info');
  }

  public removeNode(id: string) {
    this.state = {
      ...this.state,
      nodes: this.state.nodes.filter(n => n.id !== id).map(n => ({
        ...n,
        peers: n.peers.filter(p => p !== id)
      })),
      connections: this.state.connections.filter(c => c.from !== id && c.to !== id),
      packets: this.state.packets.filter(p => p.from !== id && p.to !== id)
    };
    this.addLog(`Removed node ${id}`, 'warning');
  }

  public connectNodes(id1: string, id2: string) {
    const node1 = this.state.nodes.find(n => n.id === id1);
    const node2 = this.state.nodes.find(n => n.id === id2);

    if (node1 && node2 && !node1.peers.includes(id2)) {
      // Immutable updates for nodes
      this.state = {
        ...this.state,
        nodes: this.state.nodes.map(n => {
          if (n.id === id1) return { ...n, peers: [...n.peers, id2] };
          if (n.id === id2) return { ...n, peers: [...n.peers, id1] };
          return n;
        }),
        connections: [
          ...this.state.connections,
          { id: `${id1}-${id2}`, from: id1, to: id2, latency: Math.random() * 1000 + 800 }
        ]
      };
      this.addLog(`Connected ${id1} and ${id2}`, 'success');
    }
  }

  public disconnectNodes(id1: string, id2: string) {
    this.state = {
      ...this.state,
      nodes: this.state.nodes.map(n => {
        if (n.id === id1) return { ...n, peers: n.peers.filter(p => p !== id2) };
        if (n.id === id2) return { ...n, peers: n.peers.filter(p => p !== id1) };
        return n;
      }),
      connections: this.state.connections.filter(c => 
        !((c.from === id1 && c.to === id2) || (c.from === id2 && c.to === id1))
      )
    };
    this.addLog(`Disconnected ${id1} and ${id2}`, 'warning');
  }

  public broadcast(fromId: string, type: PacketType, payloadId: string) {
    const node = this.state.nodes.find(n => n.id === fromId);
    if (!node) return;

    this.addLog(`${fromId} initiating broadcast of ${type} ${payloadId}`, 'info');
    
    node.peers.forEach(peerId => {
      this.sendPacket(fromId, peerId, type, payloadId);
    });
  }

  private sendPacket(from: string, to: string, type: PacketType, payloadId: string) {
    const connection = this.state.connections.find(
      c => (c.from === from && c.to === to) || (c.from === to && c.to === from)
    );
    
    const duration = connection ? connection.latency : 1200;
    
    const packet: Packet = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      payloadId,
      from,
      to,
      startTime: Date.now(),
      duration,
      progress: 0
    };

    this.state = {
      ...this.state,
      packets: [...this.state.packets, packet]
    };
    this.notify();

    setTimeout(() => {
      this.deliverPacket(packet.id);
    }, duration);
  }

  private deliverPacket(packetId: string) {
    const packet = this.state.packets.find(p => p.id === packetId);
    if (!packet) return;

    // Remove packet from state immutably
    this.state = {
      ...this.state,
      packets: this.state.packets.filter(p => p.id !== packetId)
    };

    const targetNode = this.state.nodes.find(n => n.id === packet.to);
    if (targetNode) {
      const alreadyHas = packet.type === 'transaction' 
        ? targetNode.mempool.includes(packet.payloadId)
        : targetNode.chain.includes(packet.payloadId);

      if (!alreadyHas) {
        // Update node data immutably
        this.state = {
          ...this.state,
          nodes: this.state.nodes.map(n => {
            if (n.id === packet.to) {
              return {
                ...n,
                mempool: packet.type === 'transaction' ? [...n.mempool, packet.payloadId] : n.mempool,
                chain: packet.type === 'block' ? [...n.chain, packet.payloadId] : n.chain
              };
            }
            return n;
          })
        };

        this.addLog(`${targetNode.id} received new ${packet.type}`, 'success');

        targetNode.peers.forEach(peerId => {
          if (peerId !== packet.from) {
            this.sendPacket(targetNode.id, peerId, packet.type, packet.payloadId);
          }
        });
      }
    }
    this.notify();
  }

  private notify() {
    // Return a shallow copy of the state
    this.onStateChange({ ...this.state }, [...this.logs]);
  }

  public updatePackets() {
    const now = Date.now();
    let changed = false;
    
    const nextPackets = this.state.packets.map(p => {
      const newProgress = Math.min(1, (now - p.startTime) / p.duration);
      if (Math.abs(p.progress - newProgress) > 0.01) {
        changed = true;
        return { ...p, progress: newProgress };
      }
      return p;
    });

    if (changed) {
      this.state = { ...this.state, packets: nextPackets };
      this.notify();
    }
  }

  public getState() {
    return this.state;
  }
}