import type { NetworkState } from './simulation/types';

export interface Topic {
  id: string;
  title: string;
  shortDescription: string;
  content: string;
  analogy: string;
  initialState: NetworkState;
  interactiveLabel: string;
}

export const topics: Topic[] = [
  {
    id: "why-p2p",
    title: "Why P2P Networking?",
    shortDescription: "Centralized vs. Decentralized systems.",
    interactiveLabel: "Broadcast from Central Server",
    content: "In a centralized system, a single server handles all requests. If it fails, the system dies. In a P2P blockchain, every node is both a client and a server. This removes single points of failure.",
    analogy: "Like a potluck dinner where everyone brings a dish, instead of a restaurant with one kitchen.",
    initialState: {
      nodes: [
        { id: 'Server', type: 'full', x: 300, y: 250, peers: ['C1', 'C2', 'C3', 'C4'], mempool: [], chain: [], latency: 100 },
        { id: 'C1', type: 'light', x: 150, y: 100, peers: ['Server'], mempool: [], chain: [], latency: 100 },
        { id: 'C2', type: 'light', x: 450, y: 100, peers: ['Server'], mempool: [], chain: [], latency: 100 },
        { id: 'C3', type: 'light', x: 150, y: 400, peers: ['Server'], mempool: [], chain: [], latency: 100 },
        { id: 'C4', type: 'light', x: 450, y: 400, peers: ['Server'], mempool: [], chain: [], latency: 100 },
      ],
      connections: [
        { id: 's1', from: 'Server', to: 'C1', latency: 1500 },
        { id: 's2', from: 'Server', to: 'C2', latency: 1500 },
        { id: 's3', from: 'Server', to: 'C3', latency: 1500 },
        { id: 's4', from: 'Server', to: 'C4', latency: 1500 },
      ],
      packets: []
    }
  },
  {
    id: "nodes-peers",
    title: "Nodes & Peers",
    shortDescription: "The building blocks of the network.",
    interactiveLabel: "Connect Node A to Peers",
    content: "A node is a computer running the blockchain software. A peer is a node you are directly connected to. Typical nodes have 8-125 peers to ensure redundant paths.",
    analogy: "Nodes are people in a room; peers are the people standing close enough to talk to.",
    initialState: {
      nodes: [
        { id: 'Node-A', type: 'full', x: 300, y: 250, peers: [], mempool: [], chain: [], latency: 100 },
        { id: 'Peer-1', type: 'full', x: 100, y: 100, peers: [], mempool: [], chain: [], latency: 100 },
        { id: 'Peer-2', type: 'full', x: 500, y: 100, peers: [], mempool: [], chain: [], latency: 100 },
        { id: 'Peer-3', type: 'full', x: 100, y: 400, peers: [], mempool: [], chain: [], latency: 100 },
        { id: 'Peer-4', type: 'full', x: 500, y: 400, peers: [], mempool: [], chain: [], latency: 100 },
      ],
      connections: [],
      packets: []
    }
  },
  {
    id: "gossip-basics",
    title: "Gossip Protocol",
    shortDescription: "Efficient information fan-out.",
    interactiveLabel: "Start Gossip Ripple",
    content: "Blockchain nodes don't broadcast to everyone at once. They 'gossip': sending info to a few random peers, who then forward it to their peers. This spreads data exponentially fast.",
    analogy: "Like a rumor in high school. You tell 3 friends, they tell 3 friends, and soon everyone knows.",
    initialState: {
      nodes: [
        { id: 'A', type: 'full', x: 100, y: 250, peers: ['B', 'C'], mempool: [], chain: [], latency: 100 },
        { id: 'B', type: 'full', x: 250, y: 150, peers: ['A', 'D', 'E'], mempool: [], chain: [], latency: 100 },
        { id: 'C', type: 'full', x: 250, y: 350, peers: ['A', 'F', 'G'], mempool: [], chain: [], latency: 100 },
        { id: 'D', type: 'full', x: 400, y: 100, peers: ['B'], mempool: [], chain: [], latency: 100 },
        { id: 'E', type: 'full', x: 400, y: 200, peers: ['B'], mempool: [], chain: [], latency: 100 },
        { id: 'F', type: 'full', x: 400, y: 300, peers: ['C'], mempool: [], chain: [], latency: 100 },
        { id: 'G', type: 'full', x: 400, y: 400, peers: ['C'], mempool: [], chain: [], latency: 100 },
      ],
      connections: [
        { id: 'ab', from: 'A', to: 'B', latency: 1200 }, { id: 'ac', from: 'A', to: 'C', latency: 1200 },
        { id: 'bd', from: 'B', to: 'D', latency: 1200 }, { id: 'be', from: 'B', to: 'E', latency: 1200 },
        { id: 'cf', from: 'C', to: 'F', latency: 1200 }, { id: 'cg', from: 'C', to: 'G', latency: 1200 },
      ],
      packets: []
    }
  },
  {
    id: "duplicate-handling",
    title: "Duplicate Suppression",
    shortDescription: "Preventing network spam.",
    interactiveLabel: "Send Message via Two Paths",
    content: "In a mesh, you might receive the same message multiple times from different peers. Nodes keep a 'seen' cache and discard duplicates to save bandwidth.",
    analogy: "If two people tell you the same joke, you don't repeat it twice. You just say 'I've heard that one!'",
    initialState: {
      nodes: [
        { id: 'Origin', type: 'full', x: 100, y: 250, peers: ['Path1', 'Path2'], mempool: [], chain: [], latency: 100 },
        { id: 'Path1', type: 'full', x: 300, y: 150, peers: ['Origin', 'Target'], mempool: [], chain: [], latency: 100 },
        { id: 'Path2', type: 'full', x: 300, y: 350, peers: ['Origin', 'Target'], mempool: [], chain: [], latency: 100 },
        { id: 'Target', type: 'full', x: 500, y: 250, peers: ['Path1', 'Path2'], mempool: [], chain: [], latency: 100 },
      ],
      connections: [
        { id: 'o1', from: 'Origin', to: 'Path1', latency: 1500 }, { id: 'o2', from: 'Origin', to: 'Path2', latency: 1500 },
        { id: 't1', from: 'Path1', to: 'Target', latency: 1500 }, { id: 't2', from: 'Path2', to: 'Target', latency: 1500 },
      ],
      packets: []
    }
  },
  {
    id: "latency-partitions",
    title: "Latency & Partitions",
    shortDescription: "The reality of the internet.",
    interactiveLabel: "Test Split Network",
    content: "The internet is messy. Messages take time (latency) and regions can get disconnected (partitions). Blockchains use long block times to give data enough time to cross these gaps.",
    analogy: "Imagine a global game of telephone where some people talk slower than others.",
    initialState: {
      nodes: [
        { id: 'West-1', type: 'full', x: 100, y: 150, peers: ['West-2', 'Bridge'], mempool: [], chain: [], latency: 100 },
        { id: 'West-2', type: 'full', x: 100, y: 350, peers: ['West-1'], mempool: [], chain: [], latency: 100 },
        { id: 'Bridge', type: 'full', x: 300, y: 250, peers: ['West-1', 'East-1'], mempool: [], chain: [], latency: 800 },
        { id: 'East-1', type: 'full', x: 500, y: 150, peers: ['East-2', 'Bridge'], mempool: [], chain: [], latency: 100 },
        { id: 'East-2', type: 'full', x: 500, y: 350, peers: ['East-1'], mempool: [], chain: [], latency: 100 },
      ],
      connections: [
        { id: 'w12', from: 'West-1', to: 'West-2', latency: 1000 },
        { id: 'bridge-w', from: 'West-1', to: 'Bridge', latency: 2000 },
        { id: 'bridge-e', from: 'East-1', to: 'Bridge', latency: 2000 },
        { id: 'e12', from: 'East-1', to: 'East-2', latency: 1000 },
      ],
      packets: []
    }
  },
  {
    id: "peer-discovery",
    title: "Peer Discovery",
    shortDescription: "How nodes find each other.",
    interactiveLabel: "Query Bootstrap Node",
    content: "When a node starts, it doesn't know anyone. It connects to 'Bootstrap Nodes' (hardcoded addresses) to get a list of active peers. From there, it can discover the rest of the network.",
    analogy: "Like arriving in a new city and asking the information desk at the airport for a map of local meetups.",
    initialState: {
      nodes: [
        { id: 'Bootstrap', type: 'full', x: 300, y: 100, peers: ['P1', 'P2', 'P3'], mempool: [], chain: [], latency: 100 },
        { id: 'New-Node', type: 'light', x: 300, y: 400, peers: [], mempool: [], chain: [], latency: 100 },
        { id: 'P1', type: 'full', x: 100, y: 250, peers: ['Bootstrap'], mempool: [], chain: [], latency: 100 },
        { id: 'P2', type: 'full', x: 300, y: 250, peers: ['Bootstrap'], mempool: [], chain: [], latency: 100 },
        { id: 'P3', type: 'full', x: 500, y: 250, peers: ['Bootstrap'], mempool: [], chain: [], latency: 100 },
      ],
      connections: [
        { id: 'b1', from: 'Bootstrap', to: 'P1', latency: 1000 },
        { id: 'b2', from: 'Bootstrap', to: 'P2', latency: 1000 },
        { id: 'b3', from: 'Bootstrap', to: 'P3', latency: 1000 },
      ],
      packets: []
    }
  },
  {
    id: "sybil-attack",
    title: "Sybil Attacks",
    shortDescription: "The danger of fake identities.",
    interactiveLabel: "Flood with Fake Nodes",
    content: "In a Sybil attack, one person creates many fake nodes to gain a majority in the network. Blockchains defend against this by making identities expensive (Proof of Work) or requiring reputation.",
    analogy: "Like someone wearing 50 different hats and pretend to be 50 different people at a town hall meeting to win a vote.",
    initialState: {
      nodes: [
        { id: 'Honest-1', type: 'full', x: 100, y: 250, peers: ['Honest-2'], mempool: [], chain: [], latency: 100 },
        { id: 'Honest-2', type: 'full', x: 250, y: 250, peers: ['Honest-1'], mempool: [], chain: [], latency: 100 },
        { id: 'Attacker', type: 'miner', x: 500, y: 250, peers: ['Honest-2'], mempool: [], chain: [], latency: 100, isMalicious: true },
      ],
      connections: [
        { id: 'h12', from: 'Honest-1', to: 'Honest-2', latency: 1000 },
        { id: 'ah2', from: 'Attacker', to: 'Honest-2', latency: 1000 },
      ],
      packets: []
    }
  },
  {
    id: "overlay-networks",
    title: "Overlay Networks",
    shortDescription: "Networks on top of networks.",
    interactiveLabel: "Show Logical Links",
    content: "A P2P network is an 'overlay'. It creates a logical structure of connections (peers) that sits on top of the physical internet (IP addresses). This allows the blockchain to have its own topology regardless of geography.",
    analogy: "Like a group of friends using a specific secret code to talk over a public radio frequency. The radio is the physical network; the secret code group is the overlay.",
    initialState: {
      nodes: [
        { id: 'A', type: 'full', x: 100, y: 100, peers: ['B', 'D'], mempool: [], chain: [], latency: 100 },
        { id: 'B', type: 'full', x: 500, y: 100, peers: ['A', 'C'], mempool: [], chain: [], latency: 100 },
        { id: 'C', type: 'full', x: 500, y: 400, peers: ['B', 'D'], mempool: [], chain: [], latency: 100 },
        { id: 'D', type: 'full', x: 100, y: 400, peers: ['A', 'C'], mempool: [], chain: [], latency: 100 },
      ],
      connections: [
        { id: 'ab', from: 'A', to: 'B', latency: 2000 },
        { id: 'bc', from: 'B', to: 'C', latency: 2000 },
        { id: 'cd', from: 'C', to: 'D', latency: 2000 },
        { id: 'da', from: 'D', to: 'A', latency: 2000 },
      ],
      packets: []
    }
  },
  {
    id: "transaction-propagation",
    title: "Transaction Propagation",
    shortDescription: "Filling the mempools.",
    interactiveLabel: "Send New Transaction",
    content: "When you send crypto, your transaction is gossiped to all nodes. Each node validates it and adds it to its 'mempool' (a waiting room). This ensures every miner eventually sees your transaction.",
    analogy: "Like a waiter taking your order and telling all the chefs in the kitchen. They all write it down on their own lists of 'things to cook'.",
    initialState: {
      nodes: [
        { id: 'User', type: 'light', x: 100, y: 250, peers: ['N1', 'N2'], mempool: [], chain: [], latency: 100 },
        { id: 'N1', type: 'full', x: 300, y: 150, peers: ['User', 'N3'], mempool: [], chain: [], latency: 100 },
        { id: 'N2', type: 'full', x: 300, y: 350, peers: ['User', 'N4'], mempool: [], chain: [], latency: 100 },
        { id: 'N3', type: 'full', x: 500, y: 150, peers: ['N1', 'N4'], mempool: [], chain: [], latency: 100 },
        { id: 'N4', type: 'full', x: 500, y: 350, peers: ['N2', 'N3'], mempool: [], chain: [], latency: 100 },
      ],
      connections: [
        { id: 'u1', from: 'User', to: 'N1', latency: 800 }, { id: 'u2', from: 'User', to: 'N2', latency: 800 },
        { id: '13', from: 'N1', to: 'N3', latency: 1200 }, { id: '24', from: 'N2', to: 'N4', latency: 1200 },
        { id: '34', from: 'N3', to: 'N4', latency: 1200 },
      ],
      packets: []
    }
  },
  {
    id: "block-propagation",
    title: "Block Propagation",
    shortDescription: "Updating the global state.",
    interactiveLabel: "Broadcast New Block",
    content: "When a miner finds a block, they broadcast it immediately. Since blocks are larger and more critical than transactions, their propagation speed determines how often the network 'forks' or stays in sync.",
    analogy: "Like the principal announcing a new school rule over the loudspeaker. Everyone stops what they're doing and updates their notebooks at the same time.",
    initialState: {
      nodes: [
        { id: 'Miner', type: 'miner', x: 100, y: 250, peers: ['N1', 'N2'], mempool: [], chain: [], latency: 100 },
        { id: 'N1', type: 'full', x: 300, y: 150, peers: ['Miner', 'N3'], mempool: [], chain: [], latency: 100 },
        { id: 'N2', type: 'full', x: 300, y: 350, peers: ['Miner', 'N4'], mempool: [], chain: [], latency: 100 },
        { id: 'N3', type: 'full', x: 500, y: 150, peers: ['N1', 'N4'], mempool: [], chain: [], latency: 100 },
        { id: 'N4', type: 'full', x: 500, y: 350, peers: ['N2', 'N3'], mempool: [], chain: [], latency: 100 },
      ],
      connections: [
        { id: 'm1', from: 'Miner', to: 'N1', latency: 1500 }, { id: 'm2', from: 'Miner', to: 'N2', latency: 1500 },
        { id: '13', from: 'N1', to: 'N3', latency: 2000 }, { id: '24', from: 'N2', to: 'N4', latency: 2000 },
        { id: '34', from: 'N3', to: 'N4', latency: 2000 },
      ],
      packets: []
    }
  },
  {
    id: "resilience-fault-tolerance",
    title: "Resilience & Fault Tolerance",
    shortDescription: "Surviving the chaos.",
    interactiveLabel: "Disable Central Hub",
    content: "A P2P network is resilient because it has no single point of failure. If one node (or even many) goes offline, the remaining nodes automatically find other paths to stay connected.",
    analogy: "Like a mesh net. If you cut one string, the rest of the net still holds its shape and stays together.",
    initialState: {
      nodes: [
        { id: 'Hub', type: 'full', x: 300, y: 250, peers: ['N1', 'N2', 'N3', 'N4'], mempool: [], chain: [], latency: 100 },
        { id: 'N1', type: 'full', x: 150, y: 150, peers: ['Hub', 'N2'], mempool: [], chain: [], latency: 100 },
        { id: 'N2', type: 'full', x: 450, y: 150, peers: ['Hub', 'N1'], mempool: [], chain: [], latency: 100 },
        { id: 'N3', type: 'full', x: 150, y: 350, peers: ['Hub', 'N4'], mempool: [], chain: [], latency: 100 },
        { id: 'N4', type: 'full', x: 450, y: 350, peers: ['Hub', 'N3'], mempool: [], chain: [], latency: 100 },
      ],
      connections: [
        { id: 'h1', from: 'Hub', to: 'N1', latency: 1000 }, { id: 'h2', from: 'Hub', to: 'N2', latency: 1000 },
        { id: 'h3', from: 'Hub', to: 'N3', latency: 1000 }, { id: 'h4', from: 'Hub', to: 'N4', latency: 1000 },
        { id: '12', from: 'N1', to: 'N2', latency: 1500 }, { id: '34', from: 'N3', to: 'N4', latency: 1500 },
      ],
      packets: []
    }
  }
];