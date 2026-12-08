# RADIUS Service Portal

Prototype of a central service portal for RADIUS solar inverters (Rishabh Instruments Limited).

- Product registration by channel partners, EPCs and sales engineers
- Complaint registration by end customers, EPCs, channel partners, sales and service engineers
- Service flow: call by engineer → site visit → engineer feedback → factory repair or advance replacement → resolved and rated
- Live dashboard of sample units placed at channel partners (not visible to EPCs or end customers)
- Role-based logins: Admin, Sales Engineer, Service Engineer, Channel Partner, EPC, End Customer (OTP)
- Profile page for every user

## Sample logins
Select a role on the sign-in page; the sample ID and password fill in automatically.
End customer OTP: `123456`.

## Shared data
Data is saved for all users through `api/state.js`, using Upstash Redis.
In Vercel: **Storage → Marketplace → Upstash for Redis → Connect to this project**, then redeploy.
Without it, each browser keeps its own copy.
