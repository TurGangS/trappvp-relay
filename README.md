# TrapPvP+ Relay Server

WebSocket relay server for broadcasting messages to all TrapPvP+ mod users.

## Deploy to Render.com (Free)

1. Push this folder to a GitHub repository
2. Go to [render.com](https://render.com) and sign up
3. Click **New** → **Web Service**
4. Connect your GitHub repo
5. Settings:
   - **Name**: `trappvp-relay`
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
6. Add **Environment Variable**:
   - Key: `ADMIN_KEY`
   - Value: Your secret key (make it random!)
7. Deploy!

Your URL will be: `wss://trappvp-relay.onrender.com`

## How It Works

- Mod clients connect to the relay server
- You (admin) send a broadcast with your secret key
- All connected clients see a title message + hear a sound

## Admin Commands (send as JSON)

```json
{
  "type": "BROADCAST",
  "key": "YOUR_SECRET_KEY",
  "text": "MERHABA!",
  "subtitle": "Alt yazı (opsiyonel)",
  "sound": "ENDER_DRAGON_GROWL",
  "color": "RED"
}
```

## Testing Locally

```bash
npm install
npm start
```

Server runs on `ws://localhost:8080`
