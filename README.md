# SellPoint Socket Service

Socket.IO service behind SellPoint's real-time chat and notifications. Node.js, Express and MongoDB.

## Features

- Send, edit and delete chat messages in real time
- Notifications
- JWT-protected connections

## Tech stack

Node.js, Express, Socket.IO, MongoDB (Mongoose)

## Run locally

```bash
git clone https://github.com/imamhossenbu/sellpoint-socket.git
cd sellpoint-socket
npm install
```

Create a `.env` file with your own values:

```env
PORT=
MONGODB_URI=
JWT_SECRET=
CLIENT_ORIGINS=
BROADCAST_KEY=
```

Then start it:

```bash
npm run dev
```

## Related repositories

- [sellpoint-frontend](https://github.com/imamhossenbu/sellpoint-frontend): Web app for SellPoint, a paid real-estate classifieds platform with real-time chat, seller plans and an admin dashboard. Built with Next.js.
- [sellpoint-server](https://github.com/imamhossenbu/sellpoint-server): REST API for SellPoint, a paid real-estate classifieds platform: listings, subscriptions, SSLCommerz payments and chat. Express and MongoDB.
