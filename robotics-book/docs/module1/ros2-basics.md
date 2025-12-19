---
sidebar_position: 2
title: ROS 2 Fundamentals
---

# ROS 2 Fundamentals

## What is ROS 2?

**Robot Operating System 2 (ROS 2)** is middleware designed for building robotic software. It's not an OS in the traditional sense—it's a collection of tools and libraries that run on top of Linux (or Windows).

### Key Differences: ROS vs ROS 2

| Feature | ROS 1 | ROS 2 |
|---------|-------|-------|
| **Real-time** | No | Yes (DDS-based) |
| **Security** | Minimal | Built-in encryption |
| **Multi-robot** | Limited | Native support |
| **Production Ready** | Deprecated (in favor of ROS 2) | Yes |
| **Lifecycle** | Ad-hoc | Formal node lifecycle |

## Core Concepts

### 1. Nodes
A **node** is a single executable that performs one task. Examples:
- Camera driver node (publishes images)
- Motion planner node (consumes images, publishes movement plans)
- Motor controller node (consumes plans, publishes motor commands)

Nodes are independent processes that communicate via messages.

```
┌──────────────┐
│ Camera Node  │──→ Images
└──────────────┘

┌──────────────┐
│ Planner Node │──→ Movement Commands
└──────────────┘

┌──────────────┐
│ Motor Node   │──→ Actuator Signals
└──────────────┘
```

### 2. Topics (Pub/Sub)
**Topics** are named channels for passing messages. Any node can:
- **Publish** messages to a topic
- **Subscribe** to messages from a topic

This is the **Publisher/Subscriber (Pub/Sub)** pattern.

**Example:**
```
Sensor Nodes (Publishers)
    ↓ (publishes to "robot/sensors/camera")
Topic: robot/sensors/camera
    ↓ (multiple subscribers can read)
Processing Nodes (Subscribers)
```

**Advantages:**
- ✅ Loose coupling: Publishers don't know about subscribers
- ✅ Scalability: Many subscribers without performance hit
- ✅ Flexibility: Add/remove nodes at runtime

### 3. Services (Request/Response)
**Services** are for synchronous communication. A node requests data/action and waits for response.

**Topics vs Services:**
- **Topics**: Continuous streams (camera feed, sensor readings)
- **Services**: One-off requests (move arm to position, set parameter)

```
Client Node: "Hey, what's the robot's current position?"
              ├─→ Service Request
Server Node:  ←─┤
              Calculates and responds with position
              └─→ Service Response
```

### 4. Messages and Types
Messages are data structures defining what information flows through topics/services.

Common message types:
- `geometry_msgs/Twist`: Linear and angular velocity
- `sensor_msgs/Image`: Camera image data
- `nav_msgs/Path`: Robot path for navigation
- `std_msgs/Float64`: Single floating-point number

## The ROS 2 Graph

All nodes together form a **computation graph**:

```
┌─────────────────────────────────────────┐
│           ROS 2 Computation Graph       │
├─────────────────────────────────────────┤
│                                         │
│  ┌──────────┐          ┌──────────┐    │
│  │  Camera  │          │  Planner │    │
│  │   Node   │──Topic──▶│   Node   │    │
│  └──────────┘          └──────────┘    │
│                             │           │
│                            Topic        │
│                             │           │
│                        ┌─────────┐      │
│                        │  Motor  │      │
│                        │  Node   │      │
│                        └─────────┘      │
│                                         │
└─────────────────────────────────────────┘
```

## ROS 2 DDS: The Communication Layer

ROS 2 uses **DDS (Data Distribution Service)**, a publish-subscribe standard that provides:
- Automatic service discovery
- Multiple transport options (TCP, UDP, shared memory)
- Built-in security (encryption, authentication)
- Quality of Service (QoS) policies

### QoS Settings
You can configure how reliably messages are delivered:

```python
# Reliable delivery (might be slower)
qos_profile = QoSProfile(reliability=ReliabilityPolicy.RELIABLE)

# Best-effort (faster but might lose messages)
qos_profile = QoSProfile(reliability=ReliabilityPolicy.BEST_EFFORT)
```

## Your First ROS 2 Program

Here's a simple publisher node in Python:

```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class MinimalPublisher(Node):
    def __init__(self):
        super().__init__('minimal_publisher')
        self.publisher_ = self.create_publisher(String, 'topic', 10)
        timer_period = 0.5  # seconds
        self.timer = self.create_timer(timer_period, self.timer_callback)
        self.i = 0

    def timer_callback(self):
        msg = String()
        msg.data = f'Hello World: {self.i}'
        self.publisher_.publish(msg)
        self.get_logger().info(f'Publishing: "{msg.data}"')
        self.i += 1

def main(args=None):
    rclpy.init(args=args)
    node = MinimalPublisher()
    rclpy.spin(node)
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

And a corresponding subscriber:

```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class MinimalSubscriber(Node):
    def __init__(self):
        super().__init__('minimal_subscriber')
        self.subscription = self.create_subscription(
            String,
            'topic',
            self.listener_callback,
            10)

    def listener_callback(self, msg):
        self.get_logger().info(f'I heard: "{msg.data}"')

def main(args=None):
    rclpy.init(args=args)
    node = MinimalSubscriber()
    rclpy.spin(node)
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Key Takeaways

1. ✅ ROS 2 is middleware for building robotic systems
2. ✅ **Nodes** are independent processes
3. ✅ **Topics** enable pub/sub communication
4. ✅ **Services** enable request/response patterns
5. ✅ **Messages** define data structures
6. ✅ The **ROS graph** shows how components connect
7. ✅ **DDS** provides reliable communication underneath

---

**Next:** Learn how to create more complex systems with [Nodes, Topics, and Services](./nodes-topics-services.md)
