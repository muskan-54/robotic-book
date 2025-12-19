# Module 2: The Digital Twin (Gazebo & Unity)

**Weeks 6-8**

## Overview

In Module 1, you learned how to write ROS 2 code to control robots. But controlling a real robot is risky—mistakes in your code can damage expensive hardware.

**The Digital Twin** solves this problem: a physics-realistic simulation of your robot running on your computer. You can test all your code, debug motion bugs, and even train reinforcement learning models before deploying to a physical robot.

In this module, you'll:
1. **Set up Gazebo**: The industry-standard robot simulator with realistic physics
2. **Describe robots in URDF**: The XML format that tells Gazebo about your robot's structure
3. **Simulate physics**: Watch gravity, collisions, and joint constraints in action
4. **Simulate sensors**: LiDAR, cameras, and IMU sensors all produce realistic data

By the end, you'll have a humanoid robot walking in simulation—the foundation for all future learning.

## Learning Outcomes

- ✅ Set up Gazebo simulation environment on Ubuntu 22.04
- ✅ Write URDF robot description files and understand joint/link concepts
- ✅ Import robots into Gazebo and apply forces to make them move
- ✅ Configure simulated sensors (camera, LiDAR, IMU) and read their output
- ✅ Launch gazebo from ROS 2 with Python scripts
- ✅ Understand physics simulation parameters (gravity, friction, contact)

## Prerequisites

- **Module 1**: ROS 2 Fundamentals (Nodes, Topics, Services)
- **Hardware**: 8GB RAM minimum, Ubuntu 22.04 LTS
- **Time Estimate**: 5-7 hours

## Chapters in This Module

1. [Week 6: Gazebo Setup and Installation](./gazebo-setup.md) — Get Gazebo running
2. [Week 7: URDF and Robot Description](./urdf-robots.md) — Describe robot structure
3. [Week 8: Physics Simulation and Sensors](./physics-sensors.md) — Simulate realistic physics

## Capstone Exercise

At the end of this module, you'll complete an exercise:
- **Import a humanoid robot** into Gazebo
- **Apply gravity** and watch it fall realistically
- **Apply forces** to joints and make the robot move
- **Read sensor data** (camera image, LiDAR point cloud) from the simulation

This prepares you for Module 3, where you'll use AI to perceive and control this same simulated robot.

## Quick Start

To jump directly to running Gazebo with a robot:

```bash
# Install Gazebo (see Week 6 chapter for full instructions)
sudo apt-get install -y ros-humble-gazebo-ros-pkgs ros-humble-gazebo-ros

# Launch a simple robot in Gazebo
ros2 launch gazebo_ros gazebo.launch.py world:=empty.world

# In a new terminal, inspect the running system
ros2 node list
ros2 topic list
```

---

**Next**: [Week 6: Gazebo Setup and Installation](./gazebo-setup.md)
