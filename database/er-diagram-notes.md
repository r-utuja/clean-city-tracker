# CleanCity Pune ER Notes

Core relationships:

- `users` create `complaints`.
- `users` support many `complaints` through `complaint_support`.
- `wards` contain `locations`, `complaints`, managers, and teams.
- `complaints` are assigned to `cleanup_teams` by `managers` through `assignments`.
- `status_history` records every complaint lifecycle change.

Recommended ER diagram cardinalities:

```text
users 1..* complaints
users *..* complaints via complaint_support
wards 1..* locations
wards 1..* complaints
locations 1..* complaints
managers 1..* assignments
cleanup_teams 1..* assignments
complaints 1..* assignments
complaints 1..* status_history
```
