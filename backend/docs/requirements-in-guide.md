# requirements.in ⇒ how and why

Short summary

This document explains what `requirements.in` is, why it’s useful together with a pinned `Requirements.txt`, and how to use `pip-tools` (`pip-compile`) on Windows PowerShell to manage and update dependencies for the backend.

## What are `requirements.in` and `Requirements.txt`?

- `requirements.in` is the human-maintained list of the project’s direct dependencies and (optionally) loose version constraints. It’s the file you edit when you add or intentionally constrain a package.
- `Requirements.txt` is the fully resolved, machine-generated, pinned list of concrete versions for every dependency, including transitive dependencies. It is produced by a resolver such as `pip-compile` and guarantees reproducible installs.

Why keep both?

- Editability: `requirements.in` is small and readable — it shows only direct dependencies and your intended version ranges.
- Reproducibility: `Requirements.txt` locks everything (including transitive deps) so CI, deployments, and other developers get identical environments.
- Safer upgrades: use `pip-compile` to upgrade in a controlled way and produce a new pinned file.

## Current project examples (exact snippets)

Current `backend/requirements.in` in this repo:

```
django>=5.1
 dj-database-url
 psycopg2-binary>=2.9
 openai
 python-dotenv
 pydantic>=1.10
 PyJWT
```

Top entries from the current `backend/Requirements.txt` (pinned):

```
annotated-types==0.7.0
anyio==4.11.0
asgiref==3.10.0
certifi==2025.11.12
colorama==0.4.6
dj-database-url==3.0.1
django==5.2.8
openai==2.8.0
psycopg2-binary==2.9.11
pydantic==2.12.4
python-dotenv==1.2.1
pyjwt==2.10.1
```

Notice: `pip-compile` resolved `django` to `==5.2.8`, `openai` to `==2.8.0`, and pinned many transitive packages (e.g., `httpx`, `anyio`, etc.). That’s expected and desired for reproducible installs.

## Pinning strategies and best practices

- Applications (this repo): keep `requirements.in` for readable direct constraints and commit the generated `Requirements.txt` for reproducible installs.
- Use loose ranges in `requirements.in` (e.g., `pydantic>=1.10,<3`) to avoid pulling incompatible major releases unintentionally.
- Always commit the updated `Requirements.txt` together with any change to `requirements.in`.

## Pins: direct-only vs transitive

- `pip-compile` pins transitive dependencies by default — this is good for reproducibility.
- If you want a file that lists only direct dependencies (not recommended for installs), you can create it manually or build it by installing only direct deps into a fresh venv and `pip freeze`-ing those, but that file will not be sufficient for reproducible installs without transitive pins.

## Platform notes: Windows, macOS and Linux

Below are short platform-specific venv activation and common commands. Run them from the `backend` folder.

Windows PowerShell

```powershell
# create a venv
python -m venv .\.venv

# activate (PowerShell)
.\.venv\Scripts\Activate.ps1

# install pip-tools and compile
python -m pip install --upgrade pip
pip install pip-tools
pip-compile --output-file=Requirements.txt requirements.in
pip install -r Requirements.txt
```

macOS / Linux (bash or zsh)

```bash
# create a venv
python3 -m venv ./.venv

# activate (bash/zsh)
source ./.venv/bin/activate

# install pip-tools and compile
python -m pip install --upgrade pip
pip install pip-tools
pip-compile --output-file=Requirements.txt requirements.in
pip install -r Requirements.txt
```

Notes:

- Use `pip-compile` to generate `Requirements.txt`. Do not edit `Requirements.txt` by hand.
- Run `pip-compile --upgrade` when you intentionally want to update to newer releases, then run tests before merging.
- Use the macOS/Linux commands when developing on those systems; binaries and wheels may resolve differently across platforms. If your deployment target is Linux (Docker), prefer compiling and testing on a Linux runner or in your container to catch platform-specific issues early.
- `pip-compile` is cross-platform but the resolver can select different binary wheels for different OSes and Python versions.
