import { installViewTransitionGuard, normalizeVTError } from "@/lib/vt-guard";

const err = (name: string, message: string) => Object.assign(new Error(message), { name });

describe("view transition guard", () => {
  it("rewrites Chrome's longer 'Document hidden' abort to the message React ignores", () => {
    const out = normalizeVTError(err("InvalidStateError", "Transition was aborted because of invalid state. Document hidden")) as Error;
    expect(out.name).toBe("InvalidStateError");
    expect(out.message).toBe("Transition was aborted because of invalid state");
  });

  it("leaves every other error alone", () => {
    const abort = err("AbortError", "x");
    const other = err("InvalidStateError", "Something else");
    expect(normalizeVTError(abort)).toBe(abort);
    expect(normalizeVTError(other)).toBe(other);
  });

  it("wraps startViewTransition: promises normalised, methods and values pass through", async () => {
    const skip = jest.fn();
    const ready = Promise.reject(err("InvalidStateError", "Transition was aborted because of invalid state. Document hidden"));
    ready.catch(() => {});
    const fakeDoc = {
      startViewTransition: () => ({ ready, finished: Promise.resolve("done"), skipTransition: skip, types: "t" }),
    } as unknown as Document;
    installViewTransitionGuard(fakeDoc);
    installViewTransitionGuard(fakeDoc); // idempotent
    const t = (fakeDoc as unknown as { startViewTransition: () => Record<string, unknown> }).startViewTransition();
    await expect(t.ready).rejects.toMatchObject({ message: "Transition was aborted because of invalid state" });
    expect(t.ready).toBe(t.ready);
    await expect(t.finished).resolves.toBe("done");
    (t.skipTransition as () => void)();
    expect(skip).toHaveBeenCalled();
    expect(t.types).toBe("t");
  });
});
