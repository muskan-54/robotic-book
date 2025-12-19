---
sidebar_position: 3
title: Nodes, Topics, and Services
---

# Nodes, Topics, and Services in Depth

## Building a Complete ROS 2 System

Let's build a practical robotics example: a **humanoid arm controller** system.

## Architecture Overview

```
┌─────────────────────────────────────────────────┐
│         Humanoid Arm Control System             │
├─────────────────────────────────────────────────┤
│                                                 │
│  ┌─────────────┐     Topic: /arm/target_pose   │
│  │  Motion     ├────────────────┐               │
│  │  Planner    │                ▼               │
│  │  Node       │        ┌──────────────┐        │
│  └─────────────┘        │  Inverse     │        │
│                         │  Kinematics  │        │
│  ┌─────────────┐        │  Node        │        │
│  │  Vision     ├─┐      └──────────────┘        │
│  │  Processor  │ │               │              │
│  │  Node       │ │        Topic: /arm/commands │
│  └─────────────┘ │               │              │
│                  ▼               ▼              │
│        ┌─────────────────┐                      │
│        │  Safety Monitor │                      │
│        │  Node           │                      │
│        └─────────────────┘                      │
│                  │                              │
│                  ▼                              │
│        ┌─────────────────────┐                  │
│        │  Motor Driver Node  │                  │
│        │ (Publishes torques) │                  │
│        └─────────────────────┘                  │
└─────────────────────────────────────────────────┘
```

## Advanced Topics

### 1. Topic Quality of Service (QoS)

ROS 2 allows fine-grained control over how topics work:

```python
from rclpy.qos import QoSProfile, ReliabilityPolicy, DurabilityPolicy

# Reliable, durable profile for mission-critical sensors
robot_state_qos = QoSProfile(
    reliability=ReliabilityPolicy.RELIABLE,
    durability=DurabilityPolicy.TRANSIENT_LOCAL,
    depth=1
)

# Best-effort for continuous sensor streams
camera_qos = QoSProfile(
    reliability=ReliabilityPolicy.BEST_EFFORT,
    depth=5
)

# Subscribe with QoS profile
self.subscription = self.create_subscription(
    Image,
    'camera/image_raw',
    self.image_callback,
    camera_qos
)
```

### 2. Services in Action

Services are perfect for request/response patterns. Let's create a service that computes arm kinematics:

```python
from rclpy.node import Node
from example_interfaces.srv import AddTwoInts

class KinematicsServer(Node):
    def __init__(self):
        super().__init__('kinematics_server')
        self.srv = self.create_service(
            AddTwoInts,
            'compute_arm_ik',
            self.compute_ik_callback
        )

    def compute_ik_callback(self, request, response):
        # request.a = target_x, request.b = target_y
        # Compute inverse kinematics
        response.sum = request.a + request.b  # Simplified example
        self.get_logger().info(f'IK computed: {response.sum}')
        return response

def main(args=None):
    rclpy.init(args=args)
    node = KinematicsServer()
    rclpy.spin(node)
    rclpy.shutdown()
```

And a client calling this service:

```python
from rclpy.node import Node
from example_interfaces.srv import AddTwoInts
import rclpy

class KinematicsClient(Node):
    def __init__(self):
        super().__init__('kinematics_client')
        self.cli = self.create_client(AddTwoInts, 'compute_arm_ik')
        while not self.cli.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('Service not available, waiting...')

        self.req = AddTwoInts.Request()

    def send_request(self, x, y):
        self.req.a = x
        self.req.b = y
        self.future = self.cli.call_async(self.req)
        rclpy.spin_until_future_complete(self, self.future)
        return self.future.result()

def main(args=None):
    rclpy.init(args=args)
    node = KinematicsClient()
    response = node.send_request(3, 5)
    node.get_logger().info(f'Result: {response.sum}')
    rclpy.shutdown()
```

## Creating a ROS 2 Package

A **package** is a collection of ROS 2 nodes and configuration.

```bash
# Create package
ros2 pkg create --build-type ament_python my_robot_control

# Directory structure
my_robot_control/
├── my_robot_control/      # Python package
│   ├── __init__.py
│   └── arm_controller.py   # Your node code
├── package.xml             # Package metadata
├── setup.py                # Installation config
└── README.md
```

## Launching Multiple Nodes

Instead of running each node manually, use **launch files**:

```python
# launch/arm_system.launch.py
from launch import LaunchDescription
from launch_ros.actions import Node

def generate_launch_description():
    return LaunchDescription([
        Node(
            package='my_robot_control',
            executable='motion_planner',
            name='planner'
        ),
        Node(
            package='my_robot_control',
            executable='arm_controller',
            name='controller'
        ),
        Node(
            package='my_robot_control',
            executable='safety_monitor',
            name='safety'
        ),
    ])
```

Run entire system:
```bash
ros2 launch my_robot_control arm_system.launch.py
```

## Debugging ROS 2 Systems

### View the computation graph:
```bash
ros2 graph
rqt_graph  # Visual graph viewer
```

### List active nodes:
```bash
ros2 node list
```

### List topics:
```bash
ros2 topic list
```

### Echo a topic in real-time:
```bash
ros2 topic echo /robot/arm/pose
```

### Call a service manually:
```bash
ros2 service call /compute_arm_ik example_interfaces/srv/AddTwoInts "{a: 10, b: 20}"
```

### View node information:
```bash
ros2 node info /planner
```

## Best Practices

1. **One responsibility per node**: A node should do one thing well
2. **Use parameters**: Make nodes configurable without changing code
3. **Handle node lifecycle**: Gracefully handle startup and shutdown
4. **Test communication**: Use `ros2 topic echo` to verify data flow
5. **Monitor performance**: Use tools like `ros2_benchmark` for latency analysis

## Key Takeaways

✅ Nodes are independent processes communicating via a graph
✅ Topics enable asynchronous publish/subscribe patterns
✅ Services enable synchronous request/response patterns
✅ QoS policies control reliability and durability
✅ Packages organize related nodes and configuration
✅ Launch files coordinate multiple nodes
✅ ROS 2 tools make debugging easier

---

**Next:** Learn about describing robot structure with [URDF](./urdf-format.md)
