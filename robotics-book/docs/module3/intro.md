---
sidebar_position: 1
title: Module 3 - Introduction
---

# Module 3: The AI-Robot Brain (NVIDIA Isaac)

## Why NVIDIA Isaac?

After building the nervous system (ROS 2), robots need a brain for perception and decision-making. **NVIDIA Isaac** provides:

1. **Isaac Sim**: High-fidelity physics simulation for training
2. **Isaac ROS**: Hardware-accelerated perception (VSLAM, object detection)
3. **Nav2**: Path planning for navigation
4. **Reinforcement Learning**: Train policies in simulation

## What You'll Learn

- 🎮 Photorealistic simulation with Isaac Sim
- 👁️ AI-powered perception with Isaac ROS
- 🗺️ Path planning for bipedal humanoids
- 🤖 Sim-to-real transfer for deploying models

## The AI Pipeline

```
Real World / Simulation
    ↓
┌─────────────────┐
│ Sensors         │ (Cameras, LiDAR, IMUs)
└────────┬────────┘
         ↓
┌─────────────────────────────┐
│ Perception (Isaac ROS)      │ (VSLAM, Object Detection)
└────────┬────────────────────┘
         ↓
┌─────────────────────────────┐
│ Planning (Nav2)             │ (Path planning, obstacle avoidance)
└────────┬────────────────────┘
         ↓
┌─────────────────────────────┐
│ Control (ROS 2)             │ (Execute movement commands)
└─────────────────────────────┘
```

## Hardware for Module 3

- **GPU**: NVIDIA RTX 4070 Ti (minimum)
- **RAM**: 32GB or more
- **Storage**: 50GB SSD for Isaac Sim
- **OS**: Ubuntu 22.04 LTS

## Module Structure

1. **Isaac Sim**: Setting up the simulator
2. **Isaac ROS**: Hardware-accelerated perception
3. **Nav2**: Path planning for humanoids
4. **Perception Pipeline**: Real-time object detection and SLAM
5. **Reinforcement Learning**: Training robot policies

---

Ready to add AI to your robot? Let's start with [Isaac Sim Setup](./isaac-sim.md)!
