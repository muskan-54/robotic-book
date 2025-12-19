# Week 6: Gazebo Setup and Installation

## What is Gazebo?

Gazebo is the **industry-standard robot simulator**. It's used by roboticists worldwide because it:
- Simulates **realistic physics**: gravity, friction, collisions, joint constraints
- Supports **many robots**: humanoids, quadrupeds, robotic arms, drones
- Integrates with **ROS 2**: control simulated robots using ROS 2 nodes and topics
- Runs on **Linux** (Ubuntu 22.04 LTS recommended for this course)

Think of Gazebo as a **physics engine + 3D renderer**. You describe your robot in a file, tell Gazebo where to place it in the world, and then you can apply forces, control joints, and read sensor data—all in software.

## Installation

### Step 1: Install ROS 2 Gazebo packages

If you completed Module 1, you already have ROS 2 installed. Now add Gazebo:

```bash
# Update package list
sudo apt-get update

# Install Gazebo packages for ROS 2 Humble
sudo apt-get install -y ros-humble-gazebo-ros-pkgs ros-humble-gazebo-ros

# Install additional useful tools
sudo apt-get install -y gazebo libgazebo-dev
```

**Expected output**: Gazebo packages downloaded and installed (may take 3-5 minutes)

### Step 2: Verify Installation

Test that Gazebo is working:

```bash
# Start Gazebo (this may take 10-15 seconds on first run)
gazebo

# You should see:
# 1. An empty 3D world with a ground plane
# 2. A toolbar with play/pause buttons
# 3. A menu bar (File, Edit, View, etc.)
```

Close Gazebo by clicking the X button or pressing Ctrl+C in the terminal.

**Expected output**: Gazebo GUI appears with empty world, then closes cleanly

### Step 3: Launch Gazebo from ROS 2

The preferred way to launch Gazebo in ROS 2 is using **launch files**. Try this:

```bash
# Launch Gazebo with an empty world
ros2 launch gazebo_ros gazebo.launch.py world:=empty.world

# In a new terminal, check what's running
ros2 node list

# You should see:
# /gazebo
```

**Expected output**: Gazebo window opens, `/gazebo` node appears in `ros2 node list`

## Understanding Gazebo Structure

When you launch Gazebo, several things happen:

1. **Gazebo Server** (`gzserver`) - Physics engine, sensor simulation (runs in background)
2. **Gazebo Client** (`gzclient`) - 3D visualization and user interface
3. **ROS 2 Bridge** - Topics for controlling robots and reading sensor data

This separation means you can run Gazebo headless (no GUI) on a server and still control it via ROS 2 topics.

## Common Gazebo Commands

### Within the Gazebo GUI

| Action | How |
|--------|-----|
| Play/Pause simulation | Click green play button (or Spacebar) |
| Reset simulation | Click reset button (circular arrow) |
| Quit | File → Exit or Ctrl+Q |
| Rotate view | Right-click + drag mouse |
| Zoom in/out | Scroll wheel |
| Pan view | Middle-click + drag |

### Via ROS 2 (Terminal)

```bash
# Pause the simulation
ros2 service call /gazebo/pause_physics std_srvs/srv/Empty

# Resume the simulation
ros2 service call /gazebo/unpause_physics std_srvs/srv/Empty

# Get simulation statistics
ros2 service call /gazebo/get_world_properties gazebo_msgs/srv/GetWorldProperties

# Delete a model from the world
ros2 service call /gazebo/delete_model gazebo_msgs/srv/DeleteModel "model_name: my_robot"
```

## Next Steps

Now that Gazebo is installed, we need to **describe a robot**. In the next chapter (Week 7), you'll learn URDF—the XML format that tells Gazebo what your robot looks like and how its joints move.

**Checklist for Week 6**:
- [ ] Gazebo installed via `ros-humble-gazebo-ros-pkgs`
- [ ] Gazebo opens and runs (`gazebo` command)
- [ ] Can launch from ROS 2 (`ros2 launch gazebo_ros gazebo.launch.py`)
- [ ] Can see `/gazebo` node in `ros2 node list`

**Time spent**: ~15 minutes setup + 10 minutes testing
