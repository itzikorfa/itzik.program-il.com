---
title: 'Meet Salsal: a shopping list for families and caregivers'
date: 2026-12-25
summary: 'Salsal connects a caregiver at home with the family that does the shopping, in four languages. What it does, how a list becomes an order, how to open a home for your family, and how it is built on AWS.'
tags:
  - aws
  - serverless
  - architecture
  - projects
draft: false
---

When someone in the family is looked after at home, the caregiver knows what's missing in the kitchen and the family does the shopping. In between there are phone calls, photos of handwritten notes and messages that get lost, often between people who don't share a first language.

**[Salsal](https://salsal.program-il.com)** is a small web app for exactly that. The name comes from *sal*, Hebrew for basket.

## What it does

The caregiver ticks what's needed, adds a quantity or a note, and sends the list. The family gets an email, marks each item as **ordered** and then **supplied**, and closes the order. Whatever didn't arrive goes back to the top of the list, so nobody has to remember it.

![Two phone screens with demo data: a grocery list with two items ticked and a Send button, and the family's view of an order with ordered and supplied marks and prices](/images/blog/salsal/list-and-history.webp)

- **Four languages.** English, Hebrew, Hindi and Malayalam. Everyone sees the list in their own language, and notes are translated automatically with the original beside them.
- **Medicines, kept apart.** The family keeps a separate medicines list with its own orders. Names and dose notes are shown exactly as typed and are never translated.
- **Prices for the family only.** The family can write what each item cost. The caregiver never receives prices.
- **Made for a phone.** There's nothing to install: it opens in the browser, with big buttons and the tabs near your thumb.

![Two phone screens with demo data: the medicines list with an Add medicine button, and the grocery list in Hebrew, laid out from right to left](/images/blog/salsal/medicines-and-hebrew.webp)

*All the screenshots show a demo home with made-up data.*

## Who's who in a home

Each family has its own **household**: one home's list, people and history. Everyone in it has one of three roles.

- **Owner:** whoever created the home. Can do everything an admin can, plus download the data or delete the home.
- **Admin:** the rest of the family. Handles orders and prices, edits the items and medicines, and invites people.
- **House Hero:** the caregiver. Fills in lists and sends them.

## From a list to a closed order

```
House Hero sends a list
        │
        ▼
Family gets an email
        │
        ▼
Family marks items Ordered
        │
        ▼
Items arrive: marked Supplied
        │
        ▼
Family closes the order
        │
        ▼
Missing items wait for
the next list
```

1. **The House Hero sends a list.** Until the family marks something on it, they can still change it.
2. **The family decides.** Sending a list doesn't buy anything. The family goes over it, can change quantities or add and remove items, and marks what they've really ordered. That mark is the approval: item by item, or all at once. Once it's there, the House Hero can no longer change that order.
3. **The items arrive.** The family marks them as supplied, and can write down what each one cost.
4. **The family closes the order.** If something is missing, Salsal shows what before closing. Those items wait under "Not supplied" at the top of the List page, and one tap adds them to the next list.

Closed orders stay in the history and can be reopened. Salsal doesn't connect to a shop or take payments. The family buys wherever it always does.

## How invitations work

The owner or an admin opens **Manage → People**, types an email address and picks a role: House Hero or Admin.

- **New to Salsal?** They get an email with a temporary password, and choose their own when they first sign in.
- **Already have an account?** They get an email telling them about the invitation.

Either way, nobody is added without agreeing: they sign in and tap **Join** or **Decline**. An invitation works only for the address it was sent to, lasts 14 days, and can be cancelled or sent again. Invited people don't need a code.

![Two phone screens with demo data: the form that creates a household, with its name, starting items and sign-up code, and the People panel with members and a pending invitation](/images/blog/salsal/create-and-invite.webp)

## How it's built

There is no server to patch. Everything runs on AWS services that work only when someone uses the app:

```
             you (phone browser)
              │              │
         the page        the data
              │              │
        CloudFront      API Gateway ◄── Cognito (sign-in)
              │              │
         S3 (private)     Lambda (Node.js)
                             │
             ┌───────────────┼───────────────┐
         DynamoDB           SES          Translate
          (data)          (email)         (notes)
```

| Service | What it does here | Why this one |
|---|---|---|
| **S3 + CloudFront** | Serves the page over HTTPS | The whole app is one HTML file, so there's nothing to run |
| **Cognito** | Sign-in, passwords and email codes | I'd rather not store passwords myself |
| **API Gateway + Lambda** | One Node.js function answers every request | Runs only when called |
| **DynamoDB** | Homes, lists and orders in a single table | Pay per request, and it can be restored to an earlier moment |
| **SES** | Emails the family when a list is sent | It was already set up for this domain |
| **Amazon Translate** | Translates the caregiver's notes | One call for each language, no model to run |
| **CloudFormation (SAM)** | Creates everything above from one file | One command deploys an update |

**Plain JavaScript, no framework.** The page is a single file with no build step, and the languages and right-to-left layout live inside it. For an app this size, that's less to load and less to keep up to date.

## Keeping families apart

One installation serves many families, so the most important rule is that **no family can ever see another family's data**. Three things guard it:

1. Every request to a home's data first checks that you're a member of that home, and what your role is. The browser's word is never enough.
2. The server builds every database key itself and ties it to that one home, so a request can't reach into another.
3. An automated test goes through every one of these API routes and tries to get in from outside.

**Medicines get extra care**, because they're health information. Alerts about them say only how many items were ordered and link to the app. The names never appear in the email or in the logs.

## Testing

There are more than 200 server tests and about 160 browser tests, and the browser tests run in the engines behind Chrome, Safari and Firefox. They earned their place. One test that failed only now and then turned out to be a real bug: if you typed a price and then pressed a button slowly, the press could get lost.

## Trade-offs I accepted

- **Joining is by code only.** That keeps the app small and the costs predictable.
- **Email alerts, not text messages.** SMS is built in but turned off, because it costs much more.
- **Automatic translation isn't perfect.** That's why the original text always stays beside it.

## Want a home for your family?

New homes open with a personal code from me. Here's the whole process:

1. **[Write to me](mailto:hi@program-il.com?subject=Salsal)** and tell me a little about what you need. Please leave out medical details. I'll reply with a code for your family.
2. Open **[salsal.program-il.com](https://salsal.program-il.com)** and tap **New here? Create an account**. Fill in your email, name, a password and the code.
3. **Confirm your email** with the code that arrives in your inbox (look in the spam folder too), then sign in.
4. **Create your household.** Give it a name, such as "Grandma's home", and pick the starting items: *Basic groceries*, *Elderly parent at home* or *Empty*. Enter the code from me once more.
5. **Invite the others** under **Manage → People**: the caregiver as House Hero, the rest of the family as Admin.
6. **Choose who gets alerts** under **Manage → Who gets alerts**. You're on that list already. Anyone you add gets a code by email to turn their alerts on.
7. **Make the list yours.** Under **Manage**, change the items to what your home really uses, and add medicines if you need them.

That's it. The caregiver signs in, taps **Join**, and can send the first list.
