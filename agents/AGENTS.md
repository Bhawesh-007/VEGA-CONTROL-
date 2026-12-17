# Agent Instructions — VEGA-Patrol Frontend

## Scope / Priorities

- **Focus only on the frontend of the website** to enhance the user experience.
- **Do not focus on login and auth stuff currently.** Do not build login,
  signup, session, or authentication flows unless explicitly asked.
- **Do not focus on backend and connections currently.** Do not build
  backend APIs, databases, server logic, or hardware/wireless connection
  logic (BLE, LoRa, serial/UART/SPI/I2C) unless explicitly asked.
- For any data the frontend needs (sensor readings, checkpoint status,
  alerts), use mock/sample/display data in the frontend for now.

## Sensors to Focus On

Feature **all** of the following sensors mentioned in the VEGA-Patrol
report (`docs/57_file_PDF_File (2).pdf`). Every sensor below should be
represented in the frontend UX (live values, status, and trends where
appropriate):

1. **TCRT5000 (5-channel IR array)** — line-following / navigation position.
2. **HC-SR04 (ultrasonic sensor)** — obstacle distance ahead of the robot.
3. **BME280 (environmental sensor)** — air temperature, humidity, and
   pressure.
4. **MLX90614 (IR thermometer)** — surface temperature / hot spots on
   motors, panels, and pipes.
5. **MPU6050 (IMU)** — vibration (e.g. RMS vibration level).
6. **MQ-2 (smoke/gas sensor)** — smoke and combustible-gas level.
7. **IR flame sensor** — flame detection.
8. **Battery voltage (ADC monitoring)** — robot battery level / health.

## Frontend Direction

- Prioritize a clean, clear dashboard experience for inspecting the
  sensors above at each checkpoint.
- Surface severity clearly (e.g. Normal / Warning / Critical) per sensor
  and per checkpoint, without implementing the backend detection logic.
- Keep the UI responsive and easy to scan: live readings, status
  indicators, and simple trends/charts for the sensors listed above.
- Defer the HM-10 BLE module, SX1278 LoRa module, and SD-card logging
  shown in the report — these are connection/backend concerns.
