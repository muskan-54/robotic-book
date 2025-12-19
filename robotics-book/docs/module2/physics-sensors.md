# Week 8: Physics Simulation and Sensors

## Realistic Physics in Gazebo

Gazebo simulates **real-world physics**. Without physics simulation, robots would float and collide through walls. With it, they obey gravity, friction, and momentum—just like physical robots.

### Gravity

By default, Gazebo applies **Earth gravity** (9.81 m/s²) downward. You can change this in world files:

```xml
<!-- In a .world file -->
<world name="default">
  <!-- Set gravity to Earth normal -->
  <gravity>0 0 -9.81</gravity>

  <!-- Or simulate Mars (less gravity) -->
  <!-- <gravity>0 0 -3.71</gravity> -->

  <!-- Ground plane -->
  <include>
    <uri>model://ground_plane</uri>
  </include>
</world>
```

When you launch Gazebo, objects fall due to gravity:

```bash
# Launch with default gravity (Earth)
ros2 launch gazebo_ros gazebo.launch.py world:=default.world
```

**What happens**: A robot placed in Gazebo will fall until it touches the ground, then settle due to friction.

### Friction and Contact

When two objects collide, **friction** determines whether they stick or slide:

In URDF, friction is defined per link:

```xml
<link name="wheel">
  <collision>
    <geometry>
      <sphere radius="0.1"/>
    </geometry>
    <!-- High friction: wheel grips ground -->
    <friction value="1.0"/>
    <!-- Low friction: wheel slides -->
    <!-- <friction value="0.1"/> -->
  </collision>
</link>
```

**High friction** (1.0): Wheel grips; robot can walk without slipping
**Low friction** (0.1): Wheel slides; robot might slip on wet surfaces

### Joint Friction (Damping)

Joints also have friction, which slows motion:

```xml
<joint name="shoulder" type="revolute">
  <parent link="torso"/>
  <child link="arm"/>
  <axis xyz="0 0 1"/>
  <limit lower="-1.57" upper="1.57" effort="10" velocity="1"/>
  <!-- Friction at this joint -->
  <friction value="0.1"/>
  <!-- Damping (optional, 0.0 = none) -->
  <dynamics damping="0.1" friction="0.1"/>
</joint>
```

**Effect**: Without damping, joints swing wildly. With damping, motion smooths and settles.

## Sensors in Gazebo

Gazebo simulates **realistic sensor data**. When you attach a camera to your robot, it produces realistic images (with textures, lighting, occlusion). A LiDAR produces point clouds just like a real sensor.

### Camera Sensor

A simulated camera produces RGB images:

```xml
<link name="camera_link">
  <visual>
    <geometry>
      <box size="0.05 0.05 0.05"/>
    </geometry>
  </visual>
  <sensor name="camera" type="camera">
    <camera>
      <!-- Resolution: 640x480 pixels -->
      <image>
        <width>640</width>
        <height>480</height>
      </image>
      <!-- Field of view -->
      <clip>
        <near>0.1</near>  <!-- 10 cm minimum distance -->
        <far>100</far>    <!-- 100 m maximum distance -->
      </clip>
    </camera>
    <!-- Publish to ROS 2 topic -->
    <plugin name="camera_plugin" filename="libgazebo_ros_camera.so">
      <ros>
        <namespace>robot</namespace>
        <remapping>~/image_raw:=camera_image</remapping>
      </ros>
    </plugin>
  </sensor>
</link>
```

**Published topics**:
- `/robot/camera_image` - Raw camera image (ROS 2 sensor_msgs/Image)
- `/robot/camera_info` - Camera calibration info

**How to use it**:
```bash
# In one terminal: run Gazebo with robot
ros2 launch gazebo_ros gazebo.launch.py

# In another terminal: see camera topics
ros2 topic list | grep camera
ros2 topic echo /robot/camera_image
```

### LiDAR Sensor

A LiDAR (laser scanner) produces a **point cloud**—thousands of (x, y, z) points showing distance to nearby objects:

```xml
<link name="lidar_link">
  <sensor name="lidar" type="ray">
    <ray>
      <!-- Scanning pattern -->
      <scan>
        <horizontal>
          <!-- 360° horizontal scan -->
          <samples>720</samples>
          <resolution>1.0</resolution>
          <min_angle>0</min_angle>
          <max_angle>6.283</max_angle>
        </horizontal>
        <vertical>
          <!-- 32 vertical beams (typical LiDAR) -->
          <samples>32</samples>
          <resolution>1.0</resolution>
          <min_angle>-0.261</min_angle>
          <max_angle>0.261</max_angle>
        </vertical>
      </scan>
      <!-- Range: 0.1 to 100 meters -->
      <range>
        <min>0.1</min>
        <max>100</max>
      </range>
    </ray>
    <!-- Publish to ROS 2 -->
    <plugin name="lidar_plugin" filename="libgazebo_ros_ray_sensor.so">
      <ros>
        <remapping>~/out:=scan</remapping>
      </ros>
    </plugin>
  </sensor>
</link>
```

**Published topics**:
- `/scan` - LaserScan message (angle/range pairs)

**How to visualize**:
```bash
# In RViz2, subscribe to /scan and see the laser points
ros2 run rviz2 rviz2
# Add LaserScan visualization with topic /scan
```

### IMU Sensor

An **IMU** (Inertial Measurement Unit) measures acceleration and rotation:

```xml
<link name="imu_link">
  <sensor name="imu" type="imu">
    <plugin name="imu_plugin" filename="libgazebo_ros_imu_sensor.so">
      <ros>
        <namespace>/robot</namespace>
        <argument name:="sensor_name">imu</argument>
        <remapping>~/out:=imu/data</remapping>
      </ros>
    </plugin>
  </sensor>
</link>
```

**Published topics**:
- `/robot/imu/data` - Accelerometer + gyroscope data

## Complete Example: Robot with Sensors

Here's a full URDF with camera, LiDAR, and IMU:

```xml
<?xml version="1.0"?>
<robot name="sensed_robot">
  <!-- Main body -->
  <link name="base_link">
    <visual>
      <geometry>
        <box size="0.2 0.2 0.3"/>
      </geometry>
      <material name="blue">
        <color rgba="0 0 1 1"/>
      </material>
    </visual>
    <inertial>
      <mass value="5"/>
      <inertia ixx="0.1" ixy="0" ixz="0" iyy="0.1" iyz="0" izz="0.08"/>
    </inertial>
  </link>

  <!-- Camera link -->
  <link name="camera_link">
    <visual>
      <geometry>
        <box size="0.05 0.05 0.05"/>
      </geometry>
      <material name="black">
        <color rgba="0 0 0 1"/>
      </material>
    </visual>
  </link>

  <!-- Camera joint (fixed to body) -->
  <joint name="camera_joint" type="fixed">
    <parent link="base_link"/>
    <child link="camera_link"/>
    <origin xyz="0.1 0 0.1" rpy="0 0 0"/>
  </joint>

  <!-- LiDAR link -->
  <link name="lidar_link">
    <visual>
      <geometry>
        <cylinder length="0.05" radius="0.04"/>
      </geometry>
      <material name="red">
        <color rgba="1 0 0 1"/>
      </material>
    </visual>
  </link>

  <!-- LiDAR joint (fixed to top) -->
  <joint name="lidar_joint" type="fixed">
    <parent link="base_link"/>
    <child link="lidar_link"/>
    <origin xyz="0 0 0.2" rpy="0 0 0"/>
  </joint>

  <!-- IMU link -->
  <link name="imu_link"/>

  <!-- IMU joint (fixed to body) -->
  <joint name="imu_joint" type="fixed">
    <parent link="base_link"/>
    <child link="imu_link"/>
  </joint>
</robot>
```

When you launch this robot in Gazebo, all sensors automatically start publishing data to ROS 2 topics.

## Testing Sensors in Gazebo

```bash
# Launch robot with sensors
gazebo sensed_robot.urdf

# In another terminal, see what sensors are running
ros2 topic list

# You'll see:
# /camera_info
# /image_raw
# /scan
# /imu/data
# /clock (simulation time)

# Read camera image metadata
ros2 topic echo /camera_info

# Read LiDAR scan
ros2 topic echo /scan --once

# Read IMU acceleration
ros2 topic echo /imu/data --once
```

## Practical Exercise

**Goal**: Create a robot with a camera, simulate gravity, and verify the camera produces output.

**Steps**:

1. **Create a URDF file** (`my_sensed_robot.urdf`) with:
   - A base link (box or cylinder)
   - A camera link attached to the front
   - A LiDAR link on top
   - An IMU link in the center

2. **Launch in Gazebo**:
   ```bash
   gazebo -u my_sensed_robot.urdf
   ```

3. **Verify gravity**:
   - Robot should fall and settle on ground plane
   - IMU should measure acceleration while falling

4. **Check sensor output**:
   ```bash
   ros2 topic echo /image_raw --once
   ros2 topic echo /scan --once
   ros2 topic echo /imu/data --once
   ```

5. **Apply force via ROS 2**:
   ```bash
   # Publish a force to the robot's base_link
   ros2 topic pub /gazebo/apply_wrench geometry_msgs/WrenchStamped \
     "{header: {stamp: {sec: 0, nanosec: 0}, frame_id: 'base_link'}, \
       wrench: {force: {x: 10, y: 0, z: 0}, torque: {x: 0, y: 0, z: 0}}}"
   ```

6. **Watch the robot**:
   - It should accelerate in Gazebo
   - Camera image should show motion (if background moves)
   - LiDAR scan should change (different points visible)

## Checklist for Week 8

- [ ] Understand how gravity works in Gazebo
- [ ] Know friction affects motion (sliding vs. gripping)
- [ ] Can define a camera sensor in URDF
- [ ] Can define a LiDAR sensor in URDF
- [ ] Can define an IMU sensor in URDF
- [ ] Can visualize sensor data in ROS 2 topics
- [ ] Can apply forces to robots via ROS 2 services

**Time spent**: ~2 hours reading + 2 hours testing sensors

---

## Summary: Module 2 Complete

You now understand:
1. ✅ How to **install and run Gazebo**
2. ✅ How to **describe robots in URDF** (links, joints, geometry)
3. ✅ How **physics simulation** works (gravity, friction, contact)
4. ✅ How to **simulate sensors** (camera, LiDAR, IMU)
5. ✅ How to **control robots via ROS 2** topics and services

**Next module**: Module 3 (NVIDIA Isaac) teaches you AI-powered perception. You'll use the sensors you learned about here to detect objects and navigate.
