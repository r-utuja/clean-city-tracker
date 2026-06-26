# CleanCity Pune Architecture

CleanCity Pune is a layered full-stack sanitation management system.

```text
React UI
  -> REST API controllers
  -> Spring services
  -> DSA services
  -> JPA repositories
  -> MySQL
```

The backend keeps municipal workflow logic in services and keeps DSA demonstrations in `com.cleancity.pune.dsa`. This makes the algorithms easy to explain during portfolio review and easy to test independently.

Primary user flows:

- Citizens report issues with ward, location, issue type, severity, and description.
- Citizens support existing complaints to avoid duplicates.
- Managers inspect the priority queue and assign cleanup teams.
- Complaints move through `PENDING -> ASSIGNED -> IN_PROGRESS -> RESOLVED`, with `ESCALATED` as an exception path.
- Route optimization calculates shortest routes across a seeded Pune location graph.
