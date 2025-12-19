---
sidebar_position: 5
title: Real-Time Perception Pipeline
---

# Real-Time Perception Pipeline

## End-to-End Perception for Humanoids

```
Physical World
    ↓
┌──────────────────┐
│ Sensors          │ RealSense, LiDAR, IMU
└────────┬─────────┘
         ↓
┌──────────────────────────────┐
│ Isaac ROS Node               │ GPU-accelerated
│ - VSLAM                      │ perception
│ - Object Detection           │
│ - Depth Estimation           │
└────────┬─────────────────────┘
         ↓
┌──────────────────────────────┐
│ Semantic Understanding       │ "I see a cup"
│ - Segmentation               │ "It's 1m away"
│ - Spatial Relations          │ "Left side"
└────────┬─────────────────────┘
         ↓
┌──────────────────────────────┐
│ Action Planning              │ "Approach and grasp"
└──────────────────────────────┘
```

## Key Perception Nodes

### 1. VSLAM (Visual SLAM)
Estimates robot pose without known map

```python
# Subscribes to: camera/image
# Publishes to: odom/vslam
```

### 2. Object Detection
Real-time semantic understanding

```python
# Uses YOLO or MobileNet
# Detects: cups, tables, people, etc.
```

### 3. Point Cloud Processing
3D environment understanding

```python
# From: depth camera
# Output: 3D obstacle map
```

## Sensor Fusion Example

```python
import rclpy
from sensor_fusion import EKF

class PerceptionFusion(Node):
    def __init__(self):
        super().__init__('perception_fusion')
        
        # Create Extended Kalman Filter
        self.ekf = EKF()
        
        # Multiple sensor subscribers
        self.imu_sub = self.create_subscription(Imu, '/imu', self.imu_cb, 10)
        self.odom_sub = self.create_subscription(Odometry, '/odom', self.odom_cb, 10)
        self.camera_sub = self.create_subscription(Image, '/camera', self.camera_cb, 10)
    
    def fuse_all(self):
        # Combine multiple sources into best estimate
        state = self.ekf.update()
        self.publish_fused_estimate(state)
```

---

End of Module 3! You now have perception and planning capabilities.

**Next**: Master [Vision-Language-Action Integration](../module4/intro.md)
