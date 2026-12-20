ProcessPilot Frontend

1. Copy the src/ folder into your existing ~/processpilot/frontend/src folder.
2. Copy .env.example to .env and set VITE_API_BASE_URL to your FastAPI host.
3. From ~/processpilot/frontend run:
   npm install
   npm run dev -- --host 0.0.0.0
4. Open http://YOUR_EC2_PUBLIC_IP:5173

API endpoints used:
GET  /api/system/health
GET  /api/processes
GET  /api/process-tree
POST /api/scheduler/fcfs
POST /api/scheduler/sjf
POST /api/scheduler/round-robin
POST /api/memory/fifo
POST /api/memory/lru
POST /api/deadlock/bankers
POST /api/deadlock/detection

Notes:
- Scheduling FCFS/SJF request body is a JSON array of {pid, arrival_time, burst_time}.
- Round Robin is sent as {processes: [...], time_quantum: number}. If your backend uses a different key, update Scheduling.run() in src/App.jsx.
- Banker's request uses {available, allocation, maximum}; detection uses {available, allocation, request}.
- FastAPI must allow the frontend origin via CORSMiddleware.
