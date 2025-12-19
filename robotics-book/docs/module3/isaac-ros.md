---
sidebar_position: 3
title: Isaac ROS
---

# Isaac ROS: Hardware-Accelerated Perception

## What is Isaac ROS?

Isaac ROS provides hardware-accelerated computer vision and SLAM on NVIDIA hardware:

- **VSLAM**: Visual Simultaneous Localization and Mapping
- **Object Detection**: Real-time AI-powered object detection
- **Stereo Depth**: High-quality depth estimation
- **GPU-accelerated**: Runs 10x faster than CPU implementations

## Key Packages

```
isaac_ros_visual_slam     # VSLAM for localization
isaac_ros_object_detection # YOLO, MobilNet on GPU
isaac_ros_dnn_stereo_depth # Stereo depth estimation
isaac_ros_apriltag        # AprilTag detection for calibration
```

## Example: Running VSLAM on RealSense Camera

```python
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image
from nav_msgs.msg import Odometry

class VSLAMNode(Node):
    def __init__(self):
        super().__init__('vslam_node')
        
        # Subscribe to camera
        self.camera_sub = self.create_subscription(
            Image,
            'camera/image_raw',
            self.image_callback,
            10
        )
        
        # Publish odometry
        self.odom_pub = self.create_publisher(
            Odometry,
            'robot/odometry/vslam',
            10
        )
    
    def image_callback(self, msg):
        # Isaac ROS VSLAM processes this
        # and outputs odometry
        pass

def main(args=None):
    rclpy.init(args=args)
    node = VSLAMNode()
    rclpy.spin(node)
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Performance Metrics

- **VSLAM**: 200+ FPS on RTX 3090
- **Object Detection**: Real-time on Jetson Orin
- **Depth Estimation**: 60 FPS on edge hardware

---

**Next**: [Nav2 Path Planning](./nav2-path-planning.md)
