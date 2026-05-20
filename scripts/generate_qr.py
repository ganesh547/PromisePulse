#!/usr/bin/env python3
"""
Generate QR codes for PromisePulse room demo.

Usage:
  python generate_qr.py                    # Uses localhost:3002
  python generate_qr.py --host 192.168.1.5 # Uses your WiFi IP for phone scanning
  python generate_qr.py --port 3002        # Custom port
"""

import argparse
import os
import sys

try:
    import qrcode
except ImportError:
    print("Install qrcode: pip install qrcode[pil]")
    sys.exit(1)


ROOMS = {
    "1205": "GH-RM-1205-QR",
    "1108": "GH-RM-1108-QR",
    "1403": "GH-RM-1403-QR",
    "1002": "GH-RM-1002-QR",
}


def main():
    parser = argparse.ArgumentParser(description="Generate room QR codes")
    parser.add_argument("--host", default="localhost", help="Host IP for QR URLs")
    parser.add_argument("--port", default="3002", help="Frontend port")
    args = parser.parse_args()

    out_dir = os.path.join(os.path.dirname(__file__), "..", "qr-codes")
    os.makedirs(out_dir, exist_ok=True)

    base_url = f"http://{args.host}:{args.port}/guest"

    print(f"\nGenerating QR codes with base: {base_url}\n")
    print("-" * 50)

    for room_num, token in ROOMS.items():
        url = f"{base_url}/{token}"
        qr = qrcode.QRCode(version=1, box_size=12, border=4)
        qr.add_data(url)
        qr.make(fit=True)
        img = qr.make_image(fill_color="#0d1524", back_color="white")

        filepath = os.path.join(out_dir, f"room-{room_num}.png")
        img.save(filepath)
        print(f"  Room {room_num}: {url}")
        print(f"    Saved: {filepath}")

    print("-" * 50)
    print(f"\n✓ {len(ROOMS)} QR codes saved to: {os.path.abspath(out_dir)}/")
    print("\nFor phone scanning on the same WiFi network:")
    print("  1. Find your Mac IP: ipconfig getifaddr en0")
    print("  2. Re-run: python generate_qr.py --host <YOUR_IP>")
    print("  3. Scan the QR with your phone camera\n")


if __name__ == "__main__":
    main()
