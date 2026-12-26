#!/usr/bin/env python3
"""Merge one or more JUnit XML files (given as glob patterns) into a single
<testsuites> document on stdout. Test-case <properties> (e.g. Xray's test_key)
are preserved, so Xray still links results to existing Test issues."""
import sys, glob
import xml.etree.ElementTree as ET

patterns = sys.argv[1:]
paths = []
for p in patterns:
    paths.extend(sorted(glob.glob(p, recursive=True)))

root = ET.Element("testsuites")
found = 0
for path in paths:
    try:
        tree = ET.parse(path)
    except ET.ParseError as e:
        sys.stderr.write(f"skip {path}: {e}\n")
        continue
    r = tree.getroot()
    suites = [r] if r.tag == "testsuite" else r.findall(".//testsuite")
    for s in suites:
        root.append(s)
        found += 1

if found == 0:
    sys.stderr.write("no <testsuite> elements found in: " + ", ".join(paths) + "\n")
    sys.exit(2)

sys.stdout.write(ET.tostring(root, encoding="unicode"))
sys.stderr.write(f"merged {found} testsuite(s) from {len(paths)} file(s)\n")
