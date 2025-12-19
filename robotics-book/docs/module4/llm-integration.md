---
sidebar_position: 3
title: LLM Integration for Task Planning
---

# Language Models for Task Planning

## From Voice to Actions

Once you have transcribed text, you need to **interpret intent** and create an **action plan**.

### Example

```
Input: "Clean the kitchen and turn off the lights"

LLM Processing:
"This requires two tasks:
1. Navigate to kitchen
2. Activate cleaning mode (high-speed arm sweep)
3. Return to base
4. Turn off lights (locate light switch, reach, toggle)"

Output: Structured action plan for robot execution
```

## Integration with Claude or OpenAI

```python
import anthropic
import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class TaskPlannerNode(Node):
    def __init__(self):
        super().__init__('task_planner')

        self.client = anthropic.Anthropic()

        # Subscribe to voice commands
        self.command_sub = self.create_subscription(
            String,
            'robot/voice_commands',
            self.plan_task,
            10
        )

        # Publish action sequence
        self.action_pub = self.create_publisher(
            String,
            'robot/action_sequence',
            10
        )

        self.system_prompt = """You are a humanoid robot task planner. Convert natural language commands into sequences of robot actions.

        Available actions:
        - NAVIGATE_TO(location)
        - REACH(x, y, z)
        - GRASP(object)
        - RELEASE()
        - ACTIVATE(mode) # vacuum, sweep, wipe, etc.
        - DEACTIVATE(mode)
        - SAY(text)

        Return ONLY a JSON object with the action sequence:
        {
            "actions": [
                {"action": "NAVIGATE_TO", "args": {"location": "kitchen"}},
                {"action": "ACTIVATE", "args": {"mode": "vacuum"}},
                ...
            ],
            "estimated_duration": 120
        }
        """

    def plan_task(self, msg: String):
        """Convert voice command to action plan"""
        command = msg.data

        self.get_logger().info(f"Planning task: {command}")

        response = self.client.messages.create(
            model="claude-3-5-sonnet-20241022",
            max_tokens=500,
            system=self.system_prompt,
            messages=[
                {"role": "user", "content": f"Task: {command}"}
            ]
        )

        plan_text = response.content[0].text

        # Parse and publish
        action_msg = String()
        action_msg.data = plan_text
        self.action_pub.publish(action_msg)

        self.get_logger().info(f"Published plan: {plan_text}")

def main(args=None):
    rclpy.init(args=args)
    node = TaskPlannerNode()
    rclpy.spin(node)
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Context-Aware Planning

Make the LLM aware of the robot's current state:

```python
class ContextualTaskPlanner(Node):
    def __init__(self):
        super().__init__('contextual_planner')
        self.robot_state = {}

    def update_robot_state(self, state_msg):
        """Update from /robot/state topic"""
        self.robot_state = {
            'location': state_msg.location,
            'battery': state_msg.battery_level,
            'carrying': state_msg.held_objects,
            'available_tools': state_msg.tool_status
        }

    def plan_with_context(self, command: str) -> str:
        """Plan considering current state"""

        state_context = f"""Current Robot State:
- Location: {self.robot_state.get('location', 'unknown')}
- Battery: {self.robot_state.get('battery', '?')}%
- Holding: {', '.join(self.robot_state.get('carrying', ['nothing']))}
- Available Tools: {', '.join(self.robot_state.get('available_tools', []))}

Command: {command}

Create an action plan considering this state."""

        response = self.client.messages.create(
            model="claude-3-5-sonnet-20241022",
            max_tokens=500,
            messages=[{"role": "user", "content": state_context}]
        )

        return response.content[0].text
```

## Handling Ambiguity

LLMs can ask clarifying questions:

```python
def plan_with_confirmation(self, command: str) -> str:
    """Plan with user confirmation for ambiguous commands"""

    # First, check if command is ambiguous
    check_prompt = f"""Is this command ambiguous or need clarification?
    Command: "{command}"

    Reply with ONLY "YES" or "NO"."""

    check_response = self.client.messages.create(
        model="claude-3-5-sonnet-20241022",
        max_tokens=10,
        messages=[{"role": "user", "content": check_prompt}]
    )

    if "YES" in check_response.content[0].text:
        # Ask for clarification
        clarify_prompt = f"""The command "{command}" is ambiguous. What clarifying questions would help?
        Provide 2-3 multiple choice questions."""

        clarify_response = self.client.messages.create(
            model="claude-3-5-sonnet-20241022",
            max_tokens=200,
            messages=[{"role": "user", "content": clarify_prompt}]
        )

        self.get_logger().info(f"Need clarification: {clarify_response.content[0].text}")
        return clarify_response.content[0].text

    else:
        # Proceed with planning
        return self.plan_task(command)
```

---

**Next**: [Multi-Modal Interaction](./multimodal-interaction.md)
