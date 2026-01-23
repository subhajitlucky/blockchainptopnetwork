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
    title: "The P2P Paradigm",
    shortDescription: "Resilience through decentralization.",
    interactiveLabel: "Simulate Data Flow",
    content: "In traditional Client-Server architectures, a central authority controls all state. This creates a single point of failure and censorship. Peer-to-Peer (P2P) networks fundamentally shift this power dynamic. Every participant ('node') acts as both a client and a server, maintaining a full replica of the ledger. This architecture guarantees **Resilience** (network survives node failures), **Censorship Resistance** (no central target), and **Verifiability** (don't trust, verify).",
    analogy: "Centralized: A library with one librarian; if they leave, no one can borrow books. Decentralized: A book club where everyone has a copy of every book; if one member leaves, the library remains intact.",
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
    shortDescription: "The identity and topology of the network.",
    interactiveLabel: "Establish Peer Uplinks",
    content: "A **Node** is any physical machine running the blockchain daemon. A **Peer** is a logical relationship between two nodes that have completed a successful cryptographic handshake. In a healthy network, each node maintains a 'Peer Table' of 8–125 neighbors. This redundancy ensures that data has multiple path-finding vectors even if 50% of the network goes offline.",
    analogy: "Nodes are computers in a room; Peers are the specific computers connected by ethernet cables. You can see everyone (the network), but you only talk to those you are plugged into.",
    initialState: {
      nodes: [
        { id: 'Local-Host', type: 'full', x: 300, y: 250, peers: [], mempool: [], chain: [], latency: 100 },
        { id: 'Remote-01', type: 'full', x: 100, y: 100, peers: [], mempool: [], chain: [], latency: 100 },
        { id: 'Remote-02', type: 'full', x: 500, y: 100, peers: [], mempool: [], chain: [], latency: 100 },
        { id: 'Remote-03', type: 'full', x: 100, y: 400, peers: [], mempool: [], chain: [], latency: 100 },
        { id: 'Remote-04', type: 'full', x: 500, y: 400, peers: [], mempool: [], chain: [], latency: 100 },
      ],
      connections: [],
      packets: []
    }
  },
  {
    id: "gossip-basics",
    title: "Gossip Protocol",
    shortDescription: "Exponential information fan-out.",
    interactiveLabel: "Initiate Gossip Ripple",
    content: "Blockchains achieve global consensus through **Gossip Protocols** (Epidemic Algorithms). Instead of a central server, each node selects a small number of random peers (**Fan-out Factor 'k'**) to forward data. This creates an **Exponential Ripple** where information reaches the entire network in **O(log N)** time. Crucially, nodes never 'gossip' back to the peer they received data from, preventing infinite loops.",
    analogy: "Like a 'Viral Video' on social media. You share it with 3 friends, they share it with 3 more, and within 10 'hops', millions of people have seen it.",
    initialState: {
      nodes: [
        { id: 'Source', type: 'full', x: 100, y: 300, peers: ['Relay-A', 'Relay-B'], mempool: [], chain: [], latency: 100 },
        { id: 'Relay-A', type: 'full', x: 250, y: 150, peers: ['Source', 'Node-1', 'Node-2'], mempool: [], chain: [], latency: 100 },
        { id: 'Relay-B', type: 'full', x: 250, y: 450, peers: ['Source', 'Node-3', 'Node-4'], mempool: [], chain: [], latency: 100 },
        { id: 'Node-1', type: 'full', x: 450, y: 100, peers: ['Relay-A'], mempool: [], chain: [], latency: 100 },
        { id: 'Node-2', type: 'full', x: 450, y: 200, peers: ['Relay-A'], mempool: [], chain: [], latency: 100 },
        { id: 'Node-3', type: 'full', x: 450, y: 400, peers: ['Relay-B'], mempool: [], chain: [], latency: 100 },
        { id: 'Node-4', type: 'full', x: 450, y: 500, peers: ['Relay-B'], mempool: [], chain: [], latency: 100 },
      ],
      connections: [
        { id: 's-ra', from: 'Source', to: 'Relay-A', latency: 800 },
        { id: 's-rb', from: 'Source', to: 'Relay-B', latency: 800 },
        { id: 'ra-1', from: 'Relay-A', to: 'Node-1', latency: 800 },
        { id: 'ra-2', from: 'Relay-A', to: 'Node-2', latency: 800 },
        { id: 'rb-3', from: 'Relay-B', to: 'Node-3', latency: 800 },
        { id: 'rb-4', from: 'Relay-B', to: 'Node-4', latency: 800 },
      ],
      packets: []
    }
  },
  {
    id: "duplicate-handling",
    title: "Duplicate Suppression",
    shortDescription: "Mitigating redundant data overhead.",
    interactiveLabel: "Trigger Multi-Path Broadcast",
    content: "In a mesh topology, a node often receives the same transaction from multiple neighbors. To prevent a **Broadcast Storm**, nodes store a **Message Hash** of every recently seen packet in an **Inventory Cache**. If an incoming packet's hash is already present in the cache, the node silently drops the data, preserving critical bandwidth for unique state updates.",
    analogy: "Like a group chat where 5 friends send the same meme. You only download the image once; your phone recognizes the file ID and ignores the redundant copies.",
    initialState: {
      nodes: [
        { id: 'Origin', type: 'full', x: 100, y: 350, peers: ['Relay-1', 'Relay-2', 'Relay-3'], mempool: [], chain: [], latency: 100 },
        { id: 'Relay-1', type: 'full', x: 300, y: 150, peers: ['Origin', 'Center'], mempool: [], chain: [], latency: 100 },
        { id: 'Relay-2', type: 'full', x: 300, y: 350, peers: ['Origin', 'Center'], mempool: [], chain: [], latency: 100 },
        { id: 'Relay-3', type: 'full', x: 300, y: 550, peers: ['Origin', 'Center'], mempool: [], chain: [], latency: 100 },
        { id: 'Center', type: 'full', x: 500, y: 350, peers: ['Relay-1', 'Relay-2', 'Relay-3', 'Target'], mempool: [], chain: [], latency: 100 },
        { id: 'Target', type: 'full', x: 750, y: 350, peers: ['Center'], mempool: [], chain: [], latency: 100 },
      ],
      connections: [
        { id: 'o1', from: 'Origin', to: 'Relay-1', latency: 1000 },
        { id: 'o2', from: 'Origin', to: 'Relay-2', latency: 1500 },
        { id: 'o3', from: 'Origin', to: 'Relay-3', latency: 2000 },
        { id: 'r1c', from: 'Relay-1', to: 'Center', latency: 1000 },
        { id: 'r2c', from: 'Relay-2', to: 'Center', latency: 1000 },
        { id: 'r3c', from: 'Relay-3', to: 'Center', latency: 1000 },
        { id: 'ct', from: 'Center', to: 'Target', latency: 1000 },
      ],
      packets: []
    }
  },
  {
    id: "network-latency",
    title: "Network Latency",
    shortDescription: "The physical constraint of information speed.",
    interactiveLabel: "Stress-Test Latency Vectors",
    content: "Information is bound by the **Speed of Light** in glass (~200,000 km/s). Global P2P networks face **Propagation Delay** (the time data takes to travel physical distance) and **Transmission Delay** (the time routers take to process packets). This 'Latency' is why high-performance blockchains must optimize their **Topology** to minimize the 'diameter' of the network, ensuring consensus is reached before the next block cycle.",
    analogy: "Like a global game of telephone. Even if everyone speaks perfectly, the time it takes for the message to travel from New York to Singapore creates an unavoidable delay in the conversation.",
    initialState: {
      nodes: [
        { id: 'Tokyo', type: 'full', x: 100, y: 150, peers: ['Singapore', 'NY'], mempool: [], chain: [], latency: 100 },
        { id: 'Singapore', type: 'full', x: 100, y: 450, peers: ['Tokyo', 'London'], mempool: [], chain: [], latency: 100 },
        { id: 'London', type: 'full', x: 400, y: 150, peers: ['Singapore', 'NY'], mempool: [], chain: [], latency: 100 },
        { id: 'NY', type: 'full', x: 600, y: 350, peers: ['Tokyo', 'London'], mempool: [], chain: [], latency: 100 },
      ],
      connections: [
        { id: 't-s', from: 'Tokyo', to: 'Singapore', latency: 1500 },
        { id: 's-l', from: 'Singapore', to: 'London', latency: 2500 },
        { id: 'l-n', from: 'London', to: 'NY', latency: 1800 },
        { id: 't-n', from: 'Tokyo', to: 'NY', latency: 4500 }, // Trans-pacific
      ],
      packets: []
    }
  },
  {
    id: "network-partitions",
    title: "Network Partitions",
    shortDescription: "Consensus during partial network failure.",
    interactiveLabel: "Initiate Regional Split",
    content: "The **CAP Theorem** states that during a **Network Partition**, a system must choose between **Consistency** and **Availability**. In blockchains, regions may become isolated (e.g., BGP hijacks or undersea cable cuts), leading to **Competing Realities**. Each 'island' continues to mine blocks independently. When the partition heals, the nodes must perform a **Chain Reorganization (Reorg)**, discarding the shorter chain to restore global agreement.",
    analogy: "Like two groups of explorers on an island who lose sight of each other. They both keep mapping the terrain independently until they reunite and realize they have two different versions of the map.",
    initialState: {
      nodes: [
        { id: 'EU-Host-1', type: 'full', x: 150, y: 200, peers: ['EU-Host-2', 'Bridge-Node'], mempool: [], chain: [], latency: 100 },
        { id: 'EU-Host-2', type: 'full', x: 150, y: 500, peers: ['EU-Host-1', 'Bridge-Node'], mempool: [], chain: [], latency: 100 },
        { id: 'Bridge-Node', type: 'full', x: 500, y: 350, peers: ['EU-Host-1', 'EU-Host-2', 'US-Host-1', 'US-Host-2'], mempool: [], chain: [], latency: 100 },
        { id: 'US-Host-1', type: 'full', x: 850, y: 200, peers: ['US-Host-2', 'Bridge-Node'], mempool: [], chain: [], latency: 100 },
        { id: 'US-Host-2', type: 'full', x: 850, y: 500, peers: ['US-Host-1', 'Bridge-Node'], mempool: [], chain: [], latency: 100 },
      ],
      connections: [
        { id: 'eu-internal', from: 'EU-Host-1', to: 'EU-Host-2', latency: 1000 },
        { id: 'eu-bridge-1', from: 'EU-Host-1', to: 'Bridge-Node', latency: 1000 },
        { id: 'eu-bridge-2', from: 'EU-Host-2', to: 'Bridge-Node', latency: 1000 },
        { id: 'us-internal', from: 'US-Host-1', to: 'US-Host-2', latency: 1000 },
        { id: 'us-bridge-1', from: 'US-Host-1', to: 'Bridge-Node', latency: 1000 },
        { id: 'us-bridge-2', from: 'US-Host-2', to: 'Bridge-Node', latency: 1000 },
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
        { id: 'Bootstrap', type: 'full', x: 500, y: 150, peers: ['P1', 'P2', 'P3', 'P4', 'P5'], mempool: [], chain: [], latency: 100 },
        { id: 'New-Node', type: 'light', x: 500, y: 550, peers: [], mempool: [], chain: [], latency: 100 },
        { id: 'P1', type: 'full', x: 200, y: 300, peers: ['Bootstrap', 'P2'], mempool: [], chain: [], latency: 100 },
        { id: 'P2', type: 'full', x: 350, y: 300, peers: ['Bootstrap', 'P1'], mempool: [], chain: [], latency: 100 },
        { id: 'P3', type: 'full', x: 500, y: 300, peers: ['Bootstrap', 'P4'], mempool: [], chain: [], latency: 100 },
        { id: 'P4', type: 'full', x: 650, y: 300, peers: ['Bootstrap', 'P3'], mempool: [], chain: [], latency: 100 },
        { id: 'P5', type: 'full', x: 800, y: 300, peers: ['Bootstrap'], mempool: [], chain: [], latency: 100 },
      ],
      connections: [
        { id: 'b1', from: 'Bootstrap', to: 'P1', latency: 1200 },
        { id: 'b2', from: 'Bootstrap', to: 'P2', latency: 1200 },
        { id: 'b3', from: 'Bootstrap', to: 'P3', latency: 1200 },
        { id: 'b4', from: 'Bootstrap', to: 'P4', latency: 1200 },
        { id: 'b5', from: 'Bootstrap', to: 'P5', latency: 1200 },
        { id: 'p12', from: 'P1', to: 'P2', latency: 1000 },
        { id: 'p34', from: 'P3', to: 'P4', latency: 1000 },
      ],
      packets: []
    }
  },
  {
    id: "dos-spam-mitigation",
    title: "DoS & Spam Mitigation",
    shortDescription: "Pricing out the noise.",
    interactiveLabel: "Flood with Low-Fee Tx",
    content: "Because P2P networks are open, anyone can flood them with messages. To prevent Denial of Service (DoS), blockchains charge a fee (like Gas) for every transaction. 'Spam' that doesn't pay the fee is dropped immediately by peers.",
    analogy: "Like a toll road: traffic flows smoothly because the cost discourages people from driving aimlessly in circles.",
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