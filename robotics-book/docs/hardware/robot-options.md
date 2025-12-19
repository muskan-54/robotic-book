---
sidebar_position: 4
title: Robot Hardware Options
---

# Robot Hardware: From Simulation to Reality

## The Journey

```
Isaac Sim (Simulation)
    ↓ (Train & test algorithms)
Jetson + Sensors (Real perception)
    ↓ (Deploy models)
Mobile Robot (Quadruped/Humanoid)
    ↓ (Execute in real world)
```

## Option 1: Quadruped (Budget-Friendly)

### Unitree Go2 ($3,000-$5,000)

**Pros:**
- ROS 2 support
- Durable design
- Fast locomotion
- Good for learning

**Cons:**
- Not humanoid (no arms)
- Different balance physics

**Use for:** Navigation, SLAM, path planning

```
Key specs:
- 55 DOF (motors)
- LiDAR + cameras
- 8-12 hour battery
- Payload: 5kg
```

## Option 2: Miniature Humanoid (Premium)

### Unitree G1 ($16,000+)

**Pros:**
- Actually humanoid
- Two arms for manipulation
- Advanced locomotion
- Industry standard

**Cons:**
- Expensive
- Complex control
- High power draw

**Use for:** Full capstone project with manipulation

```
Key specs:
- 43 DOF
- RGB-D cameras
- Bipedal walking
- Arm manipulation
- 5-6 hour battery
```

## Option 3: Educational Humanoid (Budget)

### Hiwonder TonyPi Pro (~$600)

**Pros:**
- Very affordable
- Great for learning
- Lightweight

**Cons:**
- Limited power
- Simpler sensors
- Slower computation

**Use for:** Learning concepts before expensive robots

## Cost Comparison

| Robot | Cost | Capability | Best For |
|-------|------|-----------|----------|
| Go2 (Quadruped) | $3-5k | Navigation, SLAM | Learning |
| G1 (Humanoid) | $16k+ | Full autonomy | Capstone |
| TonyPi | $600 | Basic control | Education |

## Recommendation for This Course

1. **Start with simulation** (Isaac Sim) - Free to experiment
2. **Deploy to Jetson** - Real hardware, no moving parts risk
3. **Add Unitree Go2** - Real robot locomotion
4. **Upgrade to G1** if budget allows - Full humanoid system

## Getting Started with Physical Hardware

```bash
# Connect to robot
ssh unitree@robot_ip

# Check available topics
ros2 topic list

# Drive robot
ros2 topic pub /cmd_vel geometry_msgs/Twist "{linear: {x: 1.0, y: 0.0, z: 0.0}, angular: {x: 0.0, y: 0.0, z: 0.0}}"

# Visualize in RViz
ros2 run rviz2 rviz2
```

---

Continue with [Assessments](../assessments.md)
