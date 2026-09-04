---
title: Weather Starter Docs
description: Source-backed documentation for the Weather Starter codebase.
head: []
---

# Weather Starter Docs

This site documents the current codebase:

- [Architecture](./architecture/)
- [Commands](./commands/)
- [Database](./database/)
- [Testing](./testing/)

```mermaid
flowchart LR
    A[Client] --> B[Frontend]
    B --> C[Backend]
    C --> D[(Database)]
```
