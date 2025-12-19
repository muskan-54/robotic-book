---
sidebar_position: 2
title: Voice to Action
---

# Voice-to-Action with OpenAI Whisper

## Processing Voice Commands

The first step in natural interaction is **understanding what the human says**.

### OpenAI Whisper

Whisper is an open-source speech recognition model that:
- Works offline (no cloud dependency)
- Handles accents and background noise
- Runs on edge devices (Jetson Orin)
- Supports 99 languages

## Installation

```bash
pip install openai-whisper
# Or for edge deployment:
pip install whisper-jax  # For GPU acceleration on Jetson
```

## Real-Time Voice Command Node

```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
import whisper
import pyaudio
import numpy as np
import threading

class VoiceCommandNode(Node):
    def __init__(self):
        super().__init__('voice_command_node')

        # Load Whisper model
        self.model = whisper.load_model("base")  # or "tiny" for edge

        # Publisher for recognized text
        self.command_pub = self.create_publisher(
            String,
            'robot/voice_commands',
            10
        )

        # Start recording in background thread
        self.recording_thread = threading.Thread(target=self.record_and_transcribe)
        self.recording_thread.daemon = True
        self.recording_thread.start()

    def record_and_transcribe(self):
        """Continuously record and transcribe voice"""

        # PyAudio setup
        CHUNK = 1024
        FORMAT = pyaudio.paFloat32
        CHANNELS = 1
        RATE = 16000

        p = pyaudio.PyAudio()
        stream = p.open(
            format=FORMAT,
            channels=CHANNELS,
            rate=RATE,
            input=True,
            frames_per_buffer=CHUNK
        )

        print("Listening for commands...")

        while True:
            # Record 5-second audio chunk
            frames = []
            for _ in range(0, int(RATE / CHUNK * 5)):
                data = stream.read(CHUNK)
                frames.append(data)

            # Convert to numpy array
            audio_data = np.frombuffer(b''.join(frames), np.float32)

            # Transcribe with Whisper
            result = self.model.transcribe(audio_data)
            command_text = result["text"]

            if command_text.strip():
                self.get_logger().info(f"Heard: {command_text}")

                # Publish command
                msg = String()
                msg.data = command_text
                self.command_pub.publish(msg)

def main(args=None):
    rclpy.init(args=args)
    node = VoiceCommandNode()
    rclpy.spin(node)
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Key Features

- **Language Detection**: Automatically detects language
- **Timestamp Accuracy**: Word-level timing for sync with video
- **Speaker Diarization**: Can identify different speakers (with extensions)
- **Custom Vocabularies**: Boost accuracy for domain-specific terms

## Performance

| Model | Speed | Accuracy | Latency |
|-------|-------|----------|---------|
| tiny | Fast | 85% | < 100ms |
| base | Medium | 90% | 200ms |
| small | Slower | 92% | 500ms |
| medium | Slow | 94% | 1s |

Choose based on your edge hardware!

## Integration with ROS 2

```python
# Dedicated node for voice input
class RobotVoiceInterface(Node):
    def __init__(self):
        super().__init__('voice_interface')

        self.voice_sub = self.create_subscription(
            String,
            'robot/voice_commands',
            self.process_command,
            10
        )

        self.action_pub = self.create_publisher(
            String,
            'robot/task_commands',
            10
        )

    def process_command(self, msg):
        # Pre-process: remove filler words, normalize
        command = msg.data.lower()
        command = command.replace(" um ", " ").replace(" uh ", " ")

        self.get_logger().info(f"Processing: {command}")

        # Send to LLM for interpretation
        # (See next lesson)
```

## Edge Deployment

For real-time processing on Jetson Orin:

```python
# Use TensorRT optimized version
import whisper_jax

model = whisper_jax.load_model("base", backend="jax")
# Runs 5x faster than default
```

---

**Next**: [LLM Integration](./llm-integration.md) - Understand what the voice commands mean
