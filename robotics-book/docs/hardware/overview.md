---
sidebar_position: 1
title: Hardware Overview
---

# Hardware Requirements Overview

## The Reality: Physical AI is Demanding

Physical AI sits at the intersection of three computationally intensive domains:

1. **Physics Simulation** (Isaac Sim/Gazebo)
2. **Computer Vision** (SLAM, object detection)
3. **Generative AI** (LLMs, reinforcement learning)

Running all three simultaneously requires serious hardware.

## Two Paths Forward

### Path 1: High-CapEx (Local Hardware)
Buy powerful machines once, use forever

### Path 2: High-OpEx (Cloud)
Rent powerful machines as needed, pay per usage

## Hardware Tiers

### Tier 1: Workstation (For Simulation & Training)
- GPU: NVIDIA RTX 4080/4090
- CPU: Intel i9 or AMD Ryzen 9
- RAM: 64GB+
- Cost: $3,500-$8,000
- Use: Isaac Sim, training models

### Tier 2: Edge Kit (For Real-Time Inference)
- GPU: NVIDIA Jetson Orin Nano/NX
- Camera: Intel RealSense
- Microphone: USB array
- Cost: $700-$1,500
- Use: Deployment to robot

### Tier 3: Robot Hardware
- Unitree Go2 (quadruped): $3,000-$5,000
- Unitree G1 (humanoid): $16,000+
- Cost: $3,000-$100,000+
- Use: Physical deployment

---

See individual sections for detailed specs:
- [Workstation Setup](./workstation.md)
- [Edge Kit](./edge-kit.md)
- [Robot Options](./robot-options.md)
