<div align="center">

<img src="docs/images/cover.webp" width="100%" alt="SellPoint Socket Service cover with a sample of its code">

# SellPoint Socket Service

**Socket.IO service behind SellPoint's real-time chat and notifications**

<img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js">
<img src="https://img.shields.io/badge/Socket.IO-010101?style=flat-square&logo=socketdotio&logoColor=white" alt="Socket.IO">
<img src="https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white" alt="Express">
<img src="https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB">

<a href="https://github.com/imamhossenbu/sellpoint-frontend"><b>sellpoint-frontend</b></a> &nbsp;·&nbsp; <a href="https://github.com/imamhossenbu/sellpoint-server"><b>sellpoint-server</b></a>

</div>

---

## The app it powers

Screens from the SellPoint web app, which uses this API.

<table>
<tr>
<td width="50%"><img src="docs/images/screen-1.webp" alt="SellPoint listings"><br><sub>SellPoint listings</sub></td>
<td width="50%"><img src="docs/images/screen-2.webp" alt="SellPoint home page"><br><sub>SellPoint home page</sub></td>
</tr>
</table>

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
