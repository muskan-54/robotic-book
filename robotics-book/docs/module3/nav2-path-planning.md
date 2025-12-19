---
sidebar_position: 4
title: Nav2 Path Planning
---

# Nav2: Navigation 2 for Humanoid Path Planning

## What is Nav2?

Nav2 is ROS 2's navigation stack for autonomous robots. It handles:

- **Path Planning**: Compute collision-free paths
- **Obstacle Avoidance**: React to dynamic obstacles
- **Localization**: Combine SLAM + sensor fusion
- **Behavior Trees**: Complex navigation behaviors

## Humanoid-Specific Considerations

Unlike wheeled robots, humanoids have unique constraints:

1. **Bipedal Stability**: Must maintain center of mass
2. **Gait Constraints**: Different costs for different directions
3. **Footprint Dynamics**: Changes shape as it walks

## Basic Nav2 Launch

```bash
ros2 launch nav2_bringup navigation_launch.py use_sim_time:=true
```

## Custom Costmap for Humanoids

```yaml
# nav2_params.yaml
global_costmap:
  global_costmap:
    resolution: 0.1
    plugins: ["static_layer", "obstacle_layer", "inflation_layer"]
    
    static_layer:
      map_subscribe_transient_local: True
    
    obstacle_layer:
      enabled: True
      observation_sources: lidar
      lidar:
        topic: /scan
        
    inflation_layer:
      enabled: True
      inflation_radius: 0.3  # Humanoid footprint
```

## Custom Planner for Bipedal Motion

```python
class HumanoidPlanner(PlannerPlugin):
    def plan(self, start, goal, planner_context):
        # Custom cost function considering:
        # - Stability regions
        # - Joint limits
        # - Gait efficiency
        
        path = compute_stable_path(start, goal)
        return path
```

---

**Next**: [Perception Pipeline](./perception-pipeline.md)
