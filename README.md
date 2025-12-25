# Blockchain P2P Networking Visualizer

A visual-first interactive educational tool designed to demystify how decentralized networks propagate information.

## Core Features

- **Interactive Playground**: Design custom network topologies, add nodes, and manually trigger gossip broadcasts.
- **Visualized Gossip Protocol**: Watch transactions (amber) and blocks (emerald) ripple through the network.
- **Educational Path**: Step-by-step guides explaining nodes, peers, gossip fan-out, and duplicate suppression.
- **Real-time Simulation**: Observe how latency and connectivity affect network convergence.

## What is Simulated?

This application uses a discrete event simulation model:
- **Gossip Protocol**: Nodes forward new messages to all connected peers.
- **Duplicate Suppression**: Nodes track seen message IDs to prevent infinite loops and bandwidth waste.
- **Latency**: Simulated message travel time based on "connection distance".
- **Network Resilience**: Demonstrates how information still reaches nodes even with imperfect connectivity.

## Networking Limitations Disclaimer

This is a **simulation-only** tool. 
- It does not use real WebSockets or P2P networking (like libp2p).
- It runs entirely in the browser's memory.
- It is intended for educational conceptualization, not for production network analysis.

## Tech Stack

- **React** + **TypeScript**
- **Vite** (Bundler)
- **Tailwind CSS** (Styling)
- **Framer Motion** (UI Animations)
- **D3-force** (Network Graph Physics)
- **Lucide React** (Iconography)

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Run development server: `npm run dev`
4. Build for production: `npm run build`