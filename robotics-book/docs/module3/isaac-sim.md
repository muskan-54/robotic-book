---
sidebar_position: 2
title: NVIDIA Isaac Sim
---

# NVIDIA Isaac Sim

## What is Isaac Sim?

Isaac Sim is NVIDIA's photorealistic robot simulator built on Omniverse. It provides:

- **GPU-accelerated physics**: Real-time simulation at 1000Hz
- **Photorealistic rendering**: Train perception models on photo-real data
- **Synthetic data generation**: Unlimited labeled training data
- **Multi-robot support**: Simulate fleets
- **Sensor simulation**: Accurate camera, LiDAR, IMU simulation

## Why Sim First?

### Cost Analysis

| Scenario | Cost | Time |
|----------|------|------|
| Train on real robot | $10k+ hardware | 6 months |
| Train in simulation | $200/month cloud | 2 weeks |

You can train for 30x cheaper and 12x faster in simulation!

## Installation

```bash
# Download Isaac Sim from NVIDIA (requires account)
# Or use NVIDIA Omniverse Cloud

# Local installation:
# 1. Install NVIDIA Omniverse Launcher
# 2. Install Isaac Sim app
# 3. Configure ROS 2 bridge
```

## Hello World: Simulating a Humanoid

```python
# sample_humanoid.py
from isaacsim import SimulationApp

# Create simulation app
simulation_app = SimulationApp({"headless": False})

from omni.isaac.core import World
from omni.isaac.core.utils.stage import add_reference_to_stage
import numpy as np

# Create world
world = World()

# Load humanoid robot (H1 from example assets)
humanoid_path = "/isaac_sim_assets/H1/h1.usd"
add_reference_to_stage(humanoid_path, "/World/H1")

# Get robot
from omni.isaac.core.robots import Robot
robot = Robot(prim_path="/World/H1")

# Simulate 100 steps
for i in range(100):
    world.step(render=True)

    # Print robot position
    position = robot.get_world_pose()
    print(f"Step {i}: Position = {position}")

world.stop()
simulation_app.close()
```

## Sensor Simulation

Isaac Sim can simulate any sensor accurately:

```python
# Add a camera to the humanoid head
from omni.isaac.sensor import CameraSensor

camera = CameraSensor(
    prim_path="/World/H1/head/camera",
    translation=[0.1, 0, 0.05],
    resolution=(1920, 1080)
)

# Read camera data in real-time
rgb_image = camera.get_rgb()
depth_image = camera.get_depth()
```

## Physics Tuning

```python
# Configure physics for humanoid
from omni.isaac.core.physics_context import PhysicsContext

physics_ctx = PhysicsContext()
physics_ctx.set_physics_dt(1.0/100.0)  # 100Hz
physics_ctx.enable_gpu_dynamics(True)  # Use GPU for faster simulation
```

## Key Features for Robots

✅ Accurate joint dynamics and friction
✅ Contact-rich simulation (walking, manipulation)
✅ Material properties (friction coefficients)
✅ Sensor noise models
✅ Wind and external forces

---

**Next**: Learn [Isaac ROS](./isaac-ros.md) for real-time perception
