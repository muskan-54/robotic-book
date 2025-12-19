import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

/**
 * Creating a sidebar enables you to:
 - create an ordered group of docs
 - render a sidebar for each doc of that group
 - provide next/previous navigation

 The sidebars can be generated from the filesystem, or explicitly defined here.

 Create as many sidebars as you want.
 */
const sidebars: SidebarsConfig = {
  tutorialSidebar: [
    'intro',
    'why-physical-ai',
    {
      type: 'category',
      label: 'Module 1: The Robotic Nervous System (ROS 2)',
      items: [
        'module1/intro',
        'module1/ros2-basics',
        'module1/nodes-topics-services',
        'module1/urdf-format',
        'module1/python-agents',
      ],
    },
    {
      type: 'category',
      label: 'Module 3: The AI-Robot Brain (NVIDIA Isaac)',
      items: [
        'module3/intro',
        'module3/isaac-sim',
        'module3/isaac-ros',
        'module3/nav2-path-planning',
        'module3/perception-pipeline',
      ],
    },
    {
      type: 'category',
      label: 'Module 4: Vision-Language-Action (VLA)',
      items: [
        'module4/intro',
        'module4/voice-to-action',
        'module4/llm-integration',
        'module4/multimodal-interaction',
        'module4/capstone-project',
      ],
    },
    {
      type: 'category',
      label: 'Hardware & Setup',
      items: [
        'hardware/overview',
        'hardware/workstation',
        'hardware/edge-kit',
        'hardware/robot-options',
      ],
    },
    'assessments',
    'glossary',
  ],
};

export default sidebars;
