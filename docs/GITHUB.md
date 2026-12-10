# Put TuFulbo on GitHub (later)

Run from `~/Code/tufulbo`. Do not run these until you are ready.

```
# 1. Check what will be committed. data/, .shots/, .next*, node_modules and public/uploads/* are ignored. .env.example is included.
git init -b main            # skip if the folder is already a git repo
git status --short
git add -A
git status --short          # look for anything that should not be there (no .env, no .db files)

# 2. First commit
git commit -m "Initial commit: TuFulbo soccer hub"

# 3. Create a private repo and push (needs the gh CLI: gh auth login)
gh repo create tufulbo --private --source=. --remote=origin --push
```

If you prefer two steps: `gh repo create tufulbo --private`, then `git remote add origin <url>` and `git push -u origin main`.
