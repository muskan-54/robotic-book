---
sidebar_position: 5
title: Python Agents and ROS Controllers
---

# Bridging Python Agents to ROS Controllers

## The Problem

You have:
- **Python AI agents** (from libraries like LangChain, Claude SDKs)
- **ROS 2 controllers** (running motors, reading sensors)

But they don't talk to each other! This lesson bridges that gap.

## Architecture

```
┌─────────────────────────────────────────────────┐
│              Python AI Agent                    │
│  (Language Model, Reinforcement Learning, etc)  │
└────────────┬────────────────────────────────────┘
             │ (Decisions: "move arm to X,Y,Z")
             ▼
┌─────────────────────────────────────────────────┐
│         ROS 2 Bridge/Adapter Node               │
│  - Parse AI decisions                           │
│  - Convert to ROS 2 messages                    │
│  - Handle error states                          │
└────────────┬────────────────────────────────────┘
             │ (ROS 2 Topics/Services)
             ▼
┌─────────────────────────────────────────────────┐
│       ROS 2 Control Stack                       │
│  - Inverse kinematics                           │
│  - Motion planning                              │
│  - Real-time motor control                      │
└─────────────────────────────────────────────────┘
             │
             ▼
        [Physical Robot]
```

## Example: Humanoid Hand Control

### Step 1: Define a Custom Message

Create `HumanoidHandCommand.msg`:

```
# Target position for each finger (0-1 scale)
float32 thumb_position
float32 index_position
float32 middle_position
float32 ring_position
float32 pinky_position

# Force feedback request (True to read back)
bool request_force_feedback
```

### Step 2: AI Agent Node

```python
# ai_agent_node.py
import rclpy
from rclpy.node import Node
from your_robot_msgs.msg import HumanoidHandCommand
import anthropic

class AIRobotAgent(Node):
    def __init__(self):
        super().__init__('ai_robot_agent')

        # ROS 2 setup
        self.hand_publisher = self.create_publisher(
            HumanoidHandCommand,
            'robot/hand/commands',
            10
        )

        # AI setup
        self.client = anthropic.Anthropic()
        self.system_prompt = """You are a robot controller. The user gives you high-level tasks.

        Respond ONLY with a JSON object like:
        {
            "thumb": 0.5,
            "index": 0.7,
            "middle": 0.6,
            "ring": 0.4,
            "pinky": 0.3
        }

        Values are 0-1 where 0 is open, 1 is fully closed.
        """

        # Start interaction loop
        self.task_loop()

    def ask_claude(self, task: str) -> dict:
        """Ask Claude to plan hand movement"""
        response = self.client.messages.create(
            model="claude-3-5-sonnet-20241022",
            max_tokens=200,
            system=self.system_prompt,
            messages=[
                {"role": "user", "content": task}
            ]
        )

        import json
        response_text = response.content[0].text

        try:
            return json.loads(response_text)
        except json.JSONDecodeError:
            self.get_logger().warn(f"Invalid response: {response_text}")
            return {}

    def execute_command(self, command_dict: dict):
        """Execute hand command via ROS 2"""
        msg = HumanoidHandCommand()
        msg.thumb_position = float(command_dict.get('thumb', 0.0))
        msg.index_position = float(command_dict.get('index', 0.0))
        msg.middle_position = float(command_dict.get('middle', 0.0))
        msg.ring_position = float(command_dict.get('ring', 0.0))
        msg.pinky_position = float(command_dict.get('pinky', 0.0))
        msg.request_force_feedback = True

        self.hand_publisher.publish(msg)
        self.get_logger().info(f"Executed command: {command_dict}")

    def task_loop(self):
        """Simple command loop"""
        tasks = [
            "Close your hand into a fist",
            "Make a peace sign with index and middle fingers",
            "Point with just your index finger",
        ]

        for task in tasks:
            self.get_logger().info(f"Task: {task}")
            command = self.ask_claude(task)
            self.execute_command(command)
            import time
            time.sleep(2)  # Wait 2 seconds between tasks

def main(args=None):
    rclpy.init(args=args)
    agent = AIRobotAgent()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Step 3: Controller Node

```python
# hand_controller_node.py
import rclpy
from rclpy.node import Node
from your_robot_msgs.msg import HumanoidHandCommand
from std_msgs.msg import Float64MultiArray

class HandController(Node):
    def __init__(self):
        super().__init__('hand_controller')

        # Subscribe to AI commands
        self.subscription = self.create_subscription(
            HumanoidHandCommand,
            'robot/hand/commands',
            self.command_callback,
            10
        )

        # Publish to motors
        self.motor_publisher = self.create_publisher(
            Float64MultiArray,
            'robot/hand/motors',
            10
        )

        self.get_logger().info('Hand controller started')

    def command_callback(self, msg: HumanoidHandCommand):
        """Convert high-level commands to motor signals"""
        self.get_logger().info(
            f"Received command: thumb={msg.thumb_position:.2f}, "
            f"index={msg.index_position:.2f}"
        )

        # Map finger positions to motor PWM signals
        # This is simplified - real implementation needs kinematics
        motor_values = Float64MultiArray()
        motor_values.data = [
            msg.thumb_position * 255,     # Motor 0
            msg.index_position * 255,     # Motor 1
            msg.middle_position * 255,    # Motor 2
            msg.ring_position * 255,      # Motor 3
            msg.pinky_position * 255,     # Motor 4
        ]

        self.motor_publisher.publish(motor_values)
        self.get_logger().info(f"Sent to motors: {motor_values.data}")

def main(args=None):
    rclpy.init(args=args)
    controller = HandController()
    rclpy.spin(controller)
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Advanced: State Synchronization

For complex systems, AI agents need to know the current robot state:

```python
import json

class AdvancedAIAgent(Node):
    def __init__(self):
        super().__init__('advanced_ai_agent')

        # Subscribe to robot state
        self.state_subscription = self.create_subscription(
            JointState,
            'robot/joint_states',
            self.state_callback,
            10
        )

        self.robot_state = {}
        self.client = anthropic.Anthropic()

    def state_callback(self, msg: JointState):
        """Update robot state"""
        self.robot_state = {
            name: pos for name, pos
            in zip(msg.name, msg.position)
        }

    def ask_claude_with_state(self, task: str) -> dict:
        """Ask Claude with current robot state"""
        state_context = json.dumps(self.robot_state, indent=2)

        prompt = f"""Current robot state:
{state_context}

Task: {task}

Plan the next movement given this state."""

        response = self.client.messages.create(
            model="claude-3-5-sonnet-20241022",
            max_tokens=300,
            messages=[{"role": "user", "content": prompt}]
        )

        return response.content[0].text
```

## Best Practices

1. **Separate Concerns**: AI logic ≠ Control logic
2. **Error Handling**: What if AI gives invalid commands?
3. **State Synchronization**: Keep AI informed of robot state
4. **Rate Limiting**: Don't spam AI requests
5. **Fallback Safety**: Always have a safe default state
6. **Testing**: Test AI in simulation before real hardware

## Safety Considerations

Always implement safety layers:

```python
def execute_command_safely(self, command: dict) -> bool:
    """Execute with safety checks"""

    # Check values are in valid range
    for finger, value in command.items():
        if not 0.0 <= value <= 1.0:
            self.get_logger().error(f"Invalid value: {finger}={value}")
            return False

    # Check against current state
    if not self.is_transition_safe(command):
        self.get_logger().error("Unsafe transition detected")
        return False

    # Execute
    self.execute_command(command)
    return True
```

## Key Takeaways

✅ Bridge AI agents to ROS 2 using publisher/subscriber pattern
✅ Custom messages encapsulate AI-to-control communication
✅ Separate AI planning from real-time control
✅ Sync robot state back to the agent for context
✅ Always implement safety checks
✅ Test extensively in simulation

---

**Congratulations on completing Module 1!** You now understand how to build distributed robotic systems with ROS 2 and integrate AI agents.

Next, explore **Module 3: The AI-Robot Brain** to add advanced perception and control.
