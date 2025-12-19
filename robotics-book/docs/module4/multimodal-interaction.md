---
sidebar_position: 4
title: Multi-Modal Interaction
---

# Multi-Modal Robot Interaction

## Beyond Just Voice

Humans interact through multiple modalities:
- **Voice**: Commands and questions
- **Vision**: What does the robot see?
- **Gesture**: Pointing, indicating objects
- **Context**: Location, time, prior interactions

Robots need to understand all of these simultaneously.

## Gesture Recognition

```python
import cv2
import mediapipe as mp

class GestureRecognizer(Node):
    def __init__(self):
        super().__init__('gesture_recognizer')

        self.mp_hands = mp.solutions.hands
        self.hands = self.mp_hands.Hands()

        self.gesture_pub = self.create_publisher(
            String,
            'robot/gestures_detected',
            10
        )

    def recognize_gestures(self, frame):
        """Detect hand gestures in video"""
        results = self.hands.process(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))

        if results.multi_hand_landmarks:
            for hand_landmarks in results.multi_hand_landmarks:
                gesture = self.classify_gesture(hand_landmarks)
                self.gesture_pub.publish(String(data=gesture))

    def classify_gesture(self, landmarks) -> str:
        """Classify hand gesture"""
        # Get key points
        thumb = landmarks[4]
        fingers = [landmarks[i] for i in [8, 12, 16, 20]]

        # Check if pointing (index up, others down)
        if fingers[0].y < thumb.y and all(f.y > thumb.y for f in fingers[1:]):
            return "POINTING"
        elif all(f.y < thumb.y for f in fingers):
            return "OPEN_HAND"
        elif all(f.y > thumb.y for f in fingers):
            return "FIST"

        return "UNKNOWN"
```

## Vision + Language

Combine vision with LLM understanding:

```python
class VisualQuestionAnswerer(Node):
    def __init__(self):
        super().__init__('vqa_node')

        self.client = anthropic.Anthropic()
        self.camera_sub = self.create_subscription(
            Image,
            'camera/image_raw',
            self.image_callback,
            10
        )

    def image_callback(self, msg: Image):
        """Process image with vision + language"""

        # Convert ROS image to OpenCV
        cv_image = self.bridge.imgmsg_to_cv2(msg)

        # Encode to base64
        import base64
        _, buffer = cv2.imencode('.jpg', cv_image)
        image_data = base64.standard_b64encode(buffer).decode("utf-8")

        # Ask Claude to understand the scene
        response = self.client.messages.create(
            model="claude-3-5-sonnet-20241022",
            max_tokens=200,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "image",
                            "source": {
                                "type": "base64",
                                "media_type": "image/jpeg",
                                "data": image_data,
                            },
                        },
                        {
                            "type": "text",
                            "text": "What objects are in this scene? What could a robot do here?"
                        }
                    ],
                }
            ],
        )

        analysis = response.content[0].text
        self.get_logger().info(f"Scene analysis: {analysis}")
```

## Emotion and Intent

```python
class EmotionallyIntelligentRobot(Node):
    def __init__(self):
        super().__init__('emotional_robot')

        self.client = anthropic.Anthropic()

        # Multi-modal inputs
        self.voice_sub = self.create_subscription(String, 'robot/voice', self.voice_cb, 10)
        self.gesture_sub = self.create_subscription(String, 'robot/gestures', self.gesture_cb, 10)

        self.voice_content = ""
        self.gesture_content = ""

    def voice_cb(self, msg):
        self.voice_content = msg.data

    def gesture_cb(self, msg):
        self.gesture_content = msg.data

    def understand_intent(self):
        """Understand human intent from all modalities"""

        prompt = f"""Analyze this interaction:
Voice: "{self.voice_content}"
Gesture: {self.gesture_content}

What is the human's:
1. Intent (what do they want?)
2. Emotional state (happy, frustrated, etc.)
3. Urgency (normal, urgent, casual?)

Respond as JSON:
{{"intent": "...", "emotion": "...", "urgency": "..."}}"""

        response = self.client.messages.create(
            model="claude-3-5-sonnet-20241022",
            max_tokens=200,
            messages=[{"role": "user", "content": prompt}]
        )

        import json
        analysis = json.loads(response.content[0].text)
        return analysis
```

---

**Next**: Build your capstone with [The Capstone Project](./capstone-project.md)
