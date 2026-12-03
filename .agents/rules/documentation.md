---
name: project-documentation
applyTo: "README*.md"
---

# Project Documentation Rules

**Scope:** Root-level README files, including `README.md` and `README.es.md`.

**Rationale:** These files are the user-facing source for startup and backend configuration steps. Their alternate-backend instructions currently reference an absent example file, so changes should be checked against the actual Compose and Vite configuration.

## Documentation

- **Rule:** Keep the alternate-backend setup instructions actionable: update both READMEs or add the referenced example file before asking users to copy it.
	**Evidence:** `README.md` and `README.es.md` both reference `frontend/.env.example`, which is absent from the repository.

## DX

- **Rule:** Keep local startup and service URLs aligned with the Compose configuration.
	**Evidence:** Both READMEs document `docker compose up --build`; `docker-compose.yml` maps frontend port `5173` and backend port `8000`; FastAPI exposes its docs at `/docs`.
