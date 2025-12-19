---
sidebar_position: 2
title: Development Workstation
---

# Development Workstation Setup

## Why You Need a Powerful Machine

Isaac Sim requires:
- **Real-time physics simulation** - calculates gravity, friction, collisions 60-1000 times per second
- **Photorealistic rendering** - Ray-traced graphics for training vision systems
- **AI model training** - Deep learning on GPUs

A consumer laptop cannot handle this.

## Minimum Requirements

| Component | Minimum | Recommended | High-End |
|-----------|---------|-------------|----------|
| GPU | RTX 3080 (10GB) | RTX 4080 (12GB) | RTX 4090 (24GB) |
| CPU | i7-12700 | i9-13900K | i9-14900K |
| RAM | 32GB DDR4 | 64GB DDR5 | 128GB DDR5 |
| Storage | 500GB NVMe | 1TB NVMe | 2TB NVMe |
| OS | Ubuntu 22.04 | Ubuntu 22.04 | Ubuntu 22.04 |

## GPU Considerations

### NVIDIA Options (Required)
- **RTX 40-series** (newest, best)
- **RTX 30-series** (older, still good)
- **RTX 4090** - If money isn't an issue ($1,600)
- **RTX 4080** - Sweet spot ($1,200)
- **RTX 4070 Ti** - Budget option ($700)

### Why NVIDIA?
- CUDA support (parallel computing)
- TensorRT (inference optimization)
- Isaac Sim requires NVIDIA

### Why NOT AMD/Intel?
- Limited CUDA alternatives
- Isaac Sim doesn't support them well
- Smaller ecosystem

## Setup Checklist

- ✅ Ubuntu 22.04 LTS installed
- ✅ NVIDIA drivers installed
- ✅ CUDA toolkit installed
- ✅ cuDNN installed
- ✅ ROS 2 Humble installed
- ✅ Isaac Sim downloaded
- ✅ Python 3.10+ with venv

## Installation Guide

```bash
# Update system
sudo apt update && sudo apt upgrade

# Install NVIDIA drivers
sudo apt install nvidia-driver-545

# Verify installation
nvidia-smi

# Install CUDA
wget https://developer.download.nvidia.com/compute/cuda/repos/ubuntu2204/x86_64/cuda-ubuntu2204.pin
sudo mv cuda-ubuntu2204.pin /etc/apt/preferences.d/cuda-repository-pin-600
sudo apt-key adv --fetch-keys https://developer.download.nvidia.com/compute/cuda/repos/ubuntu2204/x86_64/3bf863cc.pub
sudo add-apt-repository "deb https://developer.download.nvidia.com/compute/cuda/repos/ubuntu2204/x86_64/ /"
sudo apt update && sudo apt install cuda

# Install ROS 2
sudo apt install software-properties-common
sudo add-apt-repository universe
sudo apt update
sudo apt install ros-humble-desktop
```

## Performance Tips

1. **Use high-refresh rate monitor** for real-time feedback
2. **Close unnecessary applications** to free VRAM
3. **Use GPU for all computation** (don't bottleneck on CPU)
4. **Monitor temperatures** - thermal throttling kills performance

```bash
# Monitor GPU usage in real-time
watch nvidia-smi

# Check temperatures
nvidia-smi --query-gpu=memory.used,memory.free,temperature_gpu --format=csv,noheader,nounits -l 1
```

---

See [Edge Kit](./edge-kit.md) for deployment hardware
