/** Fixed users that integration tests run as. Created before every test. */
export const USER_A = "user-a";
export const USER_B = "user-b";

export const TEST_USERS = [USER_A, USER_B].map((id) => ({
  id,
  name: id,
  email: `${id}@example.com`,
}));
