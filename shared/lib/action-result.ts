import { NotFoundError, ValidationError } from "./errors";

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[] | undefined> };

/** Runs a use case and converts thrown domain errors into an ActionResult. */
export async function toActionResult<T>(
  run: () => Promise<T>,
): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await run() };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { success: false, error: error.message, fieldErrors: error.fieldErrors };
    }
    if (error instanceof NotFoundError) {
      return { success: false, error: error.message };
    }
    console.error(error);
    return { success: false, error: "Something went wrong. Please try again." };
  }
}
