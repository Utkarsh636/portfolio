# FAK Log Analysis Report

## Summary

| Metric | Value |
| --- | --- |
| Total Requests | 2 |
| Malformed Lines | 0 |
| Total Bytes | 300 |
| Average Response Size | 150.00 bytes |
| Error Count | 1 |
| Error Rate | 50.00% |

## Time Analysis

| Metric | Value |
| --- | --- |
| Start Time | 2026-09-11T10:00:00+00:00 |
| End Time | 2026-09-11T10:01:00+00:00 |
| Duration (seconds) | 60.0 |
| Requests per Minute | 2.00 |
| Requests per Hour | 120.00 |

## Traffic

| Minute | Requests |
| --- | --- |
| 2026-09-11T10:00:00+00:00 | 1 |
| 2026-09-11T10:01:00+00:00 | 1 |

**Peak Traffic:** 1 requests at 2026-09-11T10:00:00+00:00

**Traffic Trend:** stable

## HTTP Methods

| Method | Count |
| --- | --- |
| GET | 1 |
| POST | 1 |

## Status Codes

| Status | Count |
| --- | --- |
| 200 | 1 |
| 401 | 1 |

### Status Classes

| Class | Count |
| --- | --- |
| 2xx | 1 |
| 4xx | 1 |

## Top IP Addresses

| IP Address | Requests |
| --- | --- |
| 192.0.2.10 | 1 |
| 192.0.2.11 | 1 |

## Top Requested Paths

| Path | Requests |
| --- | --- |
| / | 1 |
| /login | 1 |

## Error Hotspots

### By Path

| Path | Errors |
| --- | --- |
| /login | 1 |

### By IP

| IP Address | Errors |
| --- | --- |
| 192.0.2.11 | 1 |

### By Status Code

| Status | Count |
| --- | --- |
| 401 | 1 |

## Performance

Performance data unavailable.

## Statistical Anomalies

No statistical anomalies detected.

## Security Intelligence

### Authentication Failures by IP

| IP Address | Failures |
| --- | --- |
| 192.0.2.11 | 1 |

### Authentication Failures by Path

| Path | Failures |
| --- | --- |
| /login | 1 |

### Request Bursts

| IP Address | Timestamp | Requests |
| --- | --- | --- |
| 192.0.2.10 | 2026-09-11T10:00:00+00:00 | 1 |
| 192.0.2.11 | 2026-09-11T10:01:00+00:00 | 1 |

## Findings

| Severity | Category | Title | Message |
| --- | --- | --- | --- |
| HIGH | errors | High error rate | 50.00% of requests returned HTTP errors. |
