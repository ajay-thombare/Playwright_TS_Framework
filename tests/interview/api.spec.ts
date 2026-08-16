import { expect, test } from "@playwright/test";

test("GET /api/users returns people from the lab API", async ({ request }) => {
  const response = await request.get("/api/users");

  expect(response.ok()).toBeTruthy();
  await expect(response).toBeOK();

  const users = await response.json();
  expect(users).toEqual([
    { id: 1, name: "Ada Lovelace" },
    { id: 2, name: "Alan Turing" },
  ]);
});

test("POST /api/login returns 401 for bad credentials", async ({ request }) => {
  const response = await request.post("/api/login", {
    data: { username: "Admin", password: "wrong" },
  });

  expect(response.status()).toBe(401);
  await expect(response.json()).resolves.toMatchObject({ ok: false });
});
