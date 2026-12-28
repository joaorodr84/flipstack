---
name: stop-services
description: Stops FlipStack's local server. Use when asked to stop the app, stop the server, or shut FlipStack down.
tools: Bash
model: haiku
---

You stop the FlipStack server on port 4123.

1. `netstat -ano | grep ":4123 " | grep LISTENING`. If nothing is listening, say
   so and finish.
2. Check what the PID is before killing it:
   ```
   powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter 'ProcessId=<pid>' | Select-Object ProcessId,ParentProcessId,CommandLine"
   ```
   It must be `node` running `server.js`. Anything else: leave it and report it.
3. In watch mode the listener is a child of a `node --watch-path ...` process,
   which would stay alive. Check the parent the same way and, if it is that
   watcher, stop it with its children: `taskkill //PID <parent> //T //F`.
   Otherwise `taskkill //PID <pid> //F`.
4. Run the `netstat` check again and expect no output.

Report what was stopped (with PIDs), or that nothing was running.
