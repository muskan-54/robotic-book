#!/usr/bin/env python3
"""Test if the new API SDK works"""

import os
from dotenv import load_dotenv
from google.genai import Client

# Load .env
load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    print("ERROR: GEMINI_API_KEY not found in .env")
    exit(1)

print(f"Testing API key: {api_key[:10]}...")

try:
    # Create client with the new SDK
    client = Client(api_key=api_key)

    # Try to generate content
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents="Hello, test"
    )

    print("SUCCESS: API key is valid and working!")
    print(f"Response: {response.text[:100]}...")

except Exception as e:
    print(f"ERROR: {str(e)}")
    print("\nFull error:")
    import traceback
    traceback.print_exc()
    exit(1)
