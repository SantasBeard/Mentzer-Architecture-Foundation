---
name: Prisma type safety pattern
description: How to type Prisma query results that include nested relations
---

## Rule
When writing a serializer function that accepts a Prisma query result with `include`, define the parameter type using `Prisma.ModelGetPayload`:

```ts
import type { Prisma } from "@prisma/client";

const MY_INCLUDE = {
  relation: {
    include: { nested: true },
    orderBy: { field: "asc" as const }
  }
} as const;

type ModelWithDetails = Prisma.WorkoutSessionGetPayload<{
  include: typeof MY_INCLUDE;
}>;

function serialize(session: ModelWithDetails) { ... }
```

**Why:** Manually annotating the parameter type with `{ relation: NonNullable<unknown> }` causes TypeScript to treat nested fields as `{}`, producing TS2339 errors when accessing `.name`, `.muscleGroup`, etc.

**How to apply:** Any time you write a function that receives a Prisma result as a parameter — serializers, mappers, formatters — use `Prisma.XGetPayload` not a hand-written interface.
