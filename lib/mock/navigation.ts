/**
 * Mock navigation-sensor state for the dashboard.
 * TCRT5000 (5-channel IR array) and HC-SR04 (ultrasonic) are represented
 * in RobotStatusPill / CheckpointTrack instead of KPI cards (WEBSITE_DESIGN.md).
 */
export const navigationStatus = {
  lineSensor: "TCRT5000",
  lineStatus: "tracking" as const,
  obstacleSensor: "HC-SR04",
  obstacleCm: 42,
};
