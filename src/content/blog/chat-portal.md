---
title: 'A private chat for developers, where the server can’t read the messages'
date: 2026-12-26
summary: 'Chat portal is a one-on-one chat made for sharing code. Messages and files are encrypted in the browser, so the server only stores what it cannot read. The goal, how it works, what it is built with, and its limits.'
tags:
  - security
  - encryption
  - architecture
  - projects
draft: false
---

Developers paste code, logs and screenshots into chats all day. Some of it shouldn't be readable by whoever runs the chat.

**[Chat portal](https://chat.program-il.com)** is a small web chat built around that. You talk one on one and share code, pictures and text files, and everything is encrypted in your browser before it's sent. The server passes it on and stores it, but can't read it.

![A chat on a computer with made-up data: an urgent message, a picture of a graph, a code block with a Copy button and an attached patch file](/images/blog/chat-portal/chat.webp)

## The goal

A chat that suits the way developers talk, and that keeps what they say to themselves. Today a chat is between two people. The larger goal is many developers in one chat, each in their own language. Group chats are the next phase, and they aren't built yet.

## What it does

- **Code blocks.** Pick a language and paste. The code arrives with colours and a Copy button.
- **Images and text files.** Up to 5 in a message, by button, paste or drop. Images are redrawn before sending, which removes hidden details such as the location.
- **Important and urgent.** A message can be marked, and the mark is encrypted too.
- **A colour for each chat**, so it's harder to write to the wrong person.
- **English and Hebrew**, with a proper right-to-left layout. Spanish and Russian are planned.
- **Nothing to install.** It opens in the browser, on a computer or a phone, in light or dark.

![Two phone screens with made-up data: a chat in dark colours, and a chat in Hebrew laid out from right to left](/images/blog/chat-portal/phones.webp)

*The people and messages in the screenshots are made up.*

## How it works

```
Your browser encrypts
(has the key)
        │
        ▼
Server stores and forwards
(has no key)
        │
        ▼
Their browser decrypts
(has the key)
```

1. **You create an account.** Your browser makes your keys. Your password never leaves it: the server gets a different value, worked out from the password, that's only good for signing in.
2. **You send someone your personal link.** They open it and ask to chat. Nobody can write to you until you approve.
3. **You chat.** Each browser combines its own private key with the other person's public key, and both arrive at the same chat key. The server never has it.
4. **You can check.** Both sides see the same 60-digit safety number. Compare it on a call, and you know nobody swapped the keys on the way.

The link does more than it seems. It carries a fingerprint of your key after the `#` sign, and browsers don't send that part to the server. So the server can't quietly hand your friend a different key.

## How it's built

- **Page:** Preact, Vite and TypeScript. Small, and quick to load.
- **Encryption:** the browser's own WebCrypto, with ECDH P-256, AES-256-GCM and PBKDF2. There's no crypto library to trust or update.
- **Sign-in:** a password or a passkey. A passkey can open your messages without typing a password.
- **Server:** Node.js, Fastify and WebSocket. One process that's easy to run.
- **Storage:** SQLite and a folder of encrypted files. There's no database server to look after.
- **Running it:** Docker, Kubernetes or plain Node.

There are about 250 unit tests, and 55 tests that use the chat in a real browser. One check before a release found a good bug: if the server restarted at the wrong moment, a message was marked "Not sent" and stayed that way. Now it's sent again by itself.

## What it doesn't protect

Encrypted chats are often sold with big promises, so here are the limits:

- **The server still knows who talks to whom, and when.** It also sees nicknames and the sizes of messages and files.
- **You trust the site to send honest code to your browser.** If the server were hacked, it could send a page that steals keys. That's true of any encrypted chat that runs as a web page.
- **A forgotten password can't be reset.** Without a passkey, the messages are gone.
- **Someone who gets your password can read old messages too.**
- **Nobody outside has reviewed the security yet.**

The site has a longer explanation at [How it works](https://chat.program-il.com/how-it-works).

## Trying it

Joining is by invitation for now: either a link from someone who's already in, or a sign-up code from me. The first page and the explanation are open to everyone.
