"""Regression contract for the consolidated read-only cloud workflow."""
import unittest
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
class CodexCloudScheduledTests(unittest.TestCase):
    def test_cloud_policy_is_fail_closed(self):
        source=(ROOT/".agents/skills/nightly-product-agents/SKILL.md").read_text()
        for text in ("Never push or merge `main`","manual canary only","read-only planning",
                     "separately scoped non-admin credential","one draft PR","validate-agent-diff.py",
                     "Never merge it","no direct","no commits"):
            self.assertIn(text.lower(),source.lower())
        self.assertNotIn("push directly to `feature/agent`",source)
