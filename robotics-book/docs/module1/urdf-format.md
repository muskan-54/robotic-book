---
sidebar_position: 4
title: URDF - Robot Description Format
---

# URDF: Unified Robot Description Format

## What is URDF?

**URDF** is an XML format for describing robots. It specifies:
- **Links**: Rigid bodies (arms, legs, torso)
- **Joints**: Connections between links (hinges, sliders)
- **Collision geometry**: For physics simulation and obstacle avoidance
- **Visual geometry**: For visualization
- **Inertial properties**: Mass and moment of inertia for dynamics

## Why URDF?

URDF is the universal standard in robotics. Once you describe your robot in URDF:
- ✅ Simulators can load it (Gazebo, Isaac Sim)
- ✅ ROS 2 can parse kinematics
- ✅ Visualization tools can display it
- ✅ AI frameworks can reason about it

## Simple Humanoid Arm Example

```xml
<?xml version="1.0"?>
<robot name="humanoid_arm">

  <!-- BASE LINK (Fixed to world) -->
  <link name="base_link">
    <inertial>
      <mass value="10.0"/>
      <inertia ixx="0.1" ixy="0" ixz="0" iyy="0.1" iyz="0" izz="0.1"/>
    </inertial>
    <visual>
      <geometry>
        <box size="0.2 0.2 0.3"/>
      </geometry>
      <material name="grey">
        <color rgba="0.5 0.5 0.5 1"/>
      </material>
    </visual>
  </link>

  <!-- SHOULDER JOINT (Revolute) -->
  <joint name="shoulder_pitch" type="revolute">
    <parent link="base_link"/>
    <child link="upper_arm"/>
    <origin xyz="0 0 0.3" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="100" velocity="2.0"/>
  </joint>

  <!-- UPPER ARM LINK -->
  <link name="upper_arm">
    <inertial>
      <mass value="3.0"/>
      <inertia ixx="0.05" ixy="0" ixz="0" iyy="0.05" iyz="0" izz="0.01"/>
    </inertial>
    <visual>
      <geometry>
        <cylinder radius="0.05" length="0.35"/>
      </geometry>
      <origin xyz="0 0 0.175" rpy="0 0 0"/>
      <material name="white">
        <color rgba="1 1 1 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder radius="0.05" length="0.35"/>
      </geometry>
    </collision>
  </link>

  <!-- ELBOW JOINT (Revolute) -->
  <joint name="elbow" type="revolute">
    <parent link="upper_arm"/>
    <child link="forearm"/>
    <origin xyz="0 0 0.35" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-2.0" upper="2.0" effort="50" velocity="2.0"/>
  </joint>

  <!-- FOREARM LINK -->
  <link name="forearm">
    <inertial>
      <mass value="2.0"/>
      <inertia ixx="0.03" ixy="0" ixz="0" iyy="0.03" iyz="0" izz="0.01"/>
    </inertial>
    <visual>
      <geometry>
        <cylinder radius="0.04" length="0.3"/>
      </geometry>
      <origin xyz="0 0 0.15" rpy="0 0 0"/>
      <material name="white"/>
    </visual>
  </link>

  <!-- WRIST JOINT (Revolute) -->
  <joint name="wrist" type="revolute">
    <parent link="forearm"/>
    <child link="hand"/>
    <origin xyz="0 0 0.3" rpy="0 0 0"/>
    <axis xyz="1 0 0"/>
    <limit lower="-1.57" upper="1.57" effort="25" velocity="3.0"/>
  </joint>

  <!-- HAND LINK -->
  <link name="hand">
    <inertial>
      <mass value="0.5"/>
      <inertia ixx="0.01" ixy="0" ixz="0" iyy="0.01" iyz="0" izz="0.01"/>
    </inertial>
    <visual>
      <geometry>
        <box size="0.08 0.08 0.1"/>
      </geometry>
      <material name="grey"/>
    </visual>
  </link>

</robot>
```

## URDF Element Reference

### `<link>` - Rigid Body

```xml
<link name="upper_arm">
  <inertial>
    <mass value="3.0"/>
    <inertia ixx="0.05" ixy="0" ixz="0" iyy="0.05" iyz="0" izz="0.01"/>
  </inertial>
  <visual>
    <geometry>
      <cylinder radius="0.05" length="0.35"/>
    </geometry>
  </visual>
  <collision>
    <geometry>
      <cylinder radius="0.05" length="0.35"/>
    </geometry>
  </collision>
</link>
```

**Attributes:**
- `name`: Unique identifier
- `inertial`: Mass and inertia tensor (for physics simulation)
- `visual`: Mesh or shape for visualization
- `collision`: Simplified geometry for collision detection

### `<joint>` - Connection Between Links

```xml
<joint name="elbow" type="revolute">
  <parent link="upper_arm"/>
  <child link="forearm"/>
  <origin xyz="0 0 0.35" rpy="0 0 0"/>
  <axis xyz="0 1 0"/>
  <limit lower="-2.0" upper="2.0" effort="50" velocity="2.0"/>
</joint>
```

**Joint Types:**
- `revolute`: Rotational joint (like an elbow) - limited rotation
- `continuous`: Rotational joint with unlimited rotation (like a wheel)
- `prismatic`: Sliding joint (like a telescoping rod)
- `fixed`: No movement (rigid connection)
- `floating`: 6 DOF movement
- `planar`: 3 DOF movement in a plane

**Attributes:**
- `parent/child`: Connected links
- `origin`: Position and orientation of joint
- `axis`: Rotation axis
- `limit`: Min/max angle, effort (torque), velocity

### `<material>` - Coloring and Appearance

```xml
<material name="grey">
  <color rgba="0.5 0.5 0.5 1"/>  <!-- RGBA: 0-1 scale -->
</material>
```

## From URDF to Simulation

### 1. View URDF in RViz

```bash
ros2 run rviz2 rviz2
# In RViz: Add "RobotModel" visualization and select fixed frame
```

### 2. Publish robot state

```python
import rclpy
from robot_state_publisher import RobotStatePublisher

def main():
    rclpy.init()
    node = RobotStatePublisher(robot_description='humanoid_arm.urdf')
    rclpy.spin(node)

if __name__ == '__main__':
    main()
```

### 3. Test kinematics

```bash
# Check robot description is loaded
ros2 param get /robot_state_publisher robot_description

# Animate joint
ros2 topic pub /joint_states sensor_msgs/JointState \
  '{header: {frame_id: "base_link"}, name: ["elbow"], \
  position: [0.5]}'
```

## Advanced: SDF Format

For more complex simulations (Gazebo uses SDF), you can have more detail:
- Joint friction and damping
- Contact properties
- Transmission specifications
- Sensor placements

## Best Practices

1. **Validate URDF**: `check_urdf humanoid_arm.urdf`
2. **Use frames**: Define reference frames clearly
3. **Keep collision simple**: Use boxes/cylinders (faster than meshes)
4. **Document joints**: Add comments for max torque and use cases
5. **Test in simulation**: Always verify in Gazebo before real hardware

## Key Takeaways

✅ URDF describes robot structure in standardized XML
✅ Links represent rigid bodies, joints connect them
✅ Visual/collision geometries are separate
✅ URDF is the bridge between design and simulation
✅ ROS 2 tools can parse and manipulate URDF

---

**Next:** Learn to [bridge Python agents to ROS controllers](./python-agents.md)
