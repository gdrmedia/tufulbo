# TuFulbo on GitHub

The code is in the private GitHub repo gdrmedia/tufulbo (on the gdrmedia user account).
URL: https://github.com/gdrmedia/tufulbo

## Clone on another Mac
```
gh repo clone gdrmedia/tufulbo ~/Code/tufulbo && cd ~/Code/tufulbo && npm install && npm run db:reset
```

Use the `gdrmedia` login in the gh CLI (`gh auth status`).
data/, .shots/, .next*, node_modules and public/uploads/* are not in the repo. .env.example is.

## For collaborators
1. Accept the invite at https://github.com/gdrmedia/tufulbo/invitations.
2. Clone: `gh repo clone gdrmedia/tufulbo` or `git clone https://github.com/gdrmedia/tufulbo.git`.
3. Run `npm install`, then `npm run db:reset`, then `npm run dev` (port 3100).
4. Read `AGENTS.md` and `docs/HANDOFF.md` before you change code.
5. Work on a branch and open a pull request. Do not push to `main` directly.
