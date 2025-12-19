---
sidebar_position: 3
title: Edge Kit - Jetson Setup
---

# Edge Kit: NVIDIA Jetson for Robot Deployment

## What is Jetson?

Jetson is NVIDIA's AI computer designed for edge devices. It's small, power-efficient, and powerful enough to run real-time robotics workloads.

## Jetson Models

| Model | VRAM | TFLOPS | Price |
|-------|------|--------|-------|
| Orin Nano (8GB) | 8GB | 40 | $249 |
| Orin NX (16GB) | 16GB | 100 | $399 |
| Orin AGX (64GB) | 64GB | 275 | $1,500 |

**Recommendation for this course:** Orin Nano 8GB ($249)

## Kit Contents

```
┌─────────────────────────────────────────┐
│  The Economy Jetson Student Kit         │
├─────────────────────────────────────────┤
│                                         │
│  NVIDIA Jetson Orin Nano     - $249     │
│  Intel RealSense D435i       - $349     │
│  ReSpeaker USB Mic Array     - $69      │
│  128GB SD Card               - $20      │
│  Power Supply (25W)          - $30      │
│                                         │
│  TOTAL:                      ~$717      │
└─────────────────────────────────────────┘
```

## Setup Process

```bash
# Flash SD card with JetPack OS
# Download from NVIDIA (SDK Manager or direct image)

# Boot Jetson
# Run through Ubuntu setup

# Install ROS 2
sudo apt install ros-humble-ros-core

# Install key packages
sudo apt install python3-pip
pip install opencv-python mediapipe

# Verify GPU
python3 -c "import torch; print(torch.cuda.is_available())"
```

## Key Performance Specs

- 40 TFLOPS (Tensor operations per second)
- 8GB unified memory (CPU+GPU can access)
- Power: 15W typical, 25W max
- AI Inference: Real-time object detection

## What Runs Well on Jetson

✅ ROS 2 nodes
✅ Real-time motor control
✅ Object detection (YOLO on GPU)
✅ VSLAM (Isaac ROS)
✅ Sensor fusion

## What Doesn't Work Well

❌ Training large models (too slow)
❌ High-resolution video processing (too small)
❌ Complex simulations (not enough memory)

**Solution**: Train on workstation, deploy weights to Jetson

---

See [Robot Options](./robot-options.md) for physical robots
