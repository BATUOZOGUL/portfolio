# Deployment on your own server

The site runs in two containers. One serves the site. The other, [Caddy](https://caddyserver.com), receives the visitors and arranges the HTTPS certificates. There is no database and there are no passwords or keys to configure.

## What you need

- A server with Ubuntu LTS and a public IP address. The build is the heaviest step, so choose at least 2 GB of memory.
- A domain name.
- [Docker Engine with the Compose plugin](https://docs.docker.com/engine/install/ubuntu/) on the server.

Use a server that is only for personal projects, separate from any employer's systems.

## 1. Point the domain to the server

Create these records at the company where you registered the domain:

| Type | Name  | Value                               |
| ---- | ----- | ----------------------------------- |
| A    | `@`   | IPv4 address of the server          |
| A    | `www` | IPv4 address of the server          |
| AAAA | both  | IPv6 address, if the server has one |

Remove older A and AAAA records for these names. Caddy can only request certificates once the domain points to the server.

## 2. Open the firewall

Allow incoming traffic on port 22 (SSH), 80 and 443. Port 80 has to be open for the certificates and for redirecting visitors to HTTPS. Log in with an SSH key and switch off password login.

## 3. Get the code

While the repository is private, give the server a key that can only read this repository:

```bash
ssh-keygen -t ed25519 -f ~/.ssh/portfolio -N ""
cat ~/.ssh/portfolio.pub
```

Add the printed line on GitHub under **Settings > Deploy keys** of the repository, without write access. Then:

```bash
GIT_SSH_COMMAND="ssh -i ~/.ssh/portfolio" git clone git@github.com:BATUOZOGUL/portfolio.git
cd portfolio
git config core.sshCommand "ssh -i ~/.ssh/portfolio"
```

For a public repository, `git clone https://github.com/BATUOZOGUL/portfolio.git` is enough.

## 4. Set the address and start

```bash
cp .env.example .env
nano .env
docker compose up --detach --build --wait
```

In `.env`, replace `example.com` with your domain, without `https://` and without `www`.

**The site is public from this moment**, including the CV and the phone number in it.

## 5. Check the result

- `https://your-domain` opens without a certificate warning, and `http://` and `www` lead to it.
- `/sitemap.xml` shows your own domain in the addresses.
- The CV downloads and a demonstration opens.

If something is wrong, look at the messages:

```bash
docker compose ps
docker compose logs --tail 50 caddy site
```

A certificate error usually means that the domain does not point to the server yet or that port 80 is closed.

## Updating

```bash
git pull --ff-only
docker compose build --pull
docker compose up --detach --wait
docker image prune --force
```

The last command removes images that no container or name uses any more. Run these commands once a month even without changes, because they also bring security updates for Node.js. `docker compose pull caddy` before the third command does the same for Caddy. Keep Ubuntu itself updated too.

## Going back or offline

To return to an earlier version, run `git switch --detach <commit>` and then `docker compose up --detach --build --wait`. `git switch main` brings you back to the newest one.

`docker compose down` takes the site offline. Do not add `--volumes`: that also deletes the certificates, and only a limited number can be requested per week.
