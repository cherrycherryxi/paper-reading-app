"""Check actual HTTP framing, including the absence of a HEAD response body."""
import json
import socket
import threading
import unittest
from http.server import HTTPServer

from app_server import Handler


class HealthProbeTest(unittest.TestCase):
    def test_health_head(self):
        with HTTPServer(("127.0.0.1", 0), Handler) as server:
            thread = threading.Thread(target=server.serve_forever, args=(0.02,), daemon=True)
            thread.start()
            try:
                def request(method, path):
                    with socket.create_connection(server.server_address, timeout=3) as client:
                        client.sendall(f"{method} {path} HTTP/1.0\r\nHost: localhost\r\n\r\n".encode())
                        with client.makefile("rb") as stream:
                            return stream.read().split(b"\r\n\r\n", 1)

                headers, body = request("GET", "/api/health")
                self.assertTrue(json.loads(body)["ok"])
                for path in ("/api/health", "/api/health?probe=1"):
                    head, empty = request("HEAD", path)
                    self.assertIn(b" 200 ", head)
                    self.assertIn(b"Content-Type: application/json", head)
                    self.assertIn(f"Content-Length: {len(body)}".encode(), head)
                    self.assertEqual(empty, b"")
                other, empty = request("HEAD", "/api/session")
                self.assertIn(b" 501 ", other)
                self.assertEqual(empty, b"")
            finally:
                server.shutdown()
                thread.join()
