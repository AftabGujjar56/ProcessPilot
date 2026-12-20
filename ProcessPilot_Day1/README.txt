ProcessPilot - Day 1 backend

Upload the backend folder to ~/processpilot/ on your EC2 server.
Keep the folder structure exactly as shown.

On EC2:
1. cd ~/processpilot/backend
2. source venv/bin/activate
3. pip install -r requirements.txt
4. uvicorn main:app --host 0.0.0.0 --port 8000

Test in your browser (replace YOUR_EC2_PUBLIC_IP):
- http://YOUR_EC2_PUBLIC_IP:8000/
- http://YOUR_EC2_PUBLIC_IP:8000/api/processes
- http://YOUR_EC2_PUBLIC_IP:8000/api/system
- http://YOUR_EC2_PUBLIC_IP:8000/docs

Security:
- Restrict inbound TCP port 8000 in the EC2 security group to your own IP.
- Do not run this development API as root.
- Initial per-process CPU readings may be 0.0 until psutil has sampled processes.
