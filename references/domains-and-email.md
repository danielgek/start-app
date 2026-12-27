# Domains and email on Cloudflare

Facts from Cloudflare's docs, December 2026. Find a command with `npx cf cli search "<task>"`, and read its `--help` before you run it. For code, use the `cloudflare-email-service` skill.

Do this early: login works with a code by email, so without a domain and email nobody can log in to production.

## 1. Get the domain

```bash
npx cf registrar registrations check <name>.com <name>.app
```

This asks the registry and gives the price. It buys nothing. Show the user the free names with the first price and the renewal price.

**Buying costs money and cannot be undone.** Let the user buy it in the dashboard (Domains > Register), or run `npx cf registrar registrations create` only after a clear yes to this exact name and price.

- Cloudflare does not sell every ending, and no names with letters like "ü" or "ç".
- After the purchase, the user must click the link in the email that checks their address. Without it, the domain stops working.
- Bought somewhere else? Add it to Cloudflare as a zone and change the nameservers at the seller. If it has a website or email already, copy all DNS records first.

**Done when** `npx cf zones list` shows the domain as active.

## 2. Addresses of the app

| Address | What | When |
| --- | --- | --- |
| `<domain>` | The web app, or the public site of a mobile app | Always |
| `app.<domain>` | Server of a mobile app | Mobile |
| `admin.<domain>` | Back office | Only when there is one |
| `www.<domain>` | Redirect to `<domain>` | Always |

Put the address in `domains: ['...']` in `cloudflare.config.ts` and deploy. Cloudflare makes the DNS record and the certificate. An old CNAME record on the same address blocks this: look at what it does before you remove it. Set `BETTER_AUTH_URL` to the same address, with `https://`.

## 3. Send email

For login codes and other messages that a user causes. Newsletters are not allowed here.

1. **Plan.** Sending to all people needs the Workers Paid plan. The free plan sends only to addresses that you verified, so real users would get no code. Tell the user the current price and get a yes.
2. **Turn it on.** Dashboard: Compute > Email Service > Email Sending > Onboard Domain. Cloudflare adds the DNS records (SPF, DKIM, DMARC, bounces). It usually takes 5 to 15 minutes.
3. **DMARC.** With no DMARC record yet, Cloudflare adds a strict one: `p=reject`. If a different service also sends email from this domain, set up SPF or DKIM for that one first, or its emails get refused.
4. **Sender.** Use `login@<domain>`, with the app name as the sender name. It must be the same in `cloudflare.config.ts` (`allowedSenderAddresses`) and in `src/lib/login-code.ts`.
5. **Limits.** A new account has a small daily limit that grows. See it with `npx cf email-sending limits get`. Before a launch, ask Cloudflare for more if you need it.

Never test with made-up addresses: emails that bounce hurt the name of the domain.

## 4. Receive email

The stores and the privacy page need an address that a person reads, like `support@<domain>`. Email Routing sends it to the user's own inbox, for free.

1. Look for MX records first. If the domain already gets email somewhere else, stop and ask: routing would replace that.
2. `npx cf email-routing addresses create`: the user's inbox. The user must click the link that arrives there.
3. `npx cf email-routing enable`
4. `npx cf email-routing rules create`: one rule each for `support@` and `privacy@`. A catch-all rule is easy, but it also brings spam.

Routing only receives. An answer from the user's own inbox shows their private address, so tell them. To answer as `support@`, they need a real mailbox or an app that sends through Email Sending.

Never put the user's private address in the code, in git, or on the site.

## 5. Check it

- [ ] `https://<domain>` opens, and `www` goes there.
- [ ] A login code arrives in Gmail and in one other service, and not in spam.
- [ ] In Gmail, "Show original" says PASS for SPF, DKIM and DMARC.
- [ ] An email to `support@<domain>` arrives.
- [ ] A failed email shows in the logs, with no email address and no code in the log.
