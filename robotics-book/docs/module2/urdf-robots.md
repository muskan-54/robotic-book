# Week 7: URDF and Robot Description

## What is URDF?

**URDF** = **Unified Robot Description Format**

It's an **XML file format** that describes:
- The **structure** of a robot (what parts does it have?)
- The **links** (rigid bodies like arms, legs, torsos)
- The **joints** (connections between links: hinges, slides, fixed)
- The **geometry** (shape and size: boxes, cylinders, spheres, mesh files)
- The **physics** (mass, inertia, friction)

Think of URDF as a **blueprint for a robot**. It tells Gazebo: "This robot has a torso, two arms, two legs. The torso is connected to the arms via revolute (rotating) joints. The arms have mass and friction."

## Basic URDF Structure

Here's a minimal URDF file with one link and one joint:

```xml
<?xml version="1.0"?>
<robot name="simple_robot">
  <!-- Define a rigid body called "base_link" -->
  <link name="base_link">
    <visual>
      <!-- Shape: a box (1m x 1m x 1m) -->
      <geometry>
        <box size="1 1 1"/>
      </geometry>
      <!-- Color: red -->
      <material name="red">
        <color rgba="1 0 0 1"/>
      </material>
    </visual>
    <collision>
      <!-- Same shape for physics simulation -->
      <geometry>
        <box size="1 1 1"/>
      </geometry>
    </collision>
    <!-- Mass and inertia (how hard is it to move?) -->
    <inertial>
      <mass value="10"/>
      <inertia ixx="1" ixy="0" ixz="0" iyy="1" iyz="0" izz="1"/>
    </inertial>
  </link>
</robot>
```

**Key parts**:
- `<robot name="...">` - Top-level tag, defines robot name
- `<link name="...">` - A rigid body in the robot
  - `<visual>` - How it looks (for rendering)
  - `<collision>` - Shape for physics (can be different from visual)
  - `<inertial>` - Mass and moment of inertia
- Geometry types: `<box>`, `<cylinder>`, `<sphere>`, `<mesh>`

## Adding Joints

A robot with one link is boring. Let's add a joint:

```xml
<?xml version="1.0"?>
<robot name="two_link_robot">
  <!-- First link: torso -->
  <link name="torso">
    <visual>
      <geometry>
        <box size="0.2 0.2 0.5"/>
      </geometry>
      <material name="blue">
        <color rgba="0 0 1 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.2 0.2 0.5"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="5"/>
      <inertia ixx="0.1" ixy="0" ixz="0" iyy="0.1" iyz="0" izz="0.05"/>
    </inertial>
  </link>

  <!-- Second link: arm -->
  <link name="arm">
    <visual>
      <geometry>
        <cylinder length="0.3" radius="0.05"/>
      </geometry>
      <material name="green">
        <color rgba="0 1 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder length="0.3" radius="0.05"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="2"/>
      <inertia ixx="0.01" ixy="0" ixz="0" iyy="0.01" iyz="0" izz="0.001"/>
    </inertial>
  </link>

  <!-- Joint: connects torso to arm -->
  <joint name="shoulder" type="revolute">
    <!-- Parent link (the one closer to the base) -->
    <parent link="torso"/>
    <!-- Child link (the one being moved) -->
    <child link="arm"/>
    <!-- Where the joint is located relative to parent -->
    <origin xyz="0.1 0 0.25" rpy="0 0 0"/>
    <!-- Joint axis (revolves around z-axis) -->
    <axis xyz="0 0 1"/>
    <!-- Range of motion: -90 to +90 degrees (in radians: -π/2 to π/2) -->
    <limit lower="-1.57" upper="1.57" effort="10" velocity="1"/>
    <!-- Friction at the joint -->
    <friction value="0.1"/>
  </joint>
</robot>
```

**Key joint attributes**:
- `type`: "revolute" (rotating hinge), "prismatic" (sliding), "fixed" (welded), "continuous" (unlimited rotation)
- `<parent>` and `<child>`: Which links does it connect?
- `<origin>`: Position and rotation relative to parent
- `<axis>`: Direction of rotation (x=1, y=0, z=0 rotates around x-axis)
- `<limit>`: Range of motion and maximum force/velocity
- `<friction>`: Damping/friction at the joint

## Joint Types Explained

| Type | Motion | Example | Limit |
|------|--------|---------|-------|
| revolute | Rotating hinge | Shoulder rotating up/down | Limited angle (e.g., -90° to +90°) |
| continuous | Full rotation | Robot wheel | Unlimited, can spin forever |
| prismatic | Linear slide | Robotic arm extending | Limited distance (e.g., 0 to 1 meter) |
| fixed | No motion | Torso bolted to legs | Locked in place |

## Practical Example: 2-DOF Robot Arm

Here's a complete URDF for a simple robot arm with two joints:

```xml
<?xml version="1.0"?>
<robot name="simple_arm">
  <!-- Base (fixed to ground) -->
  <link name="base_link">
    <visual>
      <geometry>
        <box size="0.1 0.1 0.1"/>
      </geometry>
      <material name="gray">
        <color rgba="0.5 0.5 0.5 1"/>
      </material>
    </visual>
    <inertial>
      <mass value="1"/>
      <inertia ixx="0.01" ixy="0" ixz="0" iyy="0.01" iyz="0" izz="0.01"/>
    </inertial>
  </link>

  <!-- First arm segment -->
  <link name="link1">
    <visual>
      <geometry>
        <cylinder length="0.3" radius="0.05"/>
      </geometry>
      <origin rpy="0 1.57 0" xyz="0 0 0.15"/>
      <material name="red">
        <color rgba="1 0 0 1"/>
      </material>
    </visual>
    <inertial>
      <mass value="0.5"/>
      <inertia ixx="0.005" ixy="0" ixz="0" iyy="0.005" iyz="0" izz="0.0005"/>
    </inertial>
  </link>

  <!-- Second arm segment -->
  <link name="link2">
    <visual>
      <geometry>
        <cylinder length="0.3" radius="0.05"/>
      </geometry>
      <origin rpy="0 1.57 0" xyz="0 0 0.15"/>
      <material name="blue">
        <color rgba="0 0 1 1"/>
      </material>
    </visual>
    <inertial>
      <mass value="0.5"/>
      <inertia ixx="0.005" ixy="0" ixz="0" iyy="0.005" iyz="0" izz="0.0005"/>
    </inertial>
  </link>

  <!-- Joint 1: base to link1 (rotation around z-axis) -->
  <joint name="joint1" type="revolute">
    <parent link="base_link"/>
    <child link="link1"/>
    <origin xyz="0 0 0.05" rpy="0 0 0"/>
    <axis xyz="0 0 1"/>
    <limit lower="-3.14" upper="3.14" effort="10" velocity="1"/>
    <friction value="0.1"/>
  </joint>

  <!-- Joint 2: link1 to link2 (rotation around y-axis) -->
  <joint name="joint2" type="revolute">
    <parent link="link1"/>
    <child link="link2"/>
    <origin xyz="0 0 0.3" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="5" velocity="1"/>
    <friction value="0.1"/>
  </joint>
</robot>
```

## Using URDF in Gazebo

To test a URDF file:

```bash
# 1. Save the above XML as "my_robot.urdf"
# 2. Launch Gazebo with the robot
gazebo -u my_robot.urdf

# Or use ROS 2 launch file (we'll cover this in Week 8)
ros2 launch gazebo_ros gazebo.launch.py model:=my_robot.urdf
```

The robot will appear in Gazebo. You can:
- Drag it with the mouse to move it
- Apply forces via ROS 2 topics
- See it respond to gravity and collisions

## Common URDF Mistakes

| Mistake | Problem | Fix |
|---------|---------|-----|
| Wrong axis direction | Joint rotates the wrong way | Change axis from `<axis xyz="0 0 1"/>` to `<axis xyz="0 1 0"/>` |
| Unrealistic mass | Robot floats or feels heavy | Set mass to 1-10 kg; inertia based on shape |
| Collision geometry too large | Unintended collisions | Make collision box slightly smaller than visual |
| Missing inertia | Physics simulation errors | Always include `<inertial>` with mass and inertia |
| Parent/child confusion | Joint doesn't work | Parent is closer to base_link; child is end effector |

## Checklist for Week 7

- [ ] Understand URDF structure (links, joints, geometry)
- [ ] Know joint types (revolute, prismatic, continuous, fixed)
- [ ] Can write a simple URDF with 2-3 links and joints
- [ ] Can load URDF into Gazebo and see the robot
- [ ] Can identify what would happen if you changed mass, axis, or limits

**Time spent**: ~2 hours reading + 1 hour writing your own URDF

**Next**: [Week 8: Physics Simulation and Sensors](./physics-sensors.md)
